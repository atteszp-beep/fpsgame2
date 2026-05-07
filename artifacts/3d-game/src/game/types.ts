export interface WeaponConfig {
  id: string;
  name: string;
  magSize: number;
  totalReserve: number;
  reloadTime: number;
  fireRate: number;
  damage: number;
  range: number;
  isMelee: boolean;
  autoFire: boolean;
}

export interface WeaponState {
  currentAmmo: number;
  reserveAmmo: number;
}

export interface EnemyData {
  id: number;
  position: [number, number, number];
  hp: number;
  maxHp: number;
}

export type GamePhase = "start" | "playing" | "dead";

export interface GameState {
  phase: GamePhase;
  score: number;
  kills: number;
  playerHp: number;
  activeWeapon: number;
  weapons: WeaponState[];
  isReloading: boolean;
  reloadProgress: number;
  enemies: EnemyData[];
}
