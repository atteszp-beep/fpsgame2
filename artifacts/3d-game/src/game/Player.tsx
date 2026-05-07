import { useRef, useEffect, useCallback } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { WEAPON_CONFIGS } from "./weaponConfigs";
import type { EnemyData } from "./types";
import type { JoystickState } from "./Joystick";

const PLAYER_SPEED = 6;
const GRAVITY = -20;
const JUMP_FORCE = 8;
const PLAYER_HEIGHT = 1.7;
const MOUSE_SENSITIVITY = 0.002;
const JOYSTICK_LOOK_SPEED = 2.5;

interface PlayerProps {
  activeWeapon: number;
  weaponAmmo: number;
  isReloading: boolean;
  isPlaying: boolean;
  enemies: EnemyData[];
  joystickRef: React.MutableRefObject<JoystickState>;
  onShoot: () => boolean;
  onMeleeHit: (enemyId: number) => void;
  onRangedHit: (enemyId: number, damage: number) => void;
  onFire: (didFire: boolean) => void;
  playerPositionRef: React.RefObject<THREE.Vector3>;
}

const keys: Record<string, boolean> = {};

export default function Player({
  activeWeapon,
  weaponAmmo,
  isReloading,
  isPlaying,
  enemies,
  joystickRef,
  onShoot,
  onMeleeHit,
  onRangedHit,
  onFire,
  playerPositionRef,
}: PlayerProps) {
  const { camera, gl } = useThree();
  const velocity = useRef(new THREE.Vector3());
  const isOnGround = useRef(true);
  const lastFireTime = useRef(0);
  const mouseDown = useRef(false);
  const isPointerLocked = useRef(false);
  const yaw = useRef(0);
  const pitch = useRef(0);

  useEffect(() => {
    camera.position.set(0, PLAYER_HEIGHT, 5);
    yaw.current = 0;
    pitch.current = 0;
    camera.rotation.order = "YXZ";
    camera.rotation.set(0, 0, 0);
  }, []);

  useEffect(() => {
    const canvas = gl.domElement;

    const onClick = () => {
      if (!isPointerLocked.current && isPlaying) {
        canvas.requestPointerLock();
      }
    };

    const onPointerLockChange = () => {
      isPointerLocked.current = document.pointerLockElement === canvas;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isPointerLocked.current) return;
      yaw.current -= e.movementX * MOUSE_SENSITIVITY;
      pitch.current -= e.movementY * MOUSE_SENSITIVITY;
      pitch.current = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch.current));
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) mouseDown.current = true;
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) mouseDown.current = false;
    };
    const onKeyDown = (e: KeyboardEvent) => { keys[e.code] = true; };
    const onKeyUp = (e: KeyboardEvent) => { keys[e.code] = false; };

    canvas.addEventListener("click", onClick);
    document.addEventListener("pointerlockchange", onPointerLockChange);
    document.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      canvas.removeEventListener("click", onClick);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [isPlaying, gl]);

  const tryFire = useCallback(() => {
    if (!isPlaying || isReloading) return;
    const weapon = WEAPON_CONFIGS[activeWeapon];
    const now = performance.now() / 1000;
    const minInterval = weapon.fireRate > 0 ? 1 / weapon.fireRate : 0.25;
    if (now - lastFireTime.current < minInterval) return;
    lastFireTime.current = now;

    if (!onShoot()) return;

    onFire(true);
    setTimeout(() => onFire(false), 80);

    if (weapon.isMelee) {
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      for (const enemy of enemies) {
        const ePos = new THREE.Vector3(...enemy.position);
        ePos.y += 0.8;
        const dist = raycaster.ray.distanceToPoint(ePos);
        const rangeDist = camera.position.distanceTo(ePos);
        if (dist < 0.8 && rangeDist <= weapon.range) {
          onMeleeHit(enemy.id);
          break;
        }
      }
    } else {
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      raycaster.far = weapon.range;
      let closestDist = Infinity;
      let hitId = -1;
      for (const enemy of enemies) {
        const ePos = new THREE.Vector3(...enemy.position);
        ePos.y += 0.8;
        const dist = raycaster.ray.distanceToPoint(ePos);
        const worldDist = camera.position.distanceTo(ePos);
        if (dist < 0.6 && worldDist < closestDist && worldDist <= weapon.range) {
          closestDist = worldDist;
          hitId = enemy.id;
        }
      }
      if (hitId !== -1) {
        const falloff = Math.max(0.3, 1 - closestDist / weapon.range);
        onRangedHit(hitId, Math.round(WEAPON_CONFIGS[activeWeapon].damage * falloff));
      }
    }
  }, [isPlaying, isReloading, activeWeapon, enemies, onShoot, onMeleeHit, onRangedHit, onFire, camera]);

  useFrame((_, delta) => {
    if (!isPlaying) return;

    const js = joystickRef.current;
    const weapon = WEAPON_CONFIGS[activeWeapon];

    // Joystick look: update yaw and pitch
    if (Math.abs(js.look.x) > 0.05 || Math.abs(js.look.y) > 0.05) {
      yaw.current -= js.look.x * JOYSTICK_LOOK_SPEED * delta;
      pitch.current -= js.look.y * JOYSTICK_LOOK_SPEED * delta;
      pitch.current = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch.current));
    }

    // Apply camera rotation
    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;
    camera.rotation.z = 0;

    // Joystick firing
    if (js.firing) {
      tryFire();
    }

    // Mouse firing
    if (mouseDown.current && isPointerLocked.current) {
      const shouldAutoFire = weapon.autoFire;
      const shouldSingleFire = !weapon.autoFire;
      if (shouldAutoFire) {
        tryFire();
      } else if (shouldSingleFire) {
        tryFire();
        mouseDown.current = false;
      }
    }

    // Movement: combine keyboard and left joystick
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, yaw.current, 0));
    const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, yaw.current, 0));

    const moveDir = new THREE.Vector3();

    // Keyboard
    if (keys["KeyW"] || keys["ArrowUp"]) moveDir.add(forward);
    if (keys["KeyS"] || keys["ArrowDown"]) moveDir.sub(forward);
    if (keys["KeyA"] || keys["ArrowLeft"]) moveDir.sub(right);
    if (keys["KeyD"] || keys["ArrowRight"]) moveDir.add(right);

    // Left joystick
    const jmx = js.move.x;
    const jmy = js.move.y;
    if (Math.abs(jmx) > 0.05 || Math.abs(jmy) > 0.05) {
      moveDir.add(forward.clone().multiplyScalar(-jmy));
      moveDir.add(right.clone().multiplyScalar(jmx));
    }

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize().multiplyScalar(PLAYER_SPEED);
    }

    velocity.current.x = moveDir.x;
    velocity.current.z = moveDir.z;

    if (keys["Space"] && isOnGround.current) {
      velocity.current.y = JUMP_FORCE;
      isOnGround.current = false;
    }

    velocity.current.y += GRAVITY * delta;
    camera.position.addScaledVector(velocity.current, delta);

    if (camera.position.y <= PLAYER_HEIGHT) {
      camera.position.y = PLAYER_HEIGHT;
      velocity.current.y = 0;
      isOnGround.current = true;
    }

    camera.position.x = Math.max(-28, Math.min(28, camera.position.x));
    camera.position.z = Math.max(-28, Math.min(28, camera.position.z));

    if (playerPositionRef.current) {
      playerPositionRef.current.copy(camera.position);
    }
  });

  return null;
}
