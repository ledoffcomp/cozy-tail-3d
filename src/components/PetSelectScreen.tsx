import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { PETS_CATALOG } from '../data/catalog';
import { Pet3D } from '../three/Pet3D';
import type { PetSpecies } from '../types/game';

interface PetSelectScreenProps {
  initialSpecies?: PetSpecies;
  initialColorId?: string;
  initialName?: string;
  isChangingPet?: boolean;
  onConfirm: (species: PetSpecies, colorId: string, name: string) => void;
  onCancel?: () => void;
}

const SPECIES_LIST: PetSpecies[] = ['cat', 'dog', 'parrot', 'rabbit', 'hamster'];

export function PetSelectScreen({
  initialSpecies = 'cat',
  initialColorId,
  initialName,
  isChangingPet = false,
  onConfirm,
  onCancel,
}: PetSelectScreenProps) {
  const [species, setSpecies] = useState<PetSpecies>(initialSpecies);
  const meta = PETS_CATALOG[species];
  const [colorId, setColorId] = useState<string>(initialColorId ?? meta.colors[0].id);
  const [name, setName] = useState<string>(initialName ?? meta.defaultNames[0]);

  const handleSelectSpecies = (next: PetSpecies) => {
    setSpecies(next);
    const nextMeta = PETS_CATALOG[next];
    setColorId(nextMeta.colors[0].id);
    setName(nextMeta.defaultNames[0]);
  };

  const handleRandomName = () => {
    const options = meta.defaultNames;
    const currentIdx = options.indexOf(name);
    const nextIdx = (currentIdx + 1) % options.length;
    setName(options[nextIdx]);
  };

  return (
    <div className="select-screen">
      <h1 className="select-title">
        {isChangingPet ? 'Выбери нового питомца' : 'Выбери своего 3D-питомца!'}
      </h1>

      <div className="preview-stage">
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          camera={{ position: [0, 1.35, 3.0], fov: 40 }}
        >
          <hemisphereLight args={['#f0f9ff', '#ffe4c4', 0.95]} />
          <directionalLight position={[3, 5, 4]} intensity={1.3} color="#fff8eb" castShadow />
          <directionalLight position={[-3, 3, -3]} intensity={0.45} color="#bae6fd" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
            <circleGeometry args={[1.18, 36]} />
            <meshStandardMaterial color="#ffe184" roughness={0.5} />
          </mesh>
          <ContactShadows position={[0, 0.005, 0]} opacity={0.35} scale={3.5} blur={2.1} far={2} />
          <Pet3D
            species={species}
            colorId={colorId}
            moodState="happy"
            equippedAccessories={[]}
            targetPosition={[0, 0, 0]}
          />
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            minPolarAngle={Math.PI / 3.2}
            maxPolarAngle={Math.PI / 2.1}
            target={[0, 0.55, 0]}
          />
        </Canvas>
        <div className="preview-hint">Покрути питомца пальцем!</div>
      </div>

      <div className="species-grid">
        {SPECIES_LIST.map((sp) => {
          const item = PETS_CATALOG[sp];
          return (
            <button
              key={sp}
              type="button"
              className={`species-card ${species === sp ? 'active' : ''}`}
              onClick={() => handleSelectSpecies(sp)}
            >
              <span className="emoji">{item.emoji}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <p className="pet-desc">{meta.description}</p>

      <div className="colors-row">
        {meta.colors.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`color-swatch ${colorId === c.id ? 'active' : ''}`}
            onClick={() => setColorId(c.id)}
          >
            <span className="swatch-dot" style={{ backgroundColor: c.primary }} />
            <span>{c.label}</span>
          </button>
        ))}
      </div>

      <div className="name-row">
        <input
          className="name-input"
          value={name}
          maxLength={16}
          onChange={(e) => setName(e.target.value)}
          placeholder="Имя питомца"
          aria-label="Имя питомца"
        />
        <button
          type="button"
          className="dice-btn"
          onClick={handleRandomName}
          title="Случайное имя"
        >
          🎲
        </button>
      </div>

      {isChangingPet && (
        <p className="pet-desc">Квартира, мебель, покупки и кредиты сохранятся!</p>
      )}

      <button
        type="button"
        className="cta-btn"
        onClick={() => onConfirm(species, colorId, name)}
      >
        {isChangingPet ? 'Поселить в квартиру!' : 'Войти в дом!'}
      </button>

      {isChangingPet && onCancel && (
        <button type="button" className="secondary-btn" onClick={onCancel}>
          Отмена
        </button>
      )}
    </div>
  );
}
