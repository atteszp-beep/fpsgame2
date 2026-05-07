import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { EnemyData } from "./types";

interface EnemiesProps {
  enemies: EnemyData[];
  playerPositionRef: React.RefObject<THREE.Vector3>;
  onPlayerDamage: (amount: number) => void;
  onEnemyDamage: (id: number, damage: number) => void;
  hitEnemyId: number | null;
}

const ENEMY_SPEED = 2.5;
const ENEMY_ATTACK_RANGE = 1.5;
const ENEMY_ATTACK_COOLDOWN = 1.0;
const ENEMY_DAMAGE = 10;

const attackTimers = new Map<number, number>();

function EnemyMesh({
  enemy,
  playerPositionRef,
  onPlayerDamage,
  isHit,
}: {
  enemy: EnemyData;
  playerPositionRef: React.RefObject<THREE.Vector3>;
  onPlayerDamage: (amount: number) => void;
  isHit: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const posRef = useRef(new THREE.Vector3(...enemy.position));
  const velRef = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (!meshRef.current || !playerPositionRef.current) return;

    const playerPos = playerPositionRef.current;
    const enemyPos = posRef.current;

    const dir = new THREE.Vector3()
      .subVectors(playerPos, enemyPos)
      .setY(0)
      .normalize();

    const distToPlayer = enemyPos.distanceTo(
      new THREE.Vector3(playerPos.x, enemyPos.y, playerPos.z)
    );

    if (distToPlayer > ENEMY_ATTACK_RANGE) {
      velRef.current.copy(dir).multiplyScalar(ENEMY_SPEED * delta);
      posRef.current.add(velRef.current);
    } else {
      const now = performance.now() / 1000;
      const lastAttack = attackTimers.get(enemy.id) ?? 0;
      if (now - lastAttack > ENEMY_ATTACK_COOLDOWN) {
        attackTimers.set(enemy.id, now);
        onPlayerDamage(ENEMY_DAMAGE);
      }
    }

    meshRef.current.position.copy(posRef.current);
    meshRef.current.position.y = 1;

    meshRef.current.lookAt(
      new THREE.Vector3(playerPos.x, posRef.current.y, playerPos.z)
    );

    const bobY = Math.sin(performance.now() / 300) * 0.05;
    meshRef.current.position.y += bobY;
  });

  const hpFraction = enemy.hp / enemy.maxHp;
  const bodyColor = isHit ? "#ff4444" : hpFraction > 0.6 ? "#e53e3e" : hpFraction > 0.3 ? "#dd6b20" : "#9b2c2c";

  return (
    <group>
      <mesh ref={meshRef} position={[...enemy.position]} castShadow>
        {/* Body */}
        <boxGeometry args={[0.8, 1.6, 0.5]} />
        <meshStandardMaterial color={bodyColor} roughness={0.7} />
      </mesh>
      {/* Head - separate mesh follows body */}
      <EnemyHead posRef={posRef} />
    </group>
  );
}

function EnemyHead({ posRef }: { posRef: React.RefObject<THREE.Vector3> }) {
  const headRef = useRef<THREE.Mesh>(null!);

  useFrame(() => {
    if (!headRef.current || !posRef.current) return;
    headRef.current.position.set(
      posRef.current.x,
      posRef.current.y + 1.05,
      posRef.current.z
    );
    const bobY = Math.sin(performance.now() / 300) * 0.05;
    headRef.current.position.y += bobY;
  });

  return (
    <mesh ref={headRef} castShadow>
      <boxGeometry args={[0.55, 0.55, 0.55]} />
      <meshStandardMaterial color="#c53030" roughness={0.6} />
    </mesh>
  );
}

export default function Enemies({
  enemies,
  playerPositionRef,
  onPlayerDamage,
  onEnemyDamage,
  hitEnemyId,
}: EnemiesProps) {
  return (
    <group>
      {enemies.map((enemy) => (
        <EnemyMesh
          key={enemy.id}
          enemy={enemy}
          playerPositionRef={playerPositionRef}
          onPlayerDamage={onPlayerDamage}
          isHit={hitEnemyId === enemy.id}
        />
      ))}
    </group>
  );
}
