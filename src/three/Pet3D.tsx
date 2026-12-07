import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ACCESSORIES_CATALOG, PETS_CATALOG } from '../data/catalog';
import type { PetMoodState, PetSpecies } from '../types/game';
import { computePetPose, getAccessoryAttachment } from './petAnimations';

interface Pet3DProps {
  species: PetSpecies;
  colorId: string;
  moodState: PetMoodState;
  equippedAccessories: string[];
  targetPosition: [number, number, number];
  isSleeping?: boolean;
  isEating?: boolean;
  isPlaying?: boolean;
  showThoughtBubble?: boolean;
  burstKey?: number;
  onPetTap?: () => void;
  rotationY?: number;
  scale?: number;
}

const THOUGHT_LABELS: Record<PetMoodState, { bg: string; icon: string }> = {
  happy: { bg: '#ffffff', icon: '' },
  hungry: { bg: '#ffe5ec', icon: '🍎' },
  sleepy: { bg: '#ede9fe', icon: '💤' },
  bored: { bg: '#fef3c7', icon: '⚽' },
  needsToilet: { bg: '#ccfbf1', icon: '✨' },
};

function FloatingBurstParticles({ active, color }: { active: boolean; color: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const items = useMemo(
    () => [
      { angle: 0, radius: 0.48, speed: 1.4, phase: 0 },
      { angle: 1.3, radius: 0.56, speed: 1.7, phase: 0.4 },
      { angle: 2.5, radius: 0.44, speed: 1.3, phase: 0.9 },
      { angle: 3.8, radius: 0.54, speed: 1.6, phase: 1.4 },
      { angle: 5.1, radius: 0.5, speed: 1.5, phase: 1.9 },
    ],
    [],
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      const cfg = items[i];
      const cycle = (t * cfg.speed + cfg.phase) % 1.4;
      child.position.set(
        Math.cos(cfg.angle + t * 0.9) * cfg.radius,
        0.95 + cycle * 0.85,
        Math.sin(cfg.angle + t * 0.9) * cfg.radius,
      );
      const s = active ? Math.sin((cycle / 1.4) * Math.PI) * 0.9 : 0;
      child.scale.setScalar(Math.max(0.001, s));
      child.rotation.y = t * 2.5;
    });
  });

  return (
    <group ref={groupRef} visible={active}>
      {items.map((_, idx) => (
        <mesh key={idx}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? color : '#ffd166'}
            emissive={idx % 2 === 0 ? color : '#ffbe0b'}
            emissiveIntensity={0.6}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function AccessoryMesh({ accessoryId, species }: { accessoryId: string; species: PetSpecies }) {
  const item = ACCESSORIES_CATALOG.find((a) => a.id === accessoryId);
  if (!item) return null;
  const attach = getAccessoryAttachment(species, item.slot);

  return (
    <group position={attach.position} scale={attach.scale}>
      {accessoryId === 'bow' && (
        <group position={[0.15, 0.03, 0.05]} rotation={[0, 0, -0.25]}>
          <mesh position={[-0.085, 0, 0]} rotation={[0, 0, 0.35]} castShadow>
            <coneGeometry args={[0.075, 0.14, 14]} />
            <meshStandardMaterial color={item.color} roughness={0.3} />
          </mesh>
          <mesh position={[0.085, 0, 0]} rotation={[0, 0, -0.35]} castShadow>
            <coneGeometry args={[0.075, 0.14, 14]} />
            <meshStandardMaterial color={item.color} roughness={0.3} />
          </mesh>
          <mesh castShadow>
            <sphereGeometry args={[0.05, 14, 14]} />
            <meshStandardMaterial color="#ff758f" roughness={0.25} />
          </mesh>
        </group>
      )}
      {accessoryId === 'cap' && (
        <group position={[0, -0.01, 0.02]}>
          <mesh castShadow>
            <sphereGeometry args={[0.25, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={item.color} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.01, 0.21]} rotation={[0.15, 0, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.19, 0.035, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#ffd166" roughness={0.25} />
          </mesh>
        </group>
      )}
      {accessoryId === 'crown' && (
        <group position={[0, 0.04, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.165, 0.135, 0.12, 18]} />
            <meshStandardMaterial color="#ffd166" metalness={0.45} roughness={0.2} />
          </mesh>
          {[0, 1, 2, 3, 4].map((idx) => {
            const ang = (idx / 5) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 0.135, 0.095, Math.sin(ang) * 0.135]}
                castShadow
              >
                <coneGeometry args={[0.048, 0.11, 8]} />
                <meshStandardMaterial color="#ffbe0b" metalness={0.45} roughness={0.2} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.02, 0.15]}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshStandardMaterial color="#ff4d6d" emissive="#ff4d6d" emissiveIntensity={0.3} roughness={0.12} />
          </mesh>
        </group>
      )}
      {accessoryId === 'glasses' && (
        <group>
          <mesh position={[-0.115, 0, 0]}>
            <torusGeometry args={[0.082, 0.02, 12, 22]} />
            <meshStandardMaterial color="#1f2937" roughness={0.2} metalness={0.2} />
          </mesh>
          <mesh position={[0.115, 0, 0]}>
            <torusGeometry args={[0.082, 0.02, 12, 22]} />
            <meshStandardMaterial color="#1f2937" roughness={0.2} metalness={0.2} />
          </mesh>
          <mesh position={[-0.115, 0, 0.006]}>
            <circleGeometry args={[0.074, 18]} />
            <meshStandardMaterial color="#0f172a" roughness={0.08} metalness={0.5} transparent opacity={0.84} />
          </mesh>
          <mesh position={[0.115, 0, 0.006]}>
            <circleGeometry args={[0.074, 18]} />
            <meshStandardMaterial color="#0f172a" roughness={0.08} metalness={0.5} transparent opacity={0.84} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[0.085, 0.022, 0.02]} />
            <meshStandardMaterial color="#1f2937" roughness={0.2} />
          </mesh>
        </group>
      )}
      {accessoryId === 'scarf' && (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.27, 0.068, 14, 26]} />
            <meshStandardMaterial color={item.color} roughness={0.55} />
          </mesh>
          <mesh position={[0.16, -0.14, 0.22]} rotation={[0.15, 0, -0.2]} castShadow>
            <boxGeometry args={[0.12, 0.28, 0.06]} />
            <meshStandardMaterial color="#ff7b00" roughness={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function Pet3D({
  species,
  colorId,
  moodState,
  equippedAccessories,
  targetPosition,
  isSleeping = false,
  isEating = false,
  isPlaying = false,
  showThoughtBubble = false,
  onPetTap,
  rotationY = 0,
  scale = 1,
}: Pet3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const leftEyelidRef = useRef<THREE.Mesh>(null);
  const rightEyelidRef = useRef<THREE.Mesh>(null);

  const palette = useMemo(() => {
    const meta = PETS_CATALOG[species];
    return meta.colors.find((c) => c.id === colorId) ?? meta.colors[0];
  }, [species, colorId]);

  const targetVec = useMemo(
    () => new THREE.Vector3(targetPosition[0], targetPosition[1], targetPosition[2]),
    [targetPosition],
  );

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const lerpSpeed = Math.min(1, delta * 6.2);
    const dx = targetVec.x - root.position.x;
    const dz = targetVec.z - root.position.z;
    const distSq = dx * dx + dz * dz;
    root.position.lerp(targetVec, lerpSpeed);

    // Smoothly turn toward movement direction when running, else face camera cleanly
    const desiredRotY = distSq > 0.05 ? Math.atan2(dx, dz) : rotationY;
    let diff = desiredRotY - root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    root.rotation.y += diff * Math.min(1, delta * 8);

    const t = state.clock.elapsedTime;
    const pose = computePetPose(t, moodState, { isSleeping, isEating, isPlaying });

    const travelBounce = distSq > 0.03 ? Math.abs(Math.sin(t * 15)) * 0.16 : 0;
    const squashXZ = 1 / Math.sqrt(Math.max(0.85, pose.bodyScaleY));

    if (bodyRef.current) {
      bodyRef.current.position.y = pose.bobY + pose.hopY + travelBounce;
      bodyRef.current.scale.set(squashXZ, pose.bodyScaleY, squashXZ);
    }
    if (headRef.current) {
      headRef.current.rotation.x = pose.headPitch;
      headRef.current.rotation.z = pose.headRoll;
    }
    if (tailRef.current) {
      tailRef.current.rotation.y = pose.tailWag;
      tailRef.current.rotation.z = pose.tailWag * 0.45;
    }
    if (leftWingRef.current && rightWingRef.current) {
      leftWingRef.current.rotation.z = 0.22 + pose.wingFlap;
      rightWingRef.current.rotation.z = -0.22 - pose.wingFlap;
    }
    if (leftEyelidRef.current && rightEyelidRef.current) {
      const s = Math.max(0.01, pose.eyelidScale);
      leftEyelidRef.current.scale.y = s;
      rightEyelidRef.current.scale.y = s;
      leftEyelidRef.current.visible = pose.eyelidScale > 0.04;
      rightEyelidRef.current.visible = pose.eyelidScale > 0.04;
    }
  });

  const thought = THOUGHT_LABELS[moodState];
  const isParrot = species === 'parrot';
  const irisColor =
    species === 'cat'
      ? '#2ec4b6'
      : species === 'dog'
        ? '#8d5b4c'
        : species === 'rabbit'
          ? '#3a86ff'
          : '#3d2c2e';

  const browTilt =
    moodState === 'happy' || isPlaying
      ? 0.12
      : moodState === 'hungry' || moodState === 'bored'
        ? -0.25
        : -0.1;

  return (
    <group
      ref={rootRef}
      position={targetPosition}
      rotation={[0, rotationY, 0]}
      scale={scale}
      onClick={(e) => {
        if (onPetTap) {
          e.stopPropagation();
          onPetTap();
        }
      }}
    >
      <FloatingBurstParticles active={isPlaying || isEating} color="#ff5d8f" />

      <group ref={bodyRef}>
        {/* Sculpted Torso */}
        <mesh
          position={[0, isParrot ? 0.56 : 0.45, 0]}
          scale={
            species === 'hamster'
              ? [1.14, 0.96, 1.08]
              : isParrot
                ? [0.84, 1.16, 0.86]
                : [0.94, 1.02, 1.06]
          }
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[0.37, 28, 24]} />
          <meshStandardMaterial color={palette.primary} roughness={0.45} />
        </mesh>

        {/* Soft Belly & Chest Tuft */}
        <mesh
          position={[0, isParrot ? 0.52 : 0.44, 0.24]}
          scale={isParrot ? [0.65, 0.86, 0.45] : [0.7, 0.75, 0.48]}
        >
          <sphereGeometry args={[0.31, 20, 18]} />
          <meshStandardMaterial color={palette.secondary} roughness={0.5} />
        </mesh>

        {/* Cute Collar & Golden Bell (non-parrot, hidden if scarf equipped) */}
        {!isParrot && !equippedAccessories.includes('scarf') && (
          <group position={[0, 0.72, 0.05]}>
            <mesh rotation={[Math.PI / 2 + 0.1, 0, 0]} castShadow>
              <torusGeometry args={[0.23, 0.032, 12, 24]} />
              <meshStandardMaterial color="#ff5d8f" roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.05, 0.24]} castShadow>
              <sphereGeometry args={[0.052, 14, 14]} />
              <meshStandardMaterial color="#ffd166" metalness={0.55} roughness={0.2} />
            </mesh>
          </group>
        )}

        {/* Feet / Paws */}
        {isParrot ? (
          <>
            <mesh position={[-0.12, 0.1, 0.08]} castShadow>
              <capsuleGeometry args={[0.045, 0.12, 8, 12]} />
              <meshStandardMaterial color="#ff9f1c" roughness={0.4} />
            </mesh>
            <mesh position={[0.12, 0.1, 0.08]} castShadow>
              <capsuleGeometry args={[0.045, 0.12, 8, 12]} />
              <meshStandardMaterial color="#ff9f1c" roughness={0.4} />
            </mesh>
          </>
        ) : (
          <>
            {/* Front paws with cute toe highlights */}
            {[-0.17, 0.17].map((px, i) => (
              <group key={i} position={[px, 0.12, 0.24]}>
                <mesh scale={[1, 0.78, 1.28]} castShadow>
                  <sphereGeometry args={[0.105, 16, 14]} />
                  <meshStandardMaterial color={palette.secondary} roughness={0.48} />
                </mesh>
                <mesh position={[0, -0.02, 0.1]} scale={[0.7, 0.5, 0.4]}>
                  <sphereGeometry args={[0.06, 10, 10]} />
                  <meshStandardMaterial color="#ff9ebb" roughness={0.5} />
                </mesh>
              </group>
            ))}
            {/* Hind haunches */}
            <mesh position={[-0.23, 0.12, -0.14]} scale={[1, 0.78, 1.3]} castShadow>
              <sphereGeometry args={[0.125, 16, 14]} />
              <meshStandardMaterial color={palette.primary} roughness={0.48} />
            </mesh>
            <mesh position={[0.23, 0.12, -0.14]} scale={[1, 0.78, 1.3]} castShadow>
              <sphereGeometry args={[0.125, 16, 14]} />
              <meshStandardMaterial color={palette.primary} roughness={0.48} />
            </mesh>
          </>
        )}

        {/* Parrot wings */}
        {isParrot && (
          <>
            <group ref={leftWingRef} position={[-0.31, 0.62, 0]}>
              <mesh position={[-0.04, -0.12, 0]} scale={[0.45, 1.18, 0.76]} castShadow>
                <sphereGeometry args={[0.22, 16, 16]} />
                <meshStandardMaterial color={palette.accent} roughness={0.4} />
              </mesh>
            </group>
            <group ref={rightWingRef} position={[0.31, 0.62, 0]}>
              <mesh position={[0.04, -0.12, 0]} scale={[0.45, 1.18, 0.76]} castShadow>
                <sphereGeometry args={[0.22, 16, 16]} />
                <meshStandardMaterial color={palette.accent} roughness={0.4} />
              </mesh>
            </group>
          </>
        )}

        {/* Tail */}
        <group ref={tailRef} position={[0, isParrot ? 0.35 : 0.3, -0.34]}>
          {species === 'cat' && (
            <group>
              <mesh position={[0, 0.22, -0.17]} rotation={[-0.55, 0, 0]} castShadow>
                <capsuleGeometry args={[0.062, 0.42, 10, 14]} />
                <meshStandardMaterial color={palette.primary} roughness={0.48} />
              </mesh>
              <mesh position={[0, 0.42, -0.29]}>
                <sphereGeometry args={[0.068, 12, 12]} />
                <meshStandardMaterial color={palette.secondary} roughness={0.48} />
              </mesh>
            </group>
          )}
          {species === 'dog' && (
            <mesh position={[0, 0.17, -0.12]} rotation={[-0.8, 0, 0]} castShadow>
              <capsuleGeometry args={[0.068, 0.28, 10, 14]} />
              <meshStandardMaterial color={palette.primary} roughness={0.48} />
            </mesh>
          )}
          {species === 'rabbit' && (
            <mesh position={[0, 0.08, -0.06]} castShadow>
              <sphereGeometry args={[0.145, 16, 16]} />
              <meshStandardMaterial color="#ffffff" roughness={0.65} />
            </mesh>
          )}
          {species === 'hamster' && (
            <mesh position={[0, 0.05, -0.04]} castShadow>
              <sphereGeometry args={[0.08, 14, 14]} />
              <meshStandardMaterial color={palette.secondary} roughness={0.55} />
            </mesh>
          )}
          {species === 'parrot' && (
            <mesh position={[0, -0.06, -0.14]} rotation={[0.6, 0, 0]} castShadow>
              <coneGeometry args={[0.1, 0.44, 12]} />
              <meshStandardMaterial color={palette.accent} roughness={0.4} />
            </mesh>
          )}
        </group>

        {/* Expressive Head Group */}
        <group ref={headRef} position={[0, isParrot ? 1.07 : 0.96, 0.08]}>
          {/* Head sphere */}
          <mesh
            scale={
              species === 'hamster'
                ? [1.14, 0.96, 1.06]
                : isParrot
                  ? [0.86, 0.92, 0.86]
                  : [1.05, 0.96, 0.99]
            }
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[0.355, 28, 24]} />
            <meshStandardMaterial color={palette.primary} roughness={0.45} />
          </mesh>

          {/* Fluffy head tuft */}
          {!isParrot && (
            <mesh position={[0, 0.34, 0.08]} rotation={[0.2, 0, 0.15]} scale={[0.9, 0.7, 0.7]}>
              <coneGeometry args={[0.08, 0.14, 10]} />
              <meshStandardMaterial color={palette.primary} roughness={0.45} />
            </mesh>
          )}

          {/* Rosy cheeks */}
          <mesh position={[-0.22, -0.05, 0.26]} scale={[1.15, 0.75, 0.45]}>
            <sphereGeometry args={[0.078, 14, 14]} />
            <meshStandardMaterial
              color={species === 'hamster' ? palette.secondary : '#ff8fab'}
              roughness={0.55}
            />
          </mesh>
          <mesh position={[0.22, -0.05, 0.26]} scale={[1.15, 0.75, 0.45]}>
            <sphereGeometry args={[0.078, 14, 14]} />
            <meshStandardMaterial
              color={species === 'hamster' ? palette.secondary : '#ff8fab'}
              roughness={0.55}
            />
          </mesh>

          {/* Multi-layered Pixar-style Eyes & Eyebrows */}
          {[-0.125, 0.125].map((ex, idx) => (
            <group key={idx} position={[ex, 0.055, 0.295]}>
              {/* White sclera rim */}
              <mesh scale={[1.08, 1.12, 0.75]}>
                <sphereGeometry args={[0.074, 18, 18]} />
                <meshStandardMaterial color="#ffffff" roughness={0.18} />
              </mesh>
              {/* Colored iris */}
              <mesh position={[0, 0, 0.025]} scale={[0.92, 0.96, 0.75]}>
                <sphereGeometry args={[0.064, 16, 16]} />
                <meshStandardMaterial color={irisColor} roughness={0.15} />
              </mesh>
              {/* Deep glossy pupil */}
              <mesh position={[0, 0, 0.042]} scale={[0.72, 0.76, 0.7]}>
                <sphereGeometry args={[0.054, 16, 16]} />
                <meshStandardMaterial color="#111827" roughness={0.08} metalness={0.15} />
              </mesh>
              {/* Double specular catchlights */}
              <mesh position={[0.022, 0.026, 0.072]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[-0.018, -0.018, 0.072]}>
                <sphereGeometry args={[0.01, 8, 8]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              {/* Animated eyelid */}
              <mesh
                ref={idx === 0 ? leftEyelidRef : rightEyelidRef}
                position={[0, 0.01, 0.028]}
                scale={[1.18, 0.01, 1.12]}
              >
                <sphereGeometry args={[0.072, 16, 14]} />
                <meshStandardMaterial color={palette.primary} roughness={0.48} />
              </mesh>
              {/* Expressive eyebrow */}
              <mesh
                position={[0, 0.115, 0.02]}
                rotation={[0, 0, idx === 0 ? browTilt : -browTilt]}
              >
                <capsuleGeometry args={[0.014, 0.055, 6, 8]} />
                <meshStandardMaterial color={palette.accent} roughness={0.5} />
              </mesh>
            </group>
          ))}

          {/* Snout / Nose / Smile / Beak */}
          {isParrot ? (
            <group position={[0, -0.02, 0.29]}>
              <mesh rotation={[Math.PI * 0.55, 0, 0]} castShadow>
                <coneGeometry args={[0.088, 0.19, 14]} />
                <meshStandardMaterial color="#ffb703" roughness={0.25} />
              </mesh>
              <mesh position={[0, -0.04, 0.03]} rotation={[Math.PI * 0.75, 0, 0]}>
                <coneGeometry args={[0.055, 0.1, 12]} />
                <meshStandardMaterial color="#fb8500" roughness={0.3} />
              </mesh>
            </group>
          ) : (
            <group position={[0, -0.075, 0.305]}>
              <mesh scale={[1.28, 0.88, 0.82]}>
                <sphereGeometry args={[0.112, 16, 16]} />
                <meshStandardMaterial color={palette.secondary} roughness={0.48} />
              </mesh>
              <mesh position={[0, 0.045, 0.085]} scale={[1.22, 0.85, 0.8]}>
                <sphereGeometry args={[0.044, 14, 14]} />
                <meshStandardMaterial
                  color={species === 'dog' ? '#2b2d42' : palette.accent}
                  roughness={0.2}
                />
              </mesh>
              {/* Cute smile curve */}
              <mesh position={[0, -0.015, 0.088]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.042, 0.009, 8, 16, Math.PI * 0.85]} />
                <meshStandardMaterial color="#3d2c2e" roughness={0.4} />
              </mesh>
              {/* Happy pink tongue peek */}
              {(moodState === 'happy' || isPlaying || isEating) && !isSleeping && (
                <mesh position={[0, -0.048, 0.088]} scale={[0.9, 1.1, 0.5]}>
                  <sphereGeometry args={[0.026, 10, 10]} />
                  <meshStandardMaterial color="#ff5d8f" roughness={0.3} />
                </mesh>
              )}
            </group>
          )}

          {/* Species-specific Ears / Crest */}
          {species === 'cat' && (
            <>
              {[-1, 1].map((side) => (
                <group key={side} position={[side * 0.21, 0.28, -0.02]} rotation={[0.05, 0, -side * 0.32]}>
                  <mesh castShadow>
                    <coneGeometry args={[0.125, 0.25, 16]} />
                    <meshStandardMaterial color={palette.primary} roughness={0.46} />
                  </mesh>
                  <mesh position={[0, -0.01, 0.055]} scale={[0.6, 0.72, 0.4]}>
                    <coneGeometry args={[0.105, 0.21, 14]} />
                    <meshStandardMaterial color="#ff9ebb" roughness={0.45} />
                  </mesh>
                </group>
              ))}
            </>
          )}

          {species === 'dog' && (
            <>
              {[-1, 1].map((side) => (
                <mesh
                  key={side}
                  position={[side * 0.32, 0.03, 0.02]}
                  rotation={[0.12, 0, -side * 0.36]}
                  scale={[0.55, 1.38, 0.82]}
                  castShadow
                >
                  <sphereGeometry args={[0.165, 16, 16]} />
                  <meshStandardMaterial color={palette.accent} roughness={0.48} />
                </mesh>
              ))}
            </>
          )}

          {species === 'rabbit' && (
            <>
              {[-1, 1].map((side) => (
                <group key={side} position={[side * 0.145, 0.43, -0.02]} rotation={[0.05, 0, -side * 0.15]}>
                  <mesh scale={[0.62, 1.92, 0.45]} castShadow>
                    <sphereGeometry args={[0.14, 16, 16]} />
                    <meshStandardMaterial color={palette.primary} roughness={0.46} />
                  </mesh>
                  <mesh position={[0, -0.02, 0.045]} scale={[0.38, 1.52, 0.2]}>
                    <sphereGeometry args={[0.12, 14, 14]} />
                    <meshStandardMaterial color="#ffafcc" roughness={0.45} />
                  </mesh>
                </group>
              ))}
            </>
          )}

          {species === 'hamster' && (
            <>
              {[-1, 1].map((side) => (
                <group key={side} position={[side * 0.27, 0.25, 0]}>
                  <mesh scale={[1, 1, 0.55]} castShadow>
                    <sphereGeometry args={[0.105, 16, 16]} />
                    <meshStandardMaterial color={palette.primary} roughness={0.46} />
                  </mesh>
                  <mesh position={[0, 0, 0.035]} scale={[0.6, 0.6, 0.3]}>
                    <sphereGeometry args={[0.1, 12, 12]} />
                    <meshStandardMaterial color="#ffafcc" roughness={0.5} />
                  </mesh>
                </group>
              ))}
            </>
          )}

          {species === 'parrot' && (
            <group position={[0, 0.32, -0.02]}>
              <mesh position={[0, 0.07, 0.05]} rotation={[-0.3, 0, 0]} castShadow>
                <coneGeometry args={[0.065, 0.22, 12]} />
                <meshStandardMaterial color={palette.secondary} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.05, -0.06]} rotation={[-0.7, 0, 0]} castShadow>
                <coneGeometry args={[0.052, 0.18, 12]} />
                <meshStandardMaterial color={palette.accent} roughness={0.4} />
              </mesh>
            </group>
          )}

          {/* Equipped 3D Accessories */}
          {equippedAccessories.map((accId) => (
            <AccessoryMesh key={accId} accessoryId={accId} species={species} />
          ))}
        </group>
      </group>

      {/* Thought bubble for urgent needs */}
      {showThoughtBubble && thought.icon && !isSleeping && (
        <Html position={[0, 1.9, 0]} center distanceFactor={8} zIndexRange={[5, 0]}>
          <div className="thought-bubble" style={{ background: thought.bg }} aria-label="Потребность питомца">
            <span>{thought.icon}</span>
          </div>
        </Html>
      )}

      {/* Sleeping Zzz indicator */}
      {isSleeping && (
        <Html position={[0.38, 1.6, 0]} center distanceFactor={8} zIndexRange={[5, 0]}>
          <div className="sleep-zzz">Zzz</div>
        </Html>
      )}
    </group>
  );
}
