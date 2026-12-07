import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { ALL_FLOORS, ALL_WALLPAPERS, FOOD_CATALOG, FURNITURE_CATALOG } from '../data/catalog';
import { getPetMoodState } from '../state/gameEngine';
import type { GameState, RoomId } from '../types/game';
import { soundManager } from '../utils/sound';
import { Furniture3D } from './Furniture3D';
import { Pet3D } from './Pet3D';
import { ROOM_CENTERS, ROOM_SIZE, clampFurniturePosition } from './roomBounds';

interface ApartmentSceneProps {
  state: GameState;
  isDecorating: boolean;
  selectedFurnitureId: string | null;
  onSelectFurniture: (id: string | null) => void;
  onMoveFurniture: (
    roomId: RoomId,
    furnitureId: string,
    pos: { x: number; y: number; z: number },
    rotationY: number,
  ) => void;
  onPetTap: () => void;
  onStationTap: (roomId: RoomId) => void;
  eatingFoodId: string | null;
  playingToyId: string | null;
  ballThrowKey: number;
  miniGameActive: boolean;
  miniGamePetX: number;
  onMiniGameMovePetX: (x: number) => void;
  onMiniGameCatch: () => void;
}

function createSurfaceTexture(
  color: string,
  secondary: string | undefined,
  pattern: string | undefined,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 512, 512);
    const sec = secondary || '#ffffff';

    if (pattern === 'planks') {
      ctx.strokeStyle = sec;
      ctx.lineWidth = 6;
      for (let y = 0; y < 512; y += 96) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }
      for (let y = 0; y < 512; y += 96) {
        const offset = (y / 96) % 2 === 0 ? 128 : 256;
        ctx.beginPath();
        ctx.moveTo(offset, y);
        ctx.lineTo(offset, y + 96);
        ctx.stroke();
      }
    } else if (pattern === 'tiles') {
      ctx.strokeStyle = sec;
      ctx.lineWidth = 7;
      for (let i = 0; i <= 512; i += 128) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
    } else if (pattern === 'carpet') {
      ctx.fillStyle = sec;
      for (let x = 16; x < 512; x += 36) {
        for (let y = 16; y < 512; y += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (pattern === 'dots') {
      ctx.fillStyle = sec;
      for (let x = 40; x < 512; x += 84) {
        for (let y = 40; y < 512; y += 84) {
          ctx.beginPath();
          ctx.arc(x + ((y / 84) % 2 ? 22 : 0), y, 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (pattern === 'stars') {
      ctx.fillStyle = sec;
      const pts = [
        [80, 90],
        [300, 84],
        [420, 240],
        [168, 310],
        [350, 412],
      ];
      pts.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(sx - 20, sy - 2.5, 40, 5);
        ctx.fillRect(sx - 2.5, sy - 20, 5, 40);
      });
    } else if (pattern === 'clouds') {
      ctx.fillStyle = sec;
      [
        [136, 152],
        [376, 356],
      ].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 40, 0, Math.PI * 2);
        ctx.arc(cx - 38, cy + 12, 28, 0, Math.PI * 2);
        ctx.arc(cx + 42, cy + 12, 30, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function InteractiveSoapBubbles({ active }: { active: boolean }) {
  const [popped, setPopped] = useState<Record<number, number>>({});
  const groupRef = useRef<THREE.Group>(null);
  const configs = useMemo(
    () => [
      { base: [0.9, 1.35, -0.4], phase: 0, r: 0.16 },
      { base: [1.45, 1.75, -0.8], phase: 1.4, r: 0.12 },
      { base: [0.4, 1.65, -1.1], phase: 2.7, r: 0.14 },
      { base: [1.25, 1.15, 0.2], phase: 3.9, r: 0.11 },
    ],
    [],
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const now = Date.now();
    groupRef.current.children.forEach((child, idx) => {
      const cfg = configs[idx];
      const poppedAt = popped[idx] ?? 0;
      const isHidden = now - poppedAt < 2400;
      child.visible = active && !isHidden;
      child.position.set(
        cfg.base[0] + Math.sin(t * 1.4 + cfg.phase) * 0.14,
        cfg.base[1] + Math.cos(t * 1.1 + cfg.phase) * 0.16,
        cfg.base[2],
      );
    });
  });

  return (
    <group ref={groupRef}>
      {configs.map((cfg, idx) => (
        <mesh
          key={idx}
          onClick={(e) => {
            e.stopPropagation();
            soundManager.playBubble();
            setPopped((p) => ({ ...p, [idx]: Date.now() }));
          }}
        >
          <sphereGeometry args={[cfg.r, 18, 18]} />
          <meshPhysicalMaterial
            color="#d8f3ff"
            roughness={0.05}
            metalness={0.1}
            transmission={0.7}
            transparent
            opacity={0.65}
          />
        </mesh>
      ))}
    </group>
  );
}

function PhysicsBall3D({
  throwKey,
  color,
  onBallPosition,
  onFinished,
}: {
  throwKey: number;
  color: string;
  onBallPosition: (pos: [number, number] | null) => void;
  onFinished: () => void;
}) {
  const [cx, , cz] = ROOM_CENTERS.living;
  const meshRef = useRef<THREE.Mesh>(null);
  const phys = useRef({
    active: false,
    x: 0,
    y: 0.8,
    z: 1.2,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0,
  });

  useEffect(() => {
    if (throwKey <= 0) return;
    const dir = Math.random() > 0.5 ? 1 : -1;
    phys.current = {
      active: true,
      x: 0,
      y: 0.9,
      z: 1.4,
      vx: dir * (1.8 + Math.random() * 1.2),
      vy: 3.4,
      vz: -2.2 - Math.random() * 0.9,
      life: 0,
    };
  }, [throwKey]);

  useFrame((_, delta) => {
    const p = phys.current;
    const mesh = meshRef.current;
    if (!p.active || !mesh) return;

    const dt = Math.min(delta, 0.05);
    p.life += dt;
    p.vy -= 9.8 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;

    // Floor bounce
    if (p.y < 0.22) {
      p.y = 0.22;
      p.vy = -p.vy * 0.65;
      p.vx *= 0.86;
      p.vz *= 0.86;
    }

    // Room wall bounces
    if (p.x > 2.0) {
      p.x = 2.0;
      p.vx = -Math.abs(p.vx) * 0.78;
    } else if (p.x < -2.0) {
      p.x = -2.0;
      p.vx = Math.abs(p.vx) * 0.78;
    }
    if (p.z > 1.8) {
      p.z = 1.8;
      p.vz = -Math.abs(p.vz) * 0.78;
    } else if (p.z < -1.2) {
      p.z = -1.2;
      p.vz = Math.abs(p.vz) * 0.78;
    }

    mesh.position.set(cx + p.x, p.y, cz + p.z);
    mesh.rotation.x += p.vz * dt * 3;
    mesh.rotation.z -= p.vx * dt * 3;

    onBallPosition([cx + p.x, cz + p.z]);

    if (p.life > 3.2) {
      p.active = false;
      onBallPosition(null);
      onFinished();
    }
  });

  if (throwKey <= 0) return null;

  return (
    <mesh ref={meshRef} visible={phys.current.active} castShadow>
      <sphereGeometry args={[0.22, 20, 18]} />
      <meshStandardMaterial color={color} roughness={0.22} metalness={0.08} />
    </mesh>
  );
}

function RoomBox({
  roomId,
  wallpaperId,
  floorId,
  isSleeping,
  toiletNeedsCleaning,
  eatingFoodId,
  onStationTap,
}: {
  roomId: RoomId;
  wallpaperId: string;
  floorId: string;
  isSleeping: boolean;
  toiletNeedsCleaning: boolean;
  eatingFoodId: string | null;
  onStationTap: (roomId: RoomId) => void;
}) {
  const [cx, , cz] = ROOM_CENTERS[roomId];

  const wallMeta = ALL_WALLPAPERS.find((w) => w.id === wallpaperId) ?? ALL_WALLPAPERS[0];
  const floorMeta = ALL_FLOORS.find((f) => f.id === floorId) ?? ALL_FLOORS[0];

  const wallTexture = useMemo(
    () => createSurfaceTexture(wallMeta.color, wallMeta.secondaryColor, wallMeta.pattern),
    [wallMeta.color, wallMeta.secondaryColor, wallMeta.pattern],
  );
  const floorTexture = useMemo(
    () => createSurfaceTexture(floorMeta.color, floorMeta.secondaryColor, floorMeta.pattern),
    [floorMeta.color, floorMeta.secondaryColor, floorMeta.pattern],
  );

  const foodMeta = eatingFoodId ? FOOD_CATALOG.find((f) => f.id === eatingFoodId) : null;

  return (
    <group position={[cx, 0, cz]}>
      {/* Floor slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshStandardMaterial map={floorTexture} roughness={0.68} />
      </mesh>
      {/* Room base thickness */}
      <mesh position={[0, -0.16, 0]} receiveShadow>
        <boxGeometry args={[ROOM_SIZE + 0.24, 0.32, ROOM_SIZE + 0.24]} />
        <meshStandardMaterial color="#fff5e6" roughness={0.7} />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 1.65, -ROOM_SIZE / 2 - 0.06]} receiveShadow>
        <boxGeometry args={[ROOM_SIZE + 0.28, 3.3, 0.14]} />
        <meshStandardMaterial map={wallTexture} roughness={0.8} />
      </mesh>

      {/* Crisp White Baseboard & Top Molding on Back Wall */}
      <mesh position={[0, 0.11, -ROOM_SIZE / 2 + 0.03]}>
        <boxGeometry args={[ROOM_SIZE, 0.22, 0.06]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.24, -ROOM_SIZE / 2 + 0.03]}>
        <boxGeometry args={[ROOM_SIZE + 0.28, 0.12, 0.08]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>

      {/* Left divider wall */}
      <mesh
        position={[-ROOM_SIZE / 2 - 0.12, roomId === 'living' ? 1.65 : 1.05, 0]}
        receiveShadow
      >
        <boxGeometry args={[0.16, roomId === 'living' ? 3.3 : 2.1, ROOM_SIZE]} />
        <meshStandardMaterial map={wallTexture} roughness={0.8} />
      </mesh>
      <mesh position={[-ROOM_SIZE / 2 - 0.01, 0.11, 0]}>
        <boxGeometry args={[0.06, 0.22, ROOM_SIZE]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>

      {/* Outer right wall on bathroom */}
      {roomId === 'bathroom' && (
        <mesh position={[ROOM_SIZE / 2 + 0.12, 1.65, 0]} receiveShadow>
          <boxGeometry args={[0.16, 3.3, ROOM_SIZE]} />
          <meshStandardMaterial map={wallTexture} roughness={0.8} />
        </mesh>
      )}

      {/* LIVING ROOM: Sunny window with curtains, plush sofa, coffee table, braided rug */}
      {roomId === 'living' && (
        <group>
          {/* Braided rug */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.55]} receiveShadow>
            <circleGeometry args={[1.5, 36]} />
            <meshStandardMaterial color="#ffe184" roughness={0.85} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.55]} receiveShadow>
            <ringGeometry args={[1.15, 1.32, 36]} />
            <meshStandardMaterial color="#ff9f1c" roughness={0.85} />
          </mesh>

          {/* Sunny Window with Curtains */}
          <group position={[-1.3, 1.85, -2.74]}>
            <mesh>
              <boxGeometry args={[1.55, 1.25, 0.08]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[1.34, 1.04]} />
              <meshBasicMaterial color={isSleeping ? '#1e293b' : '#7dd3fc'} />
            </mesh>
            {/* Window crossbars */}
            <mesh position={[0, 0, 0.055]}>
              <boxGeometry args={[1.34, 0.06, 0.03]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.055]}>
              <boxGeometry args={[0.06, 1.04, 0.03]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {/* Sun */}
            <mesh position={[0.32, 0.24, 0.05]}>
              <circleGeometry args={[0.16, 18]} />
              <meshBasicMaterial color={isSleeping ? '#fef08a' : '#fde047'} />
            </mesh>
            {/* Curtain rod & pastel curtains */}
            <mesh position={[0, 0.72, 0.09]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, 1.95, 12]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.4} roughness={0.3} />
            </mesh>
            <RoundedBox args={[0.32, 1.48, 0.1]} radius={0.05} position={[-0.78, 0.0, 0.1]} castShadow>
              <meshStandardMaterial color="#ffafcc" roughness={0.75} />
            </RoundedBox>
            <RoundedBox args={[0.32, 1.48, 0.1]} radius={0.05} position={[0.78, 0.0, 0.1]} castShadow>
              <meshStandardMaterial color="#ffafcc" roughness={0.75} />
            </RoundedBox>
          </group>

          {/* Cozy Plush Pastel Sofa */}
          <group position={[1.15, 0, -1.95]}>
            {/* Sofa base */}
            <RoundedBox args={[1.85, 0.45, 0.92]} radius={0.12} position={[0, 0.28, 0]} castShadow receiveShadow>
              <meshStandardMaterial color="#ff8fab" roughness={0.72} />
            </RoundedBox>
            {/* Sofa backrest */}
            <RoundedBox args={[1.85, 0.65, 0.28]} radius={0.12} position={[0, 0.68, -0.34]} castShadow>
              <meshStandardMaterial color="#fb6f92" roughness={0.72} />
            </RoundedBox>
            {/* Armrests */}
            <RoundedBox args={[0.24, 0.48, 0.88]} radius={0.09} position={[-0.86, 0.45, 0]} castShadow>
              <meshStandardMaterial color="#fb6f92" roughness={0.72} />
            </RoundedBox>
            <RoundedBox args={[0.24, 0.48, 0.88]} radius={0.09} position={[0.86, 0.45, 0]} castShadow>
              <meshStandardMaterial color="#fb6f92" roughness={0.72} />
            </RoundedBox>
            {/* Throw pillows */}
            <RoundedBox args={[0.38, 0.34, 0.16]} radius={0.08} position={[-0.48, 0.64, -0.12]} rotation={[0.1, 0.25, 0.15]} castShadow>
              <meshStandardMaterial color="#ffd166" roughness={0.75} />
            </RoundedBox>
            <RoundedBox args={[0.38, 0.34, 0.16]} radius={0.08} position={[0.48, 0.64, -0.12]} rotation={[0.1, -0.25, -0.15]} castShadow>
              <meshStandardMaterial color="#a8dadc" roughness={0.75} />
            </RoundedBox>
          </group>
        </group>
      )}

      {/* KITCHEN: Mint retro fridge with magnets, upper & lower cabinets, kettle, bowl */}
      {roomId === 'kitchen' && (
        <group>
          {/* Mint retro fridge */}
          <group position={[-1.95, 0, -2.0]} onClick={(e) => { e.stopPropagation(); onStationTap('kitchen'); }}>
            <RoundedBox args={[1.0, 2.05, 0.88]} radius={0.14} position={[0, 1.025, 0]} castShadow receiveShadow>
              <meshStandardMaterial color="#8ecae6" roughness={0.28} />
            </RoundedBox>
            <mesh position={[0.34, 1.38, 0.46]}>
              <capsuleGeometry args={[0.028, 0.28, 6, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.18} metalness={0.2} />
            </mesh>
            <mesh position={[0.34, 0.62, 0.46]}>
              <capsuleGeometry args={[0.028, 0.22, 6, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.18} metalness={0.2} />
            </mesh>
            {/* Fridge magnets */}
            <mesh position={[-0.18, 1.55, 0.45]}>
              <sphereGeometry args={[0.06, 12, 12]} />
              <meshStandardMaterial color="#ff5d8f" roughness={0.3} />
            </mesh>
            <mesh position={[0.02, 1.44, 0.45]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial color="#ffd166" roughness={0.3} />
            </mesh>
          </group>

          {/* Lower kitchen counter with cabinets */}
          <RoundedBox args={[2.15, 0.88, 0.88]} radius={0.08} position={[0.5, 0.44, -2.1]} castShadow receiveShadow>
            <meshStandardMaterial color="#ffddb3" roughness={0.48} />
          </RoundedBox>
          <mesh position={[0.5, 0.91, -2.1]} castShadow>
            <boxGeometry args={[2.24, 0.08, 0.94]} />
            <meshStandardMaterial color="#ffffff" roughness={0.25} />
          </mesh>
          {/* Upper wall cabinets */}
          <RoundedBox args={[1.9, 0.72, 0.48]} radius={0.06} position={[0.55, 2.25, -2.42]} castShadow>
            <meshStandardMaterial color="#fff1dc" roughness={0.45} />
          </RoundedBox>
          {/* Cute pastel kettle on counter */}
          <group position={[0.95, 0.95, -2.0]}>
            <mesh position={[0, 0.16, 0]} castShadow>
              <sphereGeometry args={[0.18, 16, 16]} />
              <meshStandardMaterial color="#ff6b6b" roughness={0.25} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0.34, 0]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#ffd166" roughness={0.2} />
            </mesh>
          </group>

          {/* Feeding mat + Ceramic pet bowl */}
          <group position={[1.05, 0, 0.18]} onClick={(e) => { e.stopPropagation(); onStationTap('kitchen'); }}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
              <circleGeometry args={[0.62, 24]} />
              <meshStandardMaterial color="#bde0fe" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.13, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.44, 0.26, 24]} />
              <meshStandardMaterial color="#ff5d8f" roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.29, 0.29, 0.08, 20]} />
              <meshStandardMaterial color={foodMeta ? foodMeta.color : '#c68b59'} roughness={0.55} />
            </mesh>
          </group>
        </group>
      )}

      {/* BEDROOM: Cozy wooden bed with headboard & duvet, glowing nightlight, moon picture */}
      {roomId === 'bedroom' && (
        <group>
          {/* Soft bedside rug */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.014, 0.6]} receiveShadow>
            <circleGeometry args={[1.35, 32]} />
            <meshStandardMaterial color="#e0c3fc" roughness={0.85} />
          </mesh>

          {/* Cozy Bed */}
          <group
            position={[-0.95, 0, -1.15]}
            onClick={(e) => {
              e.stopPropagation();
              onStationTap('bedroom');
            }}
          >
            {/* Headboard */}
            <RoundedBox args={[1.82, 0.92, 0.14]} radius={0.08} position={[0, 0.56, -0.7]} castShadow>
              <meshStandardMaterial color="#7209b7" roughness={0.5} />
            </RoundedBox>
            {/* Bed frame */}
            <RoundedBox args={[1.82, 0.34, 1.48]} radius={0.1} position={[0, 0.17, 0]} castShadow receiveShadow>
              <meshStandardMaterial color="#9b5de5" roughness={0.55} />
            </RoundedBox>
            {/* Fluffy duvet */}
            <RoundedBox args={[1.64, 0.22, 1.24]} radius={0.1} position={[0, 0.36, 0.05]} castShadow>
              <meshStandardMaterial color="#f5ebff" roughness={0.75} />
            </RoundedBox>
            {/* Two pillows */}
            <RoundedBox args={[0.62, 0.16, 0.42]} radius={0.07} position={[-0.38, 0.5, -0.38]} castShadow>
              <meshStandardMaterial color="#ffd166" roughness={0.75} />
            </RoundedBox>
            <RoundedBox args={[0.62, 0.16, 0.42]} radius={0.07} position={[0.38, 0.5, -0.38]} castShadow>
              <meshStandardMaterial color="#ffafcc" roughness={0.75} />
            </RoundedBox>
          </group>

          {/* Framed moon art above bed */}
          <group position={[-0.95, 2.05, -2.74]}>
            <mesh castShadow>
              <boxGeometry args={[0.92, 0.72, 0.06]} />
              <meshStandardMaterial color="#ffd166" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[0.76, 0.56]} />
              <meshBasicMaterial color="#1d3557" />
            </mesh>
            <mesh position={[0.12, 0.06, 0.04]}>
              <circleGeometry args={[0.14, 18]} />
              <meshBasicMaterial color="#fef08a" />
            </mesh>
          </group>

          {/* Bedside table + Nightlight */}
          <group
            position={[0.85, 0, -1.85]}
            onClick={(e) => {
              e.stopPropagation();
              onStationTap('bedroom');
            }}
          >
            <RoundedBox args={[0.74, 0.68, 0.68]} radius={0.07} position={[0, 0.34, 0]} castShadow>
              <meshStandardMaterial color="#f3d5b5" roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.74, 0]}>
              <cylinderGeometry args={[0.14, 0.18, 0.14, 16]} />
              <meshStandardMaterial color="#6c63ff" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.98, 0]}>
              <sphereGeometry args={[0.21, 18, 18]} />
              <meshStandardMaterial
                color="#fff3b0"
                emissive="#ffbe0b"
                emissiveIntensity={isSleeping ? 1.6 : 0.3}
                roughness={0.18}
              />
            </mesh>
            {isSleeping && <pointLight position={[0, 1.05, 0.25]} intensity={2.8} distance={7} color="#ffe5a3" />}
          </group>
        </group>
      )}

      {/* BATHROOM: Aqua wainscoting, vanity with glossy mirror & rubber duck, potty, interactive bubbles */}
      {roomId === 'bathroom' && (
        <group>
          {/* Glossy aqua half-wall tile trim */}
          <mesh position={[0, 0.68, -ROOM_SIZE / 2 + 0.02]}>
            <boxGeometry args={[ROOM_SIZE, 1.15, 0.04]} />
            <meshStandardMaterial color="#caf0f8" roughness={0.25} />
          </mesh>

          {/* Privacy screen */}
          <group position={[-1.4, 0, -1.35]}>
            <RoundedBox args={[1.3, 1.65, 0.1]} radius={0.05} position={[0, 0.825, 0]} castShadow>
              <meshStandardMaterial color="#90e0ef" roughness={0.42} />
            </RoundedBox>
          </group>

          {/* Potty / litter station */}
          <group
            position={[-1.2, 0, -0.75]}
            onClick={(e) => {
              e.stopPropagation();
              onStationTap('bathroom');
            }}
          >
            <RoundedBox args={[0.88, 0.26, 0.74]} radius={0.09} position={[0, 0.13, 0]} castShadow receiveShadow>
              <meshStandardMaterial color="#ffffff" roughness={0.25} />
            </RoundedBox>
            <mesh position={[0, 0.24, 0]}>
              <boxGeometry args={[0.66, 0.06, 0.54]} />
              <meshStandardMaterial color={toiletNeedsCleaning ? '#d4a373' : '#72efdd'} roughness={0.45} />
            </mesh>
          </group>

          {/* Vanity + Round Mirror + Rubber Ducky */}
          <group
            position={[1.3, 0, -1.9]}
            onClick={(e) => {
              e.stopPropagation();
              onStationTap('bathroom');
            }}
          >
            <RoundedBox args={[1.15, 0.9, 0.74]} radius={0.09} position={[0, 0.45, 0]} castShadow>
              <meshStandardMaterial color="#a8dadc" roughness={0.32} />
            </RoundedBox>
            <mesh position={[0, 0.93, 0]} castShadow>
              <boxGeometry args={[1.22, 0.07, 0.8]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
            {/* Faucet */}
            <mesh position={[0, 1.06, -0.22]} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 0.24, 12]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.18} />
            </mesh>
            {/* Mini rubber ducky on counter */}
            <group position={[0.38, 1.05, 0.12]}>
              <mesh>
                <sphereGeometry args={[0.09, 12, 12]} />
                <meshStandardMaterial color="#ffd166" roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.1, 0.03]}>
                <sphereGeometry args={[0.065, 12, 12]} />
                <meshStandardMaterial color="#ffd166" roughness={0.25} />
              </mesh>
            </group>
            {/* Round mirror on wall */}
            <group position={[0, 1.85, -0.82]}>
              <mesh>
                <cylinderGeometry args={[0.52, 0.52, 0.06, 28]} />
                <meshStandardMaterial color="#ffffff" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.45, 0.45, 0.02, 28]} />
                <meshStandardMaterial color="#e0f2fe" metalness={0.55} roughness={0.08} />
              </mesh>
            </group>
          </group>

          {/* Interactive 3D soap bubbles you can tap to pop! */}
          <InteractiveSoapBubbles active={true} />
        </group>
      )}
    </group>
  );
}

interface TreatDrop {
  id: number;
  x: number;
  y: number;
  color: string;
}

function MiniGame3DLayer({
  petX,
  onMovePetX,
  onCatch,
}: {
  petX: number;
  onMovePetX: (x: number) => void;
  onCatch: () => void;
}) {
  const [cx, , cz] = ROOM_CENTERS.living;
  const [drops, setDrops] = useState<TreatDrop[]>([
    { id: 1, x: -0.9, y: 3.4, color: '#ff4d6d' },
    { id: 2, x: 0.7, y: 4.5, color: '#ffd166' },
    { id: 3, x: 0.1, y: 5.5, color: '#2ec4b6' },
  ]);
  const nextId = useRef(4);
  const petXRef = useRef(petX);
  petXRef.current = petX;

  useFrame((_, delta) => {
    setDrops((prev) => {
      const updated: TreatDrop[] = [];
      let caughtCount = 0;
      for (const d of prev) {
        const ny = d.y - delta * 2.15;
        if (ny <= 0.85 && Math.abs(d.x - petXRef.current) < 0.75) {
          caughtCount += 1;
          updated.push({
            id: nextId.current++,
            x: (Math.random() - 0.5) * 3.6,
            y: 3.6 + Math.random() * 1.1,
            color: ['#ff4d6d', '#ffd166', '#2ec4b6', '#3a86ff'][Math.floor(Math.random() * 4)],
          });
        } else if (ny < 0.15) {
          updated.push({
            id: nextId.current++,
            x: (Math.random() - 0.5) * 3.6,
            y: 3.5 + Math.random() * 1.1,
            color: ['#ff4d6d', '#ffd166', '#2ec4b6', '#3a86ff'][Math.floor(Math.random() * 4)],
          });
        } else {
          updated.push({ ...d, y: ny });
        }
      }
      if (caughtCount > 0) {
        for (let i = 0; i < caughtCount; i++) {
          window.setTimeout(onCatch, 0);
        }
      }
      return updated;
    });
  });

  return (
    <group position={[cx, 0, cz]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.04, 0.2]}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') {
            onMovePetX(Math.max(-2.0, Math.min(2.0, e.point.x - cx)));
          }
        }}
        onPointerDown={(e) => {
          onMovePetX(Math.max(-2.0, Math.min(2.0, e.point.x - cx)));
        }}
      >
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {drops.map((d) => (
        <mesh key={d.id} position={[d.x, d.y, 0.35]} rotation={[0.4, d.y * 2, 0]} castShadow>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color={d.color}
            emissive={d.color}
            emissiveIntensity={0.45}
            roughness={0.2}
            metalness={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

function CameraRig({
  activeRoom,
  controlsRef,
  disabled,
}: {
  activeRoom: RoomId;
  controlsRef: React.RefObject<OrbitControlsImpl>;
  disabled: boolean;
}) {
  const { camera } = useThree();
  const initialized = useRef(false);
  const isTransitioning = useRef(false);
  const lastRoom = useRef<RoomId>(activeRoom);

  const desiredTarget = useMemo(() => {
    const [cx, , cz] = ROOM_CENTERS[activeRoom];
    return new THREE.Vector3(cx, 0.85, cz - 0.35);
  }, [activeRoom]);

  const desiredCamPos = useMemo(() => {
    const [cx, , cz] = ROOM_CENTERS[activeRoom];
    return new THREE.Vector3(cx + 0.85, 5.2, cz + 10.2);
  }, [activeRoom]);

  useEffect(() => {
    if (lastRoom.current !== activeRoom) {
      lastRoom.current = activeRoom;
      isTransitioning.current = true;
    }
  }, [activeRoom]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (!initialized.current) {
      camera.position.copy(desiredCamPos);
      controls.target.copy(desiredTarget);
      controls.update();
      initialized.current = true;
      return;
    }

    if (isTransitioning.current) {
      const t = Math.min(1, delta * 5.5);
      camera.position.lerp(desiredCamPos, t);
      controls.target.lerp(desiredTarget, t);
      controls.update();
      if (camera.position.distanceTo(desiredCamPos) < 0.06) {
        isTransitioning.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={!disabled}
      enablePan={false}
      enableZoom={true}
      minDistance={6.8}
      maxDistance={14.5}
      minPolarAngle={0.45}
      maxPolarAngle={Math.PI / 2.35}
      minAzimuthAngle={-0.5}
      maxAzimuthAngle={0.5}
    />
  );
}

export function ApartmentScene({
  state,
  isDecorating,
  selectedFurnitureId,
  onSelectFurniture,
  onMoveFurniture,
  onPetTap,
  onStationTap,
  eatingFoodId,
  playingToyId,
  ballThrowKey,
  miniGameActive,
  miniGamePetX,
  onMiniGameMovePetX,
  onMiniGameCatch,
}: ApartmentSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [ballChasePos, setBallChasePos] = useState<[number, number] | null>(null);

  useEffect(() => {
    const onUp = () => setDraggingId(null);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const [cx, , cz] = ROOM_CENTERS[state.activeRoom];
  const petTarget: [number, number, number] = useMemo(() => {
    if (miniGameActive && state.activeRoom === 'living') {
      return [cx + miniGamePetX, 0, cz + 0.35];
    }
    if (ballChasePos && state.activeRoom === 'living') {
      return [ballChasePos[0], 0, ballChasePos[1]];
    }
    if (state.activeRoom === 'bedroom' && state.isSleeping) {
      return [cx - 0.95, 0.44, cz - 1.1];
    }
    if (state.activeRoom === 'bathroom' && state.toiletNeedsCleaning) {
      return [cx - 1.2, 0, cz - 0.75];
    }
    if (state.activeRoom === 'kitchen') {
      return [cx - 0.15, 0, cz + 0.25];
    }
    return [cx, 0, cz + 0.45];
  }, [
    state.activeRoom,
    state.isSleeping,
    state.toiletNeedsCleaning,
    miniGameActive,
    miniGamePetX,
    ballChasePos,
    cx,
    cz,
  ]);

  const moodState = getPetMoodState(state.pet.needs);
  const isBedroomNight = state.activeRoom === 'bedroom' && state.isSleeping;

  const draggedMeta = draggingId
    ? FURNITURE_CATALOG.find((f) => f.id === draggingId) ?? null
    : null;
  const draggedPlaced = draggingId
    ? state.placedFurniture.find((f) => f.furnitureId === draggingId) ?? null
    : null;

  const handleDragMove = (e: ThreeEvent<PointerEvent>, planeType: 'floor' | 'wall') => {
    if (!isDecorating || !draggingId || !draggedMeta || !draggedPlaced) return;
    if (draggedMeta.placementType !== planeType) return;
    e.stopPropagation();
    const clamped = clampFurniturePosition(
      state.activeRoom,
      planeType,
      e.point.x,
      e.point.y,
      e.point.z,
    );
    onMoveFurniture(state.activeRoom, draggingId, clamped, draggedPlaced.rotationY);
  };

  const ballColor =
    playingToyId === 'yarn'
      ? '#ff85a1'
      : playingToyId === 'duck'
        ? '#ffd166'
        : playingToyId === 'wand'
          ? '#9b5de5'
          : '#ff595e';

  return (
    <div className="canvas-wrapper">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        camera={{ fov: 48, near: 0.1, far: 65 }}
        onPointerMissed={() => {
          if (isDecorating) onSelectFurniture(null);
        }}
      >
        <color attach="background" args={[isBedroomNight ? '#16213e' : '#cfefff']} />

        {/* Studio Pixar-style three-point & hemisphere lighting */}
        <hemisphereLight
          args={[isBedroomNight ? '#334155' : '#f0f9ff', isBedroomNight ? '#1e1b4b' : '#ffe4c4', isBedroomNight ? 0.35 : 0.95]}
        />
        <directionalLight
          position={[5, 13, 10]}
          intensity={isBedroomNight ? 0.25 : 1.35}
          color={isBedroomNight ? '#94a3b8' : '#fff8eb'}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0005}
          shadow-camera-near={1}
          shadow-camera-far={36}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />
        <directionalLight
          position={[-8, 6, -6]}
          intensity={isBedroomNight ? 0.15 : 0.45}
          color="#bae6fd"
        />

        <CameraRig
          activeRoom={state.activeRoom}
          controlsRef={controlsRef}
          disabled={Boolean(draggingId) || miniGameActive}
        />

        {(['living', 'kitchen', 'bedroom', 'bathroom'] as RoomId[]).map((rId) => (
          <RoomBox
            key={rId}
            roomId={rId}
            wallpaperId={state.roomStyles[rId].wallpaperId}
            floorId={state.roomStyles[rId].floorId}
            isSleeping={rId === 'bedroom' && state.isSleeping}
            toiletNeedsCleaning={rId === 'bathroom' && state.toiletNeedsCleaning}
            eatingFoodId={rId === 'kitchen' ? eatingFoodId : null}
            onStationTap={onStationTap}
          />
        ))}

        {/* Soft ambient grounding shadows across the apartment floor */}
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={isBedroomNight ? 0.22 : 0.34}
          scale={28}
          blur={2.2}
          far={4}
        />

        {/* Placed 3D Furniture across all rooms */}
        {state.placedFurniture.map((item) => (
          <Furniture3D
            key={item.furnitureId}
            furnitureId={item.furnitureId}
            position={[item.x, item.y, item.z]}
            rotationY={item.rotationY}
            selected={selectedFurnitureId === item.furnitureId}
            isDecorating={isDecorating}
            isDarkRoom={isBedroomNight && item.roomId === 'bedroom'}
            onPointerDownItem={(_, id) => {
              onSelectFurniture(id);
              setDraggingId(id);
            }}
          />
        ))}

        {/* Invisible drag planes in active room while dragging 3D furniture */}
        {isDecorating && draggingId && draggedMeta && (
          <>
            {draggedMeta.placementType === 'floor' && (
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[cx, 0.03, cz]}
                onPointerMove={(e) => handleDragMove(e, 'floor')}
                onPointerUp={() => setDraggingId(null)}
              >
                <planeGeometry args={[ROOM_SIZE * 2, ROOM_SIZE * 2]} />
                <meshBasicMaterial transparent opacity={0} />
              </mesh>
            )}
            {draggedMeta.placementType === 'wall' && (
              <mesh
                position={[cx, 1.6, cz - 2.74]}
                onPointerMove={(e) => handleDragMove(e, 'wall')}
                onPointerUp={() => setDraggingId(null)}
              >
                <planeGeometry args={[ROOM_SIZE * 2, 4]} />
                <meshBasicMaterial transparent opacity={0} />
              </mesh>
            )}
          </>
        )}

        {/* Interactive 3D Physics Ball in Living Room */}
        {state.activeRoom === 'living' && !miniGameActive && (
          <PhysicsBall3D
            throwKey={ballThrowKey}
            color={ballColor}
            onBallPosition={setBallChasePos}
            onFinished={() => setBallChasePos(null)}
          />
        )}

        {/* 3D Pet */}
        <Pet3D
          species={state.pet.species}
          colorId={state.pet.colorId}
          moodState={moodState}
          equippedAccessories={state.pet.equippedAccessories}
          targetPosition={petTarget}
          isSleeping={state.isSleeping}
          isEating={Boolean(eatingFoodId)}
          isPlaying={Boolean(playingToyId) || Boolean(ballChasePos) || miniGameActive}
          showThoughtBubble={!isDecorating && !miniGameActive}
          onPetTap={isDecorating ? undefined : onPetTap}
        />

        {/* 3D Mini-game falling stars */}
        {miniGameActive && state.activeRoom === 'living' && (
          <MiniGame3DLayer
            petX={miniGamePetX}
            onMovePetX={onMiniGameMovePetX}
            onCatch={onMiniGameCatch}
          />
        )}
      </Canvas>
    </div>
  );
}
