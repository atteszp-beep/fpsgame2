import * as THREE from "three";

const GRASS_COLOR = "#2d5a1b";
const GRASS_MID = "#3a7a24";
const WALL_COLOR = "#8B7355";
const ROOF_COLOR = "#6B4423";
const WINDOW_COLOR = "#87CEEB";
const CONCRETE_COLOR = "#9E9E9E";
const TRUNK_COLOR = "#5C3D1E";
const LEAVES_COLOR_1 = "#2E7D32";
const LEAVES_COLOR_2 = "#388E3C";
const LEAVES_COLOR_3 = "#1B5E20";
const ROAD_COLOR = "#424242";
const ROAD_LINE = "#F5F5F5";

// Pre-calculated tree positions (no Math.random() in render)
const TREE_DATA = [
  { x: -22, z: -22, scale: 1.0, lc: LEAVES_COLOR_1 },
  { x: -18, z: -20, scale: 1.2, lc: LEAVES_COLOR_2 },
  { x: -24, z: -10, scale: 0.9, lc: LEAVES_COLOR_3 },
  { x: -22, z: 5, scale: 1.1, lc: LEAVES_COLOR_1 },
  { x: -20, z: 18, scale: 1.0, lc: LEAVES_COLOR_2 },
  { x: -24, z: 22, scale: 0.85, lc: LEAVES_COLOR_3 },
  { x: 22, z: -22, scale: 1.0, lc: LEAVES_COLOR_2 },
  { x: 18, z: -18, scale: 1.15, lc: LEAVES_COLOR_1 },
  { x: 24, z: -5, scale: 0.9, lc: LEAVES_COLOR_3 },
  { x: 22, z: 10, scale: 1.0, lc: LEAVES_COLOR_2 },
  { x: 20, z: 20, scale: 1.2, lc: LEAVES_COLOR_1 },
  { x: -5, z: -26, scale: 1.0, lc: LEAVES_COLOR_3 },
  { x: 8, z: -25, scale: 0.9, lc: LEAVES_COLOR_1 },
  { x: -10, z: 25, scale: 1.1, lc: LEAVES_COLOR_2 },
  { x: 5, z: 24, scale: 1.0, lc: LEAVES_COLOR_3 },
  { x: -14, z: 12, scale: 0.85, lc: LEAVES_COLOR_1 },
  { x: 14, z: -12, scale: 0.95, lc: LEAVES_COLOR_2 },
  { x: 16, z: 16, scale: 1.0, lc: LEAVES_COLOR_3 },
  { x: -16, z: -14, scale: 1.1, lc: LEAVES_COLOR_1 },
];

function Tree({ x, z, scale, lc }: { x: number; z: number; scale: number; lc: string }) {
  const trunkH = 1.8 * scale;
  const leavesH = 2.5 * scale;
  const leavesR = 1.2 * scale;

  return (
    <group position={[x, 0, z]}>
      {/* Trunk */}
      <mesh position={[0, trunkH / 2, 0]} castShadow>
        <cylinderGeometry args={[0.18 * scale, 0.22 * scale, trunkH, 7]} />
        <meshStandardMaterial color={TRUNK_COLOR} roughness={0.9} />
      </mesh>
      {/* Lower leaves */}
      <mesh position={[0, trunkH + leavesH * 0.3, 0]} castShadow receiveShadow>
        <coneGeometry args={[leavesR, leavesH * 0.65, 7]} />
        <meshStandardMaterial color={lc} roughness={0.8} />
      </mesh>
      {/* Mid leaves */}
      <mesh position={[0, trunkH + leavesH * 0.62, 0]} castShadow>
        <coneGeometry args={[leavesR * 0.75, leavesH * 0.55, 7]} />
        <meshStandardMaterial color={lc} roughness={0.8} />
      </mesh>
      {/* Top leaves */}
      <mesh position={[0, trunkH + leavesH * 0.9, 0]} castShadow>
        <coneGeometry args={[leavesR * 0.45, leavesH * 0.4, 7]} />
        <meshStandardMaterial color={LEAVES_COLOR_1} roughness={0.8} />
      </mesh>
    </group>
  );
}

interface BuildingProps {
  x: number;
  z: number;
  w: number;
  d: number;
  floors: number;
  wallColor?: string;
  roofColor?: string;
}

function Building({ x, z, w, d, floors, wallColor = WALL_COLOR, roofColor = ROOF_COLOR }: BuildingProps) {
  const floorH = 3.2;
  const totalH = floors * floorH;
  const windows: { wx: number; wz: number; side: "front" | "back" | "left" | "right" }[] = [];

  return (
    <group position={[x, 0, z]}>
      {/* Main body */}
      <mesh position={[0, totalH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, totalH, d]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>

      {/* Roof */}
      <mesh position={[0, totalH + 0.25, 0]} castShadow>
        <boxGeometry args={[w + 0.3, 0.5, d + 0.3]} />
        <meshStandardMaterial color={roofColor} roughness={0.7} />
      </mesh>

      {/* Windows - front */}
      {Array.from({ length: floors }).map((_, fi) =>
        Array.from({ length: Math.max(1, Math.floor(w / 2.5)) }).map((_, wi) => {
          const wCount = Math.max(1, Math.floor(w / 2.5));
          const wSpacing = w / (wCount + 1);
          const wx = -w / 2 + wSpacing * (wi + 1);
          const wy = fi * floorH + floorH * 0.55;
          return (
            <mesh key={`f-${fi}-${wi}`} position={[wx, wy, d / 2 + 0.05]} castShadow>
              <boxGeometry args={[0.7, 0.9, 0.08]} />
              <meshStandardMaterial color={WINDOW_COLOR} roughness={0.1} metalness={0.3} transparent opacity={0.85} />
            </mesh>
          );
        })
      )}

      {/* Windows - back */}
      {Array.from({ length: floors }).map((_, fi) =>
        Array.from({ length: Math.max(1, Math.floor(w / 2.5)) }).map((_, wi) => {
          const wCount = Math.max(1, Math.floor(w / 2.5));
          const wSpacing = w / (wCount + 1);
          const wx = -w / 2 + wSpacing * (wi + 1);
          const wy = fi * floorH + floorH * 0.55;
          return (
            <mesh key={`b-${fi}-${wi}`} position={[wx, wy, -d / 2 - 0.05]} castShadow>
              <boxGeometry args={[0.7, 0.9, 0.08]} />
              <meshStandardMaterial color={WINDOW_COLOR} roughness={0.1} metalness={0.3} transparent opacity={0.85} />
            </mesh>
          );
        })
      )}

      {/* Windows - sides */}
      {Array.from({ length: floors }).map((_, fi) =>
        Array.from({ length: Math.max(1, Math.floor(d / 2.5)) }).map((_, wi) => {
          const wCount = Math.max(1, Math.floor(d / 2.5));
          const wSpacing = d / (wCount + 1);
          const wz = -d / 2 + wSpacing * (wi + 1);
          const wy = fi * floorH + floorH * 0.55;
          return (
            <group key={`s-${fi}-${wi}`}>
              <mesh position={[w / 2 + 0.05, wy, wz]}>
                <boxGeometry args={[0.08, 0.9, 0.7]} />
                <meshStandardMaterial color={WINDOW_COLOR} roughness={0.1} metalness={0.3} transparent opacity={0.85} />
              </mesh>
              <mesh position={[-w / 2 - 0.05, wy, wz]}>
                <boxGeometry args={[0.08, 0.9, 0.7]} />
                <meshStandardMaterial color={WINDOW_COLOR} roughness={0.1} metalness={0.3} transparent opacity={0.85} />
              </mesh>
            </group>
          );
        })
      )}

      {/* Door */}
      <mesh position={[0, 1.1, d / 2 + 0.06]}>
        <boxGeometry args={[1.0, 2.2, 0.08]} />
        <meshStandardMaterial color="#5D4037" roughness={0.9} />
      </mesh>
    </group>
  );
}

function SmallHouse({ x, z, rot = 0 }: { x: number; z: number; rot?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      {/* Walls */}
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[5, 3.2, 4]} />
        <meshStandardMaterial color="#D7B89C" roughness={0.85} />
      </mesh>
      {/* Pitched roof */}
      <mesh position={[0, 3.7, 0]} castShadow>
        <coneGeometry args={[3.6, 2.2, 4]} />
        <meshStandardMaterial color="#8B3A3A" roughness={0.8} />
      </mesh>
      {/* Door */}
      <mesh position={[0, 1.1, 2.06]}>
        <boxGeometry args={[0.9, 2.2, 0.08]} />
        <meshStandardMaterial color="#5D4037" roughness={0.9} />
      </mesh>
      {/* Window left */}
      <mesh position={[-1.5, 1.8, 2.06]}>
        <boxGeometry args={[0.8, 0.8, 0.08]} />
        <meshStandardMaterial color={WINDOW_COLOR} roughness={0.1} metalness={0.3} transparent opacity={0.8} />
      </mesh>
      {/* Window right */}
      <mesh position={[1.5, 1.8, 2.06]}>
        <boxGeometry args={[0.8, 0.8, 0.08]} />
        <meshStandardMaterial color={WINDOW_COLOR} roughness={0.1} metalness={0.3} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

function Fence({ x1, z1, x2, z2 }: { x1: number; z1: number; x2: number; z2: number }) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dx, dz);
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const posts = Math.floor(len / 1.5);

  return (
    <group>
      {/* Rail */}
      <mesh position={[cx, 1.1, cz]} rotation={[0, angle, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, len]} />
        <meshStandardMaterial color="#8B6914" roughness={0.9} />
      </mesh>
      <mesh position={[cx, 0.7, cz]} rotation={[0, angle, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, len]} />
        <meshStandardMaterial color="#8B6914" roughness={0.9} />
      </mesh>
      {/* Posts */}
      {Array.from({ length: posts + 1 }).map((_, i) => {
        const t = i / posts;
        const px = x1 + dx * t;
        const pz = z1 + dz * t;
        return (
          <mesh key={i} position={[px, 0.65, pz]} castShadow>
            <boxGeometry args={[0.1, 1.3, 0.1]} />
            <meshStandardMaterial color="#6D4C1F" roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Level() {
  return (
    <group>
      {/* === GRASS FLOOR === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60, 10, 10]} />
        <meshStandardMaterial color={GRASS_COLOR} roughness={1} />
      </mesh>

      {/* Grass patches (darker spots) */}
      {[
        [8, -8], [-12, 10], [15, 5], [-5, -15], [20, -15], [-20, 5],
      ].map(([px, pz], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[px!, 0.01, pz!]} receiveShadow>
          <circleGeometry args={[3 + i * 0.5, 8]} />
          <meshStandardMaterial color={GRASS_MID} roughness={1} />
        </mesh>
      ))}

      {/* === ROAD (cross in center) === */}
      {/* Main road N-S */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[5, 60]} />
        <meshStandardMaterial color={ROAD_COLOR} roughness={0.95} />
      </mesh>
      {/* Main road E-W */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[60, 5]} />
        <meshStandardMaterial color={ROAD_COLOR} roughness={0.95} />
      </mesh>
      {/* Road center lines */}
      {[-20, -13, -6, 1, 8, 15, 22].map((z, i) => (
        <mesh key={`rl-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, z]}>
          <planeGeometry args={[0.2, 3]} />
          <meshStandardMaterial color={ROAD_LINE} />
        </mesh>
      ))}
      {[-20, -13, -6, 1, 8, 15, 22].map((x, i) => (
        <mesh key={`rr-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.03, 0]}>
          <planeGeometry args={[3, 0.2]} />
          <meshStandardMaterial color={ROAD_LINE} />
        </mesh>
      ))}

      {/* === BOUNDARY WALLS === */}
      {[
        { p: [0, 3, -29.5] as [number,number,number], s: [60, 6, 1] as [number,number,number] },
        { p: [0, 3, 29.5] as [number,number,number], s: [60, 6, 1] as [number,number,number] },
        { p: [-29.5, 3, 0] as [number,number,number], s: [1, 6, 60] as [number,number,number] },
        { p: [29.5, 3, 0] as [number,number,number], s: [1, 6, 60] as [number,number,number] },
      ].map((w, i) => (
        <mesh key={`bw-${i}`} position={w.p} receiveShadow castShadow>
          <boxGeometry args={w.s} />
          <meshStandardMaterial color="#556B2F" roughness={0.9} />
        </mesh>
      ))}

      {/* === BUILDINGS === */}
      {/* Large office building NE */}
      <Building x={16} z={-16} w={8} d={7} floors={3} wallColor="#B0BEC5" roofColor="#546E7A" />
      {/* Medium building NW */}
      <Building x={-15} z={-15} w={7} d={6} floors={2} wallColor="#BCAAA4" roofColor="#6D4C41" />
      {/* Tall building SE */}
      <Building x={16} z={16} w={6} d={6} floors={4} wallColor="#CFD8DC" roofColor="#455A64" />
      {/* Small building SW */}
      <Building x={-16} z={16} w={5} d={5} floors={2} wallColor="#D7CCC8" roofColor="#795548" />
      {/* Small shop near center */}
      <Building x={9} z={-9} w={4} d={4} floors={1} wallColor="#FFCC80" roofColor="#E65100" />
      <Building x={-9} z={9} w={4} d={4} floors={1} wallColor="#FFCC80" roofColor="#E65100" />

      {/* === HOUSES === */}
      <SmallHouse x={-20} z={-5} rot={0.3} />
      <SmallHouse x={20} z={5} rot={-0.2} />
      <SmallHouse x={8} z={22} rot={0.1} />
      <SmallHouse x={-8} z={-22} rot={-0.1} />

      {/* === FENCES === */}
      <Fence x1={-26} z1={-8} x2={-26} z2={2} />
      <Fence x1={26} z1={8} x2={26} z2={-2} />
      <Fence x1={-8} z1={26} x2={2} z2={26} />
      <Fence x1={8} z1={-26} x2={-2} z2={-26} />

      {/* === TREES === */}
      {TREE_DATA.map((t, i) => (
        <Tree key={i} x={t.x} z={t.z} scale={t.scale} lc={t.lc} />
      ))}

      {/* === GRID for gameplay reference === */}
      <gridHelper args={[60, 30, "#2a5010", "#1e3d0a"]} position={[0, 0.015, 0]} />
    </group>
  );
}
