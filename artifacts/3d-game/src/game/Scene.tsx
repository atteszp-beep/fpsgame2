import { Canvas } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import Level from "./Level";
import Player from "./Player";
import Enemies from "./Enemies";
import WeaponViewModel from "./WeaponViewModel";
import type { EnemyData } from "./types";
import type { JoystickState } from "./Joystick";

interface SceneProps {
  isPlaying: boolean;
  activeWeapon: number;
  weaponAmmo: number;
  isReloading: boolean;
  isFiring: boolean;
  enemies: EnemyData[];
  hitEnemyId: number | null;
  joystickRef: React.MutableRefObject<JoystickState>;
  playerPositionRef: React.RefObject<THREE.Vector3>;
  onShoot: () => boolean;
  onMeleeHit: (id: number) => void;
  onRangedHit: (id: number, damage: number) => void;
  onFire: (didFire: boolean) => void;
  onPlayerDamage: (amount: number) => void;
  onEnemyDamage: (id: number, damage: number) => void;
}

export default function Scene({
  isPlaying,
  activeWeapon,
  weaponAmmo,
  isReloading,
  isFiring,
  enemies,
  hitEnemyId,
  joystickRef,
  playerPositionRef,
  onShoot,
  onMeleeHit,
  onRangedHit,
  onFire,
  onPlayerDamage,
  onEnemyDamage,
}: SceneProps) {
  return (
    <Canvas
      camera={{ fov: 75, near: 0.1, far: 200, position: [0, 1.7, 5] }}
      shadows
      gl={{ antialias: true }}
      style={{ background: "#0f1117", touchAction: "none" }}
    >
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={100}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#4a90e2" distance={20} />
      <pointLight position={[15, 3, 15]} intensity={0.4} color="#e24a4a" distance={15} />
      <pointLight position={[-15, 3, -15]} intensity={0.4} color="#4ae24a" distance={15} />

      <fog attach="fog" args={["#0f1117", 20, 60]} />
      <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade />

      <Level />

      <Player
        activeWeapon={activeWeapon}
        weaponAmmo={weaponAmmo}
        isReloading={isReloading}
        isPlaying={isPlaying}
        enemies={enemies}
        joystickRef={joystickRef}
        onShoot={onShoot}
        onMeleeHit={onMeleeHit}
        onRangedHit={onRangedHit}
        onFire={onFire}
        playerPositionRef={playerPositionRef}
      />

      <Enemies
        enemies={enemies}
        playerPositionRef={playerPositionRef}
        onPlayerDamage={onPlayerDamage}
        onEnemyDamage={onEnemyDamage}
        hitEnemyId={hitEnemyId}
      />

      <WeaponViewModel
        weaponIndex={activeWeapon}
        isReloading={isReloading}
        isFiring={isFiring}
      />
    </Canvas>
  );
}
