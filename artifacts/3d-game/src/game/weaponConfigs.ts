import type { WeaponConfig } from "./types";

export const WEAPON_CONFIGS: WeaponConfig[] = [
  {
    id: "knife",
    name: "Kés",
    magSize: 0,
    totalReserve: 0,
    reloadTime: 0,
    fireRate: 1.5,
    damage: 50,
    range: 2.5,
    isMelee: true,
    autoFire: false,
  },
  {
    id: "pistol",
    name: "Pisztoly",
    magSize: 12,
    totalReserve: 60,
    reloadTime: 1.5,
    fireRate: 0,
    damage: 30,
    range: 100,
    isMelee: false,
    autoFire: false,
  },
  {
    id: "mp5",
    name: "MP5",
    magSize: 30,
    totalReserve: 150,
    reloadTime: 2.0,
    fireRate: 10,
    damage: 20,
    range: 80,
    isMelee: false,
    autoFire: true,
  },
];

export const getInitialWeaponStates = () =>
  WEAPON_CONFIGS.map((w) => ({
    currentAmmo: w.magSize,
    reserveAmmo: w.totalReserve,
  }));
