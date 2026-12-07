import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface PlacedFurnitureMeshProps {
  furnitureId: string;
  position: [number, number, number];
  rotationY: number;
  selected: boolean;
  isDecorating: boolean;
  isDarkRoom: boolean;
  onPointerDownItem: (e: ThreeEvent<PointerEvent>, furnitureId: string) => void;
}

function AquariumFish() {
  const fishRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!fishRef.current) return;
    const t = state.clock.elapsedTime * 1.6;
    fishRef.current.position.x = Math.sin(t) * 0.16;
    fishRef.current.position.y = 0.8 + Math.sin(t * 2) * 0.04;
    fishRef.current.rotation.y = Math.cos(t) >= 0 ? 0 : Math.PI;
  });

  return (
    <group ref={fishRef} position={[0, 0.8, 0]}>
      <mesh scale={[1.4, 0.9, 0.7]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial color="#ff7b00" roughness={0.25} />
      </mesh>
      <mesh position={[-0.09, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.05, 0.08, 8]} />
        <meshStandardMaterial color="#ffd166" roughness={0.3} />
      </mesh>
    </group>
  );
}

export function Furniture3D({
  furnitureId,
  position,
  rotationY,
  selected,
  isDecorating,
  isDarkRoom,
  onPointerDownItem,
}: PlacedFurnitureMeshProps) {
  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerDown={(e) => {
        if (!isDecorating) return;
        e.stopPropagation();
        onPointerDownItem(e, furnitureId);
      }}
    >
      {selected && isDecorating && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
          <ringGeometry args={[0.48, 0.58, 28]} />
          <meshBasicMaterial color="#ff9f1c" />
        </mesh>
      )}

      {furnitureId === 'plant_pot' && (
        <group>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.17, 0.44, 16]} />
            <meshStandardMaterial color="#e07a5f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.46, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.24, 0.08, 16]} />
            <meshStandardMaterial color="#d06a4f" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <sphereGeometry args={[0.24, 14, 14]} />
            <meshStandardMaterial color="#52b788" roughness={0.5} />
          </mesh>
          <mesh position={[-0.18, 0.78, 0.08]} castShadow>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial color="#74c69d" roughness={0.5} />
          </mesh>
          <mesh position={[0.18, 0.76, -0.06]} castShadow>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial color="#40916c" roughness={0.5} />
          </mesh>
        </group>
      )}

      {furnitureId === 'painting_paws' && (
        <group>
          <mesh castShadow>
            <boxGeometry args={[0.92, 0.72, 0.08]} />
            <meshStandardMaterial color="#d4a373" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.76, 0.56, 0.04]} />
            <meshStandardMaterial color="#fff8eb" roughness={0.7} />
          </mesh>
          {/* Cute 3D paw print */}
          <mesh position={[0, -0.06, 0.055]} scale={[1.2, 1, 0.4]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#ff9f1c" roughness={0.4} />
          </mesh>
          {[-0.12, 0, 0.12].map((ox, i) => (
            <mesh key={i} position={[ox, 0.1 + (i === 1 ? 0.04 : 0), 0.055]} scale={[1, 1, 0.4]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#ff9f1c" roughness={0.4} />
            </mesh>
          ))}
        </group>
      )}

      {furnitureId === 'plush_bear' && (
        <group>
          <mesh position={[0, 0.24, 0]} castShadow>
            <sphereGeometry args={[0.24, 16, 16]} />
            <meshStandardMaterial color="#c68b59" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.54, 0.02]} castShadow>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#c68b59" roughness={0.75} />
          </mesh>
          <mesh position={[-0.15, 0.71, 0]} castShadow>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshStandardMaterial color="#c68b59" roughness={0.75} />
          </mesh>
          <mesh position={[0.15, 0.71, 0]} castShadow>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshStandardMaterial color="#c68b59" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.5, 0.17]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#f5e1c8" roughness={0.7} />
          </mesh>
          <mesh position={[-0.07, 0.58, 0.17]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#2b2d42" />
          </mesh>
          <mesh position={[0.07, 0.58, 0.17]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#2b2d42" />
          </mesh>
        </group>
      )}

      {furnitureId === 'pouf' && (
        <group>
          <mesh position={[0, 0.22, 0]} scale={[1.15, 0.72, 1.15]} castShadow receiveShadow>
            <sphereGeometry args={[0.38, 20, 16]} />
            <meshStandardMaterial color="#ff85a1" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color="#ffd166" roughness={0.4} />
          </mesh>
        </group>
      )}

      {furnitureId === 'star_lamp' && (
        <group>
          <mesh position={[0, 0.04, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.25, 0.08, 16]} />
            <meshStandardMaterial color="#ffd166" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 1.2, 12]} />
            <meshStandardMaterial color="#f8edeb" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.3, 0]} castShadow>
            <octahedronGeometry args={[0.28, 1]} />
            <meshStandardMaterial
              color="#ffd166"
              emissive="#ffbe0b"
              emissiveIntensity={isDarkRoom ? 1.2 : 0.35}
              roughness={0.25}
            />
          </mesh>
          {isDarkRoom && <pointLight position={[0, 1.3, 0]} intensity={1.8} distance={4.5} color="#ffd89b" />}
        </group>
      )}

      {furnitureId === 'bookshelf' && (
        <group>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 1.1, 0.36]} />
            <meshStandardMaterial color="#a47148" roughness={0.6} />
          </mesh>
          {/* Books */}
          {[-0.28, -0.14, 0, 0.14, 0.28].map((bx, i) => (
            <mesh key={i} position={[bx, 0.78, 0.04]} castShadow>
              <boxGeometry args={[0.1, 0.28, 0.24]} />
              <meshStandardMaterial
                color={['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'][i]}
                roughness={0.45}
              />
            </mesh>
          ))}
          {[-0.22, -0.06, 0.1, 0.25].map((bx, i) => (
            <mesh key={i} position={[bx, 0.36, 0.04]} castShadow>
              <boxGeometry args={[0.12, 0.26, 0.24]} />
              <meshStandardMaterial
                color={['#4cc9f0', '#f72585', '#ff9f1c', '#2ec4b6'][i]}
                roughness={0.45}
              />
            </mesh>
          ))}
        </group>
      )}

      {furnitureId === 'aquarium' && (
        <group>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 0.56, 0.45]} />
            <meshStandardMaterial color="#f8edeb" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow>
            <boxGeometry args={[0.78, 0.48, 0.38]} />
            <meshStandardMaterial color="#90e0ef" transparent opacity={0.55} roughness={0.1} />
          </mesh>
          <AquariumFish />
        </group>
      )}

      {furnitureId === 'playhouse' && (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.7, 0.82]} />
            <meshStandardMaterial color="#cdb4db" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.68, 0.55, 4]} />
            <meshStandardMaterial color="#9b5de5" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.22, 0.42]}>
            <cylinderGeometry args={[0.18, 0.18, 0.04, 16]} />
            <meshStandardMaterial color="#3c096c" />
          </mesh>
        </group>
      )}
    </group>
  );
}
