import {
  ACCESSORIES_CATALOG,
  ALL_FLOORS,
  ALL_WALLPAPERS,
  FOOD_CATALOG,
  FURNITURE_CATALOG,
  PETS_CATALOG,
  TOYS_CATALOG,
} from '../data/catalog';
import type {
  GameState,
  NeedKey,
  PetMoodState,
  PetSpecies,
  RoomId,
  ShopCategory,
} from '../types/game';

export const SAVE_VERSION = 1;
export const STORAGE_KEY = 'cozy_tail_3d_save_v1';
export const XP_PER_LEVEL = 100;
export const LEVEL_UP_BONUS_CREDITS = 50;
const PET_COOLDOWN_MS = 15_000;

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function applyXp(
  state: GameState,
  xpGain: number,
  baseCreditsEarned: number,
): ActionResult {
  let xp = (state.pet.xp ?? 0) + xpGain;
  let level = state.pet.level ?? 1;
  let leveledUp = false;
  let bonusCredits = 0;

  while (xp >= XP_PER_LEVEL) {
    xp -= XP_PER_LEVEL;
    level += 1;
    leveledUp = true;
    bonusCredits += LEVEL_UP_BONUS_CREDITS;
  }

  return {
    creditsEarned: baseCreditsEarned + bonusCredits,
    leveledUp,
    state: {
      ...state,
      credits: state.credits + baseCreditsEarned + bonusCredits,
      pet: {
        ...state.pet,
        level,
        xp,
      },
    },
  };
}

export function createInitialGameState(
  species: PetSpecies,
  colorId: string,
  name: string,
  nowMs: number = Date.now(),
): GameState {
  return {
    version: SAVE_VERSION,
    started: true,
    pet: {
      species,
      colorId,
      name: name.trim() || PETS_CATALOG[species].defaultNames[0],
      level: 1,
      xp: 0,
      needs: {
        hunger: 90,
        energy: 90,
        mood: 90,
        toilet: 90,
      },
      equippedAccessories: [],
    },
    credits: 100,
    activeRoom: 'living',
    isSleeping: false,
    sleepStartedEnergy: null,
    toiletNeedsCleaning: false,
    lastPettedAt: 0,
    lastTickAt: nowMs,
    soundEnabled: true,
    inventory: {
      foodCounts: {},
      unlockedToys: [],
      unlockedAccessories: [],
      unlockedWallpapers: ['wp_cream'],
      unlockedFloors: ['fl_wood'],
      unlockedFurniture: [],
    },
    roomStyles: {
      living: { wallpaperId: 'wp_cream', floorId: 'fl_wood' },
      kitchen: { wallpaperId: 'wp_cream', floorId: 'fl_wood' },
      bedroom: { wallpaperId: 'wp_cream', floorId: 'fl_wood' },
      bathroom: { wallpaperId: 'wp_cream', floorId: 'fl_wood' },
    },
    placedFurniture: [],
  };
}

export function switchPetKeepingHouse(
  state: GameState,
  species: PetSpecies,
  colorId: string,
  name: string,
): GameState {
  return {
    ...state,
    started: true,
    isSleeping: false,
    sleepStartedEnergy: null,
    toiletNeedsCleaning: false,
    pet: {
      species,
      colorId,
      name: name.trim() || PETS_CATALOG[species].defaultNames[0],
      level: state.pet.level ?? 1,
      xp: state.pet.xp ?? 0,
      needs: {
        hunger: 90,
        energy: 90,
        mood: 90,
        toilet: 90,
      },
      equippedAccessories: [...state.pet.equippedAccessories],
    },
  };
}

export function applyTimeDecay(
  state: GameState,
  elapsedMs: number,
  nowMs: number = Date.now(),
): GameState {
  if (elapsedMs <= 0) {
    return { ...state, lastTickAt: nowMs };
  }

  const minutes = elapsedMs / 60_000;
  const seconds = elapsedMs / 1000;
  const n = state.pet.needs;

  if (state.isSleeping) {
    const energy = clamp(n.energy + seconds * 10, 15, 100);
    return {
      ...state,
      lastTickAt: nowMs,
      pet: {
        ...state.pet,
        needs: {
          hunger: clamp(n.hunger - minutes * 0.6, 15, 100),
          energy,
          mood: clamp(n.mood - minutes * 0.5, 15, 100),
          toilet: clamp(n.toilet - minutes * 0.5, 15, 100),
        },
      },
    };
  }

  return {
    ...state,
    lastTickAt: nowMs,
    pet: {
      ...state.pet,
      needs: {
        hunger: clamp(n.hunger - minutes * 1.2, 15, 100),
        energy: clamp(n.energy - minutes * 1.0, 15, 100),
        mood: clamp(n.mood - minutes * 1.4, 15, 100),
        toilet: clamp(n.toilet - minutes * 1.1, 15, 100),
      },
    },
  };
}

export interface ActionResult {
  state: GameState;
  creditsEarned: number;
  leveledUp?: boolean;
}

export function feedPet(state: GameState, foodId: string): ActionResult {
  const food = FOOD_CATALOG.find((f) => f.id === foodId);
  if (!food) return { state, creditsEarned: 0 };

  const isFree = food.price === 0;
  const currentCount = state.inventory.foodCounts[foodId] ?? 0;
  if (!isFree && currentCount <= 0) {
    return { state, creditsEarned: 0 };
  }

  const prevHunger = state.pet.needs.hunger;
  const isFavorite = PETS_CATALOG[state.pet.species].favoriteFoodId === foodId;
  const creditsEarned = prevHunger < 85 ? (isFavorite ? 15 : 10) : 0;
  const xpGain = prevHunger < 85 ? (isFavorite ? 20 : 15) : 5;

  const nextFoodCounts = { ...state.inventory.foodCounts };
  if (!isFree) {
    nextFoodCounts[foodId] = Math.max(0, currentCount - 1);
  }

  const nextState: GameState = {
    ...state,
    isSleeping: false,
    sleepStartedEnergy: null,
    inventory: {
      ...state.inventory,
      foodCounts: nextFoodCounts,
    },
    pet: {
      ...state.pet,
      needs: {
        ...state.pet.needs,
        hunger: clamp(prevHunger + food.hungerRestore, 0, 100),
        mood: clamp(state.pet.needs.mood + food.moodBonus, 0, 100),
        toilet: clamp(state.pet.needs.toilet - 15, 10, 100),
      },
    },
  };

  return applyXp(nextState, xpGain, creditsEarned);
}

export function toggleSleep(state: GameState, sleep: true): GameState;
export function toggleSleep(state: GameState, sleep: false): ActionResult;
export function toggleSleep(state: GameState, sleep: boolean): GameState | ActionResult {
  if (sleep) {
    return {
      ...state,
      activeRoom: 'bedroom',
      isSleeping: true,
      sleepStartedEnergy: state.pet.needs.energy,
    };
  }

  const startEnergy = state.sleepStartedEnergy ?? state.pet.needs.energy;
  const gained = state.pet.needs.energy - startEnergy;
  const creditsEarned = gained >= 25 ? 15 : 0;
  const xpGain = gained >= 25 ? 20 : 0;

  return applyXp(
    {
      ...state,
      isSleeping: false,
      sleepStartedEnergy: null,
    },
    xpGain,
    creditsEarned,
  );
}

export function useToilet(state: GameState): GameState {
  return {
    ...state,
    activeRoom: 'bathroom',
    isSleeping: false,
    sleepStartedEnergy: null,
    toiletNeedsCleaning: true,
  };
}

export function cleanToilet(state: GameState): ActionResult {
  if (!state.toiletNeedsCleaning) {
    return { state, creditsEarned: 0 };
  }
  const creditsEarned = state.pet.needs.toilet < 95 ? 15 : 5;
  return applyXp(
    {
      ...state,
      toiletNeedsCleaning: false,
      pet: {
        ...state.pet,
        needs: {
          ...state.pet.needs,
          toilet: 100,
          mood: clamp(state.pet.needs.mood + 5, 0, 100),
        },
      },
    },
    18,
    creditsEarned,
  );
}

export function petAvatar(state: GameState, nowMs: number = Date.now()): ActionResult {
  const canEarn = nowMs - state.lastPettedAt >= PET_COOLDOWN_MS && state.pet.needs.mood < 95;
  const creditsEarned = canEarn ? 10 : 0;
  return applyXp(
    {
      ...state,
      lastPettedAt: canEarn ? nowMs : state.lastPettedAt,
      pet: {
        ...state.pet,
        needs: {
          ...state.pet.needs,
          mood: clamp(state.pet.needs.mood + 6, 0, 100),
        },
      },
    },
    canEarn ? 10 : 2,
    creditsEarned,
  );
}

export function playWithToy(state: GameState, toyId: string): ActionResult {
  const toy = TOYS_CATALOG.find((t) => t.id === toyId);
  if (!toy) return { state, creditsEarned: 0 };

  const creditsEarned = state.pet.needs.mood < 85 ? 10 : 0;
  return applyXp(
    {
      ...state,
      isSleeping: false,
      sleepStartedEnergy: null,
      pet: {
        ...state.pet,
        needs: {
          ...state.pet.needs,
          mood: clamp(state.pet.needs.mood + toy.moodRestore, 0, 100),
          energy: clamp(state.pet.needs.energy - toy.energyCost, 10, 100),
        },
      },
    },
    15,
    creditsEarned,
  );
}

export function completeMiniGame(state: GameState, score: number): ActionResult {
  const safeScore = Math.max(0, Math.floor(score));
  const creditsEarned = clamp(10 + safeScore * 2, 10, 35);
  return applyXp(
    {
      ...state,
      isSleeping: false,
      sleepStartedEnergy: null,
      pet: {
        ...state.pet,
        needs: {
          ...state.pet.needs,
          mood: clamp(state.pet.needs.mood + 24, 0, 100),
          energy: clamp(state.pet.needs.energy - 10, 10, 100),
        },
      },
    },
    25,
    creditsEarned,
  );
}

export interface PurchaseResult {
  state: GameState;
  purchased: boolean;
}

export function buyItem(
  state: GameState,
  category: ShopCategory,
  itemId: string,
): PurchaseResult {
  if (category === 'food') {
    const food = FOOD_CATALOG.find((f) => f.id === itemId);
    if (!food || food.price === 0 || state.credits < food.price) {
      return { state, purchased: false };
    }
    return {
      purchased: true,
      state: {
        ...state,
        credits: state.credits - food.price,
        inventory: {
          ...state.inventory,
          foodCounts: {
            ...state.inventory.foodCounts,
            [itemId]: (state.inventory.foodCounts[itemId] ?? 0) + 1,
          },
        },
      },
    };
  }

  if (category === 'toys') {
    const toy = TOYS_CATALOG.find((t) => t.id === itemId);
    if (!toy || state.inventory.unlockedToys.includes(itemId) || state.credits < toy.price) {
      return { state, purchased: false };
    }
    return {
      purchased: true,
      state: {
        ...state,
        credits: state.credits - toy.price,
        inventory: {
          ...state.inventory,
          unlockedToys: [...state.inventory.unlockedToys, itemId],
        },
      },
    };
  }

  if (category === 'accessories') {
    const acc = ACCESSORIES_CATALOG.find((a) => a.id === itemId);
    if (!acc || state.inventory.unlockedAccessories.includes(itemId) || state.credits < acc.price) {
      return { state, purchased: false };
    }
    return {
      purchased: true,
      state: {
        ...state,
        credits: state.credits - acc.price,
        inventory: {
          ...state.inventory,
          unlockedAccessories: [...state.inventory.unlockedAccessories, itemId],
        },
      },
    };
  }

  // category === 'home'
  const wp = ALL_WALLPAPERS.find((w) => w.id === itemId);
  if (wp) {
    if (wp.price === 0 || state.inventory.unlockedWallpapers.includes(itemId) || state.credits < wp.price) {
      return { state, purchased: false };
    }
    return {
      purchased: true,
      state: {
        ...state,
        credits: state.credits - wp.price,
        inventory: {
          ...state.inventory,
          unlockedWallpapers: [...state.inventory.unlockedWallpapers, itemId],
        },
      },
    };
  }

  const fl = ALL_FLOORS.find((f) => f.id === itemId);
  if (fl) {
    if (fl.price === 0 || state.inventory.unlockedFloors.includes(itemId) || state.credits < fl.price) {
      return { state, purchased: false };
    }
    return {
      purchased: true,
      state: {
        ...state,
        credits: state.credits - fl.price,
        inventory: {
          ...state.inventory,
          unlockedFloors: [...state.inventory.unlockedFloors, itemId],
        },
      },
    };
  }

  const furn = FURNITURE_CATALOG.find((f) => f.id === itemId);
  if (furn) {
    if (state.inventory.unlockedFurniture.includes(itemId) || state.credits < furn.price) {
      return { state, purchased: false };
    }
    return {
      purchased: true,
      state: {
        ...state,
        credits: state.credits - furn.price,
        inventory: {
          ...state.inventory,
          unlockedFurniture: [...state.inventory.unlockedFurniture, itemId],
        },
      },
    };
  }

  return { state, purchased: false };
}

export function equipAccessory(state: GameState, accessoryId: string): GameState {
  if (!state.inventory.unlockedAccessories.includes(accessoryId)) {
    return state;
  }
  const target = ACCESSORIES_CATALOG.find((a) => a.id === accessoryId);
  if (!target) return state;

  const isEquipped = state.pet.equippedAccessories.includes(accessoryId);
  if (isEquipped) {
    return {
      ...state,
      pet: {
        ...state.pet,
        equippedAccessories: state.pet.equippedAccessories.filter((id) => id !== accessoryId),
      },
    };
  }

  const filtered = state.pet.equippedAccessories.filter((id) => {
    const item = ACCESSORIES_CATALOG.find((a) => a.id === id);
    return item && item.slot !== target.slot;
  });

  return {
    ...state,
    pet: {
      ...state.pet,
      equippedAccessories: [...filtered, accessoryId],
    },
  };
}

export function applyRoomSurface(
  state: GameState,
  roomId: RoomId,
  surfaceType: 'wallpaper' | 'floor',
  itemId: string,
): GameState {
  if (surfaceType === 'wallpaper') {
    if (!state.inventory.unlockedWallpapers.includes(itemId)) return state;
    return {
      ...state,
      roomStyles: {
        ...state.roomStyles,
        [roomId]: { ...state.roomStyles[roomId], wallpaperId: itemId },
      },
    };
  }
  if (!state.inventory.unlockedFloors.includes(itemId)) return state;
  return {
    ...state,
    roomStyles: {
      ...state.roomStyles,
      [roomId]: { ...state.roomStyles[roomId], floorId: itemId },
    },
  };
}

export function placeOrMoveFurniture(
  state: GameState,
  roomId: RoomId,
  furnitureId: string,
  position: { x: number; y: number; z: number },
  rotationY: number,
): GameState {
  const rest = state.placedFurniture.filter((f) => f.furnitureId !== furnitureId);
  return {
    ...state,
    placedFurniture: [
      ...rest,
      {
        furnitureId,
        roomId,
        x: position.x,
        y: position.y,
        z: position.z,
        rotationY,
      },
    ],
  };
}

export function removeFurniture(state: GameState, furnitureId: string): GameState {
  return {
    ...state,
    placedFurniture: state.placedFurniture.filter((f) => f.furnitureId !== furnitureId),
  };
}

export function getPetMoodState(needs: Record<NeedKey, number>): PetMoodState {
  const candidates: Array<{ key: NeedKey; mood: PetMoodState; value: number }> = [
    { key: 'toilet', mood: 'needsToilet', value: needs.toilet },
    { key: 'hunger', mood: 'hungry', value: needs.hunger },
    { key: 'energy', mood: 'sleepy', value: needs.energy },
    { key: 'mood', mood: 'bored', value: needs.mood },
  ];
  candidates.sort((a, b) => a.value - b.value);
  if (candidates[0].value < 40) {
    return candidates[0].mood;
  }
  return 'happy';
}

export function serializeState(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeState(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (
      !parsed ||
      parsed.version !== SAVE_VERSION ||
      !parsed.pet ||
      !parsed.pet.needs ||
      !parsed.inventory ||
      !parsed.roomStyles
    ) {
      return null;
    }
    const migrated = parsed as GameState;
    return {
      ...migrated,
      pet: {
        ...migrated.pet,
        level: typeof migrated.pet.level === 'number' ? migrated.pet.level : 1,
        xp: typeof migrated.pet.xp === 'number' ? migrated.pet.xp : 0,
      },
    };
  } catch {
    return null;
  }
}
