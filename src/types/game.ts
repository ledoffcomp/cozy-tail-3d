export type PetSpecies = 'cat' | 'dog' | 'parrot' | 'rabbit' | 'hamster';

export type RoomId = 'living' | 'kitchen' | 'bedroom' | 'bathroom';

export type NeedKey = 'hunger' | 'energy' | 'mood' | 'toilet';

export type PetMoodState = 'happy' | 'hungry' | 'sleepy' | 'bored' | 'needsToilet';

export type ShopCategory = 'food' | 'toys' | 'accessories' | 'home';

export type PlacementType = 'floor' | 'wall';

export interface PetColorOption {
  id: string;
  label: string;
  primary: string;
  secondary: string;
  accent: string;
}

export interface PetMeta {
  species: PetSpecies;
  label: string;
  emoji: string;
  description: string;
  favoriteFoodId: string;
  colors: PetColorOption[];
  defaultNames: string[];
}

export interface RoomMeta {
  id: RoomId;
  label: string;
  emoji: string;
  accentColor: string;
}

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  hungerRestore: number;
  moodBonus: number;
  color: string;
}

export interface ToyItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  moodRestore: number;
  energyCost: number;
  color: string;
}

export interface AccessoryItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  slot: 'head' | 'eyes' | 'neck';
  color: string;
}

export interface SurfaceItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  color: string;
  secondaryColor?: string;
  pattern?: 'solid' | 'stars' | 'clouds' | 'dots' | 'planks' | 'tiles' | 'carpet';
}

export interface FurnitureItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  placementType: PlacementType;
  color: string;
}

export interface PetState {
  species: PetSpecies;
  colorId: string;
  name: string;
  level: number;
  xp: number;
  needs: Record<NeedKey, number>;
  equippedAccessories: string[];
}

export interface PlacedFurniture {
  furnitureId: string;
  roomId: RoomId;
  x: number;
  y: number;
  z: number;
  rotationY: number;
}

export interface RoomStyle {
  wallpaperId: string;
  floorId: string;
}

export interface InventoryState {
  foodCounts: Record<string, number>;
  unlockedToys: string[];
  unlockedAccessories: string[];
  unlockedWallpapers: string[];
  unlockedFloors: string[];
  unlockedFurniture: string[];
}

export interface GameState {
  version: number;
  started: boolean;
  pet: PetState;
  credits: number;
  activeRoom: RoomId;
  isSleeping: boolean;
  sleepStartedEnergy: number | null;
  toiletNeedsCleaning: boolean;
  lastPettedAt: number;
  lastTickAt: number;
  soundEnabled: boolean;
  inventory: InventoryState;
  roomStyles: Record<RoomId, RoomStyle>;
  placedFurniture: PlacedFurniture[];
}
