import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface WeaponViewModelProps {
  weaponIndex: number;
  isReloading: boolean;
  isFiring: boolean;
}

function KnifeModel() {
  return (
    <group>
      <mesh position={[0, 0.02, -0.15]}>
        <boxGeometry args={[0.02, 0.005, 0.28]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, -0.3]}>
        <coneGeometry args={[0.012, 0.04, 4]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, 0.0]}>
        <boxGeometry args={[0.05, 0.015, 0.01]} />
        <meshStandardMaterial color="#8B6914" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <boxGeometry args={[0.03, 0.025, 0.14]} />
        <meshStandardMaterial color="#5C4A2A" roughness={0.9} />
      </mesh>
    </group>
  );
}

function PistolModel() {
  return (
    <group>
      <mesh position={[0, 0.04, -0.06]}>
        <boxGeometry args={[0.05, 0.05, 0.16]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.04, -0.17]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.08, 8]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.015, -0.03]}>
        <boxGeometry args={[0.045, 0.04, 0.12]} />
        <meshStandardMaterial color="#333" metalness={0.4} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.04, 0.03]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.04, 0.09, 0.05]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
    </group>
  );
}

function MP5Model() {
  return (
    <group>
      <mesh position={[0, 0.02, -0.1]}>
        <boxGeometry args={[0.055, 0.07, 0.35]} />
        <meshStandardMaterial color="#2d2d2d" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.035, -0.31]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.12, 8]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.035, -0.26]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.08, 8]} />
        <meshStandardMaterial color="#333" metalness={0.4} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.04, -0.05]}>
        <boxGeometry args={[0.035, 0.09, 0.06]} />
        <meshStandardMaterial color="#222" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.04, 0.1]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[0.04, 0.08, 0.045]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.01, 0.2]}>
        <boxGeometry args={[0.04, 0.04, 0.1]} />
        <meshStandardMaterial color="#333" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.07, -0.1]}>
        <boxGeometry args={[0.01, 0.02, 0.04]} />
        <meshStandardMaterial color="#555" />
      </mesh>
    </group>
  );
}

export default function WeaponViewModel({
  weaponIndex,
  isReloading,
  isFiring,
}: WeaponViewModelProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null!);
  const bobTime = useRef(0);
  const recoilOffset = useRef(0);
  const reloadAnim = useRef(0);
  const idleAnim = useRef(0);

  const offsets: [number, number, number][] = [
    [0.22, -0.18, -0.35],
    [0.25, -0.2, -0.38],
    [0.2, -0.22, -0.42],
  ];
  const rotations: [number, number, number][] = [
    [0, -0.3, 0.05],
    [0, -0.15, 0.03],
    [0, -0.1, 0.02],
  ];

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    bobTime.current += delta;
    idleAnim.current += delta;

    const bobX = Math.sin(bobTime.current * 1.5) * 0.003;
    const bobY = Math.sin(bobTime.current * 3) * 0.004;
    const idleSwayX = Math.sin(idleAnim.current * 0.4) * 0.002;
    const idleSwayY = Math.cos(idleAnim.current * 0.6) * 0.001;

    if (isReloading) {
      reloadAnim.current = Math.min(reloadAnim.current + delta * 2, Math.PI);
    } else {
      reloadAnim.current = Math.max(reloadAnim.current - delta * 4, 0);
    }

    if (isFiring) {
      recoilOffset.current = 0.04;
    } else {
      recoilOffset.current *= 0.8;
    }

    const reloadDrop = Math.sin(reloadAnim.current) * 0.15;
    const reloadRotate = Math.sin(reloadAnim.current) * 0.4;

    const baseOffset = offsets[weaponIndex] ?? offsets[0];
    const baseRotation = rotations[weaponIndex] ?? rotations[0];

    const offset = new THREE.Vector3(
      baseOffset[0] + bobX + idleSwayX,
      baseOffset[1] + bobY + idleSwayY - reloadDrop,
      baseOffset[2] + recoilOffset.current
    );
    offset.applyQuaternion(camera.quaternion);

    groupRef.current.position.copy(camera.position).add(offset);
    groupRef.current.quaternion.copy(camera.quaternion);
    groupRef.current.rotateX(baseRotation[0] - reloadRotate);
    groupRef.current.rotateY(baseRotation[1]);
    groupRef.current.rotateZ(baseRotation[2]);
  });

  return (
    <group ref={groupRef}>
      {weaponIndex === 0 && <KnifeModel />}
      {weaponIndex === 1 && <PistolModel />}
      {weaponIndex === 2 && <MP5Model />}
    </group>
  );
}
