import { useState, useRef, useCallback, useEffect } from "react";
import * as THREE from "three";
import Scene from "@/game/Scene";
import HUD from "@/game/HUD";
import Joystick from "@/game/Joystick";
import { ErrorBoundary } from "@/game/ErrorBoundary";
import { WEAPON_CONFIGS, getInitialWeaponStates } from "@/game/weaponConfigs";
import type { GameState, EnemyData } from "@/game/types";
import type { JoystickState } from "@/game/Joystick";

let enemyIdCounter = 0;

function spawnEnemies(count: number): EnemyData[] {
  const enemies: EnemyData[] = [];
  const positions = [
    [-15, 0, -15], [15, 0, -15], [-15, 0, 15], [15, 0, 15],
    [0, 0, -20], [-20, 0, 0], [20, 0, 0], [0, 0, 20],
    [-10, 0, -10], [10, 0, -10], [-10, 0, 10], [10, 0, 10],
  ];
  for (let i = 0; i < Math.min(count, positions.length); i++) {
    enemies.push({
      id: ++enemyIdCounter,
      position: positions[i] as [number, number, number],
      hp: 100,
      maxHp: 100,
    });
  }
  return enemies;
}

const WAVE_ENEMY_COUNTS = [3, 5, 7, 10, 12];

export default function GamePage() {
  const [gameState, setGameState] = useState<GameState>({
    phase: "start",
    score: 0,
    kills: 0,
    playerHp: 100,
    activeWeapon: 1,
    weapons: getInitialWeaponStates(),
    isReloading: false,
    reloadProgress: 0,
    enemies: [],
  });

  const [isFiring, setIsFiring] = useState(false);
  const [hitEnemyId, setHitEnemyId] = useState<number | null>(null);
  const [wave, setWave] = useState(1);

  const playerPositionRef = useRef(new THREE.Vector3(0, 1.7, 5));
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reloadProgressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const joystickRef = useRef<JoystickState>({ move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, firing: false });

  const isReloadingRef = useRef(false);
  const activeWeaponRef = useRef(gameState.activeWeapon);
  const weaponsRef = useRef(gameState.weapons);
  const gamePhaseRef = useRef(gameState.phase);

  useEffect(() => {
    isReloadingRef.current = gameState.isReloading;
  }, [gameState.isReloading]);

  useEffect(() => {
    activeWeaponRef.current = gameState.activeWeapon;
  }, [gameState.activeWeapon]);

  useEffect(() => {
    weaponsRef.current = gameState.weapons;
  }, [gameState.weapons]);

  useEffect(() => {
    gamePhaseRef.current = gameState.phase;
  }, [gameState.phase]);

  useEffect(() => {
    if (gameState.phase !== "playing") return;
    if (gameState.enemies.length === 0 && gameState.phase === "playing") {
      setTimeout(() => {
        const nextWave = wave + 1;
        const count = WAVE_ENEMY_COUNTS[Math.min(nextWave - 1, WAVE_ENEMY_COUNTS.length - 1)];
        setWave(nextWave);
        setGameState((prev) => ({
          ...prev,
          enemies: spawnEnemies(count),
        }));
      }, 2000);
    }
  }, [gameState.enemies.length, gameState.phase, wave]);

  const startGame = useCallback(() => {
    setWave(1);
    setGameState({
      phase: "playing",
      score: 0,
      kills: 0,
      playerHp: 100,
      activeWeapon: 1,
      weapons: getInitialWeaponStates(),
      isReloading: false,
      reloadProgress: 0,
      enemies: spawnEnemies(WAVE_ENEMY_COUNTS[0]),
    });
  }, []);

  const startReload = useCallback(() => {
    const weaponIdx = activeWeaponRef.current;
    const weapon = WEAPON_CONFIGS[weaponIdx];
    if (weapon.isMelee) return;
    if (isReloadingRef.current) return;

    const wState = weaponsRef.current[weaponIdx];
    if (wState.reserveAmmo <= 0) return;
    if (wState.currentAmmo === weapon.magSize) return;

    isReloadingRef.current = true;
    setGameState((prev) => ({ ...prev, isReloading: true, reloadProgress: 0 }));

    const startTime = Date.now();
    const duration = weapon.reloadTime * 1000;

    if (reloadProgressRef.current) clearInterval(reloadProgressRef.current);
    reloadProgressRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setGameState((prev) => ({ ...prev, reloadProgress: progress }));
    }, 50);

    if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    reloadTimerRef.current = setTimeout(() => {
      if (reloadProgressRef.current) clearInterval(reloadProgressRef.current);
      isReloadingRef.current = false;

      setGameState((prev) => {
        const newWeapons = [...prev.weapons];
        const ws = { ...newWeapons[weaponIdx] };
        const needed = weapon.magSize - ws.currentAmmo;
        const toAdd = Math.min(needed, ws.reserveAmmo);
        ws.currentAmmo += toAdd;
        ws.reserveAmmo -= toAdd;
        newWeapons[weaponIdx] = ws;
        return { ...prev, weapons: newWeapons, isReloading: false, reloadProgress: 0 };
      });
    }, duration);
  }, []);

  const handleShoot = useCallback((): boolean => {
    const weaponIdx = activeWeaponRef.current;
    const weapon = WEAPON_CONFIGS[weaponIdx];

    if (weapon.isMelee) return true;
    if (isReloadingRef.current) return false;

    let canFire = false;
    setGameState((prev) => {
      const newWeapons = [...prev.weapons];
      const ws = { ...newWeapons[weaponIdx] };
      if (ws.currentAmmo > 0) {
        ws.currentAmmo--;
        newWeapons[weaponIdx] = ws;
        canFire = true;
        return { ...prev, weapons: newWeapons };
      }
      return prev;
    });

    if (!canFire) {
      const ws = weaponsRef.current[weaponIdx];
      if (ws.currentAmmo === 0 && ws.reserveAmmo > 0) {
        startReload();
      }
    }

    return canFire;
  }, [startReload]);

  const handleMeleeHit = useCallback((enemyId: number) => {
    const damage = WEAPON_CONFIGS[0].damage;
    setHitEnemyId(enemyId);
    setTimeout(() => setHitEnemyId(null), 100);

    setGameState((prev) => {
      const newEnemies = prev.enemies.map((e) =>
        e.id === enemyId ? { ...e, hp: e.hp - damage } : e
      );
      const killed = newEnemies.filter((e) => e.hp <= 0);
      const alive = newEnemies.filter((e) => e.hp > 0);
      return {
        ...prev,
        enemies: alive,
        kills: prev.kills + killed.length,
        score: prev.score + killed.length * 100,
      };
    });
  }, []);

  const handleRangedHit = useCallback((enemyId: number, damage: number) => {
    setHitEnemyId(enemyId);
    setTimeout(() => setHitEnemyId(null), 100);

    setGameState((prev) => {
      const newEnemies = prev.enemies.map((e) =>
        e.id === enemyId ? { ...e, hp: e.hp - damage } : e
      );
      const killed = newEnemies.filter((e) => e.hp <= 0);
      const alive = newEnemies.filter((e) => e.hp > 0);
      return {
        ...prev,
        enemies: alive,
        kills: prev.kills + killed.length,
        score: prev.score + killed.length * 100 + damage,
      };
    });
  }, []);

  const handlePlayerDamage = useCallback((amount: number) => {
    setGameState((prev) => {
      if (prev.phase !== "playing") return prev;
      const newHp = Math.max(0, prev.playerHp - amount);
      if (newHp <= 0) {
        return { ...prev, playerHp: 0, phase: "dead" };
      }
      return { ...prev, playerHp: newHp };
    });
  }, []);

  const handleWeaponSelect = useCallback((index: number) => {
    if (index === activeWeaponRef.current) return;
    if (reloadTimerRef.current) {
      clearTimeout(reloadTimerRef.current);
      reloadTimerRef.current = null;
    }
    if (reloadProgressRef.current) {
      clearInterval(reloadProgressRef.current);
      reloadProgressRef.current = null;
    }
    isReloadingRef.current = false;
    setGameState((prev) => ({
      ...prev,
      activeWeapon: index,
      isReloading: false,
      reloadProgress: 0,
    }));
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (gamePhaseRef.current !== "playing") return;
      if (e.code === "KeyR") startReload();
      if (e.code === "Digit1") handleWeaponSelect(0);
      if (e.code === "Digit2") handleWeaponSelect(1);
      if (e.code === "Digit3") handleWeaponSelect(2);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [startReload, handleWeaponSelect]);

  const handleFire = useCallback((fired: boolean) => {
    setIsFiring(fired);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gray-950" ref={canvasRef}>
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <ErrorBoundary>
          <Scene
            isPlaying={gameState.phase === "playing"}
            activeWeapon={gameState.activeWeapon}
            weaponAmmo={gameState.weapons[gameState.activeWeapon].currentAmmo}
            isReloading={gameState.isReloading}
            isFiring={isFiring}
            enemies={gameState.enemies}
            hitEnemyId={hitEnemyId}
            joystickRef={joystickRef}
            playerPositionRef={playerPositionRef}
            onShoot={handleShoot}
            onMeleeHit={handleMeleeHit}
            onRangedHit={handleRangedHit}
            onFire={handleFire}
            onPlayerDamage={handlePlayerDamage}
            onEnemyDamage={(id, dmg) => handleRangedHit(id, dmg)}
          />
        </ErrorBoundary>
      </div>

      {/* HUD */}
      {gameState.phase === "playing" && (
        <HUD
          gameState={gameState}
          onWeaponSelect={handleWeaponSelect}
        />
      )}

      {/* Joystick controls */}
      {gameState.phase === "playing" && (
        <Joystick joystickRef={joystickRef} />
      )}

      {/* Wave notification */}
      {gameState.phase === "playing" && gameState.enemies.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center animate-pulse">
            <div className="text-yellow-400 text-3xl font-bold font-mono">
              HULLÁM TELJESÍTVE!
            </div>
            <div className="text-white text-lg font-mono mt-2">
              Következő hullám hamarosan...
            </div>
          </div>
        </div>
      )}

      {/* Wave indicator */}
      {gameState.phase === "playing" && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none">
          <div className="bg-gray-900/70 rounded px-3 py-1 border border-gray-700">
            <span className="text-orange-400 font-mono text-sm font-bold">HULLÁM {wave}</span>
            <span className="text-gray-400 font-mono text-sm mx-2">·</span>
            <span className="text-red-400 font-mono text-sm">{gameState.enemies.length} ellenség</span>
          </div>
        </div>
      )}

      {/* Start screen */}
      {gameState.phase === "start" && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-950/95">
          <div className="text-center max-w-lg px-8">
            <h1 className="text-5xl font-bold text-white mb-2 font-mono tracking-wider">
              FPS&nbsp;SHOOTER
            </h1>
            <div className="w-24 h-1 bg-red-500 mx-auto mb-6" />
            <p className="text-gray-400 mb-8 font-mono text-sm leading-relaxed">
              Öld meg az összes ellenséget! Fegyverek váltása: <span className="text-yellow-400">1, 2, 3</span>
              <br />
              Mozgás: <span className="text-yellow-400">WASD</span> · Lövés: <span className="text-yellow-400">Bal kattintás</span>
              <br />
              Töltés: <span className="text-yellow-400">R</span> · Ugrás: <span className="text-yellow-400">SPACE</span>
              <br />
              <span className="text-gray-500 text-xs mt-2 block">Az egérkurzor zárolásához kattints a játékra</span>
            </p>

            <div className="grid grid-cols-3 gap-3 mb-8">
              {WEAPON_CONFIGS.map((w) => (
                <div key={w.id} className="bg-gray-800 rounded-lg p-3 border border-gray-700">
                  <div className="text-yellow-400 font-bold font-mono text-sm">{w.name}</div>
                  {w.isMelee ? (
                    <div className="text-gray-400 text-xs font-mono mt-1">Végtelen · Közelharc</div>
                  ) : (
                    <div className="text-gray-400 text-xs font-mono mt-1">
                      {w.magSize}/{w.totalReserve} töltény
                    </div>
                  )}
                  <div className="text-red-400 text-xs font-mono">{w.damage} sebzés</div>
                </div>
              ))}
            </div>

            <button
              onClick={startGame}
              className="bg-red-600 hover:bg-red-500 text-white font-bold py-4 px-12 rounded-lg font-mono text-lg transition-all duration-150 hover:scale-105 active:scale-95 shadow-lg shadow-red-900/50"
            >
              JÁTÉK INDÍTÁSA
            </button>
          </div>
        </div>
      )}

      {/* Death screen */}
      {gameState.phase === "dead" && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-950/90">
          <div className="text-center">
            <h2 className="text-6xl font-bold text-red-500 mb-2 font-mono">MEGHALTÁL</h2>
            <div className="w-24 h-1 bg-red-700 mx-auto mb-6" />
            <div className="text-white font-mono text-lg mb-1">
              Végeredmény: <span className="text-yellow-400">{gameState.score}</span> pont
            </div>
            <div className="text-gray-300 font-mono mb-2">
              Hullám: <span className="text-orange-400">{wave}</span>
            </div>
            <div className="text-gray-300 font-mono mb-8">
              Ölések: <span className="text-red-400">{gameState.kills}</span>
            </div>
            <button
              onClick={startGame}
              className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-10 rounded-lg font-mono text-base transition-all duration-150 hover:scale-105 active:scale-95"
            >
              ÚJRA JÁTSZANI
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
