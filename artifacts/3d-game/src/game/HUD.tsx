import { WEAPON_CONFIGS } from "./weaponConfigs";
import type { GameState } from "./types";

interface HUDProps {
  gameState: GameState;
  onWeaponSelect: (index: number) => void;
}

const WeaponIcon = ({ weaponId, isActive }: { weaponId: string; isActive: boolean }) => {
  const icons: Record<string, JSX.Element> = {
    knife: (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="currentColor">
        <rect x="18" y="4" width="4" height="24" rx="1" />
        <rect x="14" y="26" width="12" height="8" rx="2" />
        <polygon points="20,2 22,8 18,8" />
      </svg>
    ),
    pistol: (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="currentColor">
        <rect x="4" y="14" width="22" height="12" rx="2" />
        <rect x="22" y="16" width="12" height="5" rx="1" />
        <rect x="10" y="24" width="8" height="10" rx="2" />
      </svg>
    ),
    mp5: (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="currentColor">
        <rect x="2" y="14" width="28" height="10" rx="2" />
        <rect x="28" y="15" width="10" height="5" rx="1" />
        <rect x="2" y="22" width="6" height="12" rx="1" />
        <rect x="8" y="22" width="12" height="8" rx="1" />
        <rect x="18" y="10" width="6" height="6" rx="1" />
      </svg>
    ),
  };

  return (
    <div
      className={`flex flex-col items-center gap-1 p-2 rounded transition-all duration-150 select-none ${
        isActive
          ? "bg-yellow-400 text-gray-900 scale-110 shadow-lg shadow-yellow-400/40"
          : "bg-gray-800/80 text-gray-400 hover:bg-gray-700/80"
      }`}
      style={{ minWidth: 56 }}
    >
      {icons[weaponId]}
    </div>
  );
};

export default function HUD({ gameState, onWeaponSelect }: HUDProps) {
  const weapon = WEAPON_CONFIGS[gameState.activeWeapon];
  const weaponState = gameState.weapons[gameState.activeWeapon];

  return (
    <div className="absolute inset-0 pointer-events-none select-none" style={{ zIndex: 10 }}>
      {/* Crosshair */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          <div
            className="absolute bg-white"
            style={{ width: 2, height: 14, left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
          />
          <div
            className="absolute bg-white"
            style={{ width: 14, height: 2, left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
          />
          <div
            className="absolute border-2 border-white rounded-full"
            style={{ width: 6, height: 6, left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
          />
        </div>
      </div>

      {/* Health bar - top left */}
      <div className="absolute top-4 left-4">
        <div className="flex items-center gap-2">
          <span className="text-red-400 font-bold text-sm font-mono">HP</span>
          <div className="relative w-36 h-4 bg-gray-800/80 rounded border border-gray-600">
            <div
              className="absolute inset-0 rounded transition-all duration-300"
              style={{
                width: `${gameState.playerHp}%`,
                background: gameState.playerHp > 50
                  ? "linear-gradient(90deg, #22c55e, #16a34a)"
                  : gameState.playerHp > 25
                  ? "linear-gradient(90deg, #eab308, #ca8a04)"
                  : "linear-gradient(90deg, #ef4444, #b91c1c)",
              }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-xs text-white font-bold font-mono">
              {gameState.playerHp}
            </span>
          </div>
        </div>
      </div>

      {/* Score / Kills - top right */}
      <div className="absolute top-4 right-4 text-right">
        <div className="bg-gray-900/70 rounded px-3 py-1 border border-gray-600">
          <div className="text-yellow-400 font-bold font-mono text-sm">KILLS: {gameState.kills}</div>
          <div className="text-white font-mono text-xs">SCORE: {gameState.score}</div>
        </div>
      </div>

      {/* Ammo display - bottom right above weapon bar */}
      <div className="absolute bottom-24 right-4">
        {!weapon.isMelee ? (
          <div className="bg-gray-900/80 rounded-lg px-4 py-2 border border-gray-600 text-right">
            {gameState.isReloading ? (
              <div className="text-yellow-400 font-bold font-mono text-lg animate-pulse">
                Töltés...
              </div>
            ) : (
              <>
                <div className="text-white font-bold font-mono text-2xl leading-none">
                  <span className="text-yellow-300">{weaponState.currentAmmo}</span>
                  <span className="text-gray-400 text-base mx-1">/</span>
                  <span className="text-gray-300 text-lg">{weaponState.reserveAmmo}</span>
                </div>
                <div className="text-gray-400 font-mono text-xs mt-1">
                  {weaponState.reserveAmmo === 0 && weaponState.currentAmmo === 0 ? (
                    <span className="text-red-400">NINCS TÖLTÉNY</span>
                  ) : (
                    weapon.name.toUpperCase()
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="bg-gray-900/80 rounded-lg px-4 py-2 border border-gray-600 text-right">
            <div className="text-green-400 font-bold font-mono text-lg">∞</div>
            <div className="text-gray-400 font-mono text-xs">KÉS</div>
          </div>
        )}
      </div>

      {/* Weapon bar - bottom center, raised above joysticks */}
      <div className="absolute bottom-52 left-0 right-0 flex justify-center">
        <div className="flex items-end gap-2 bg-gray-900/70 rounded-xl px-4 py-3 border border-gray-700 pointer-events-auto">
          {WEAPON_CONFIGS.map((w, i) => (
            <button
              key={w.id}
              onClick={() => onWeaponSelect(i)}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <span
                className={`text-xs font-mono font-bold ${
                  gameState.activeWeapon === i ? "text-yellow-400" : "text-gray-500"
                }`}
              >
                [{i + 1}]
              </span>
              <WeaponIcon weaponId={w.id} isActive={gameState.activeWeapon === i} />
              <span
                className={`text-xs font-mono ${
                  gameState.activeWeapon === i ? "text-yellow-300" : "text-gray-500"
                }`}
              >
                {w.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Reload prompt */}
      {!weapon.isMelee &&
        weaponState.currentAmmo < weapon.magSize &&
        !gameState.isReloading &&
        weaponState.reserveAmmo > 0 && (
          <div className="absolute bottom-72 left-0 right-0 flex justify-center">
            <div className="bg-gray-900/70 rounded px-3 py-1 text-yellow-400 font-mono text-sm animate-pulse">
              [R] Töltés
            </div>
          </div>
        )}

      {/* Reload progress bar */}
      {gameState.isReloading && (
        <div className="absolute bottom-72 left-0 right-0 flex justify-center">
          <div className="bg-gray-900/80 rounded-lg px-4 py-2 flex flex-col items-center gap-1">
            <span className="text-yellow-400 font-mono text-sm">Töltés...</span>
            <div className="w-32 h-2 bg-gray-700 rounded">
              <div
                className="h-full bg-yellow-400 rounded transition-all"
                style={{ width: `${gameState.reloadProgress * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Kill flash */}
    </div>
  );
}
