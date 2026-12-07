import { describe, it, expect } from 'vitest';
import {
  createInitialGameState,
  switchPetKeepingHouse,
  applyTimeDecay,
  feedPet,
  toggleSleep,
  useToilet,
  cleanToilet,
  petAvatar,
  playWithToy,
  completeMiniGame,
  buyItem,
  equipAccessory,
  applyRoomSurface,
  placeOrMoveFurniture,
  removeFurniture,
  serializeState,
  deserializeState,
  getPetMoodState,
} from '../gameEngine';

describe('gameEngine', () => {
  it('creates initial state with 100 credits and healthy needs', () => {
    const state = createInitialGameState('cat', 'peach', 'Мурка', 1000);
    expect(state.credits).toBe(100);
    expect(state.started).toBe(true);
    expect(state.pet.needs).toEqual({ hunger: 90, energy: 90, mood: 90, toilet: 90 });
    expect(state.inventory.unlockedWallpapers).toContain('wp_cream');
    expect(state.inventory.unlockedFloors).toContain('fl_wood');
  });

  it('clamps offline decay at minimum 15% and ignores negative elapsed time', () => {
    const state = createInitialGameState('dog', 'caramel', 'Рекс', 1000);
    const same = applyTimeDecay(state, -5000, 1000);
    expect(same.pet.needs).toEqual(state.pet.needs);

    const afterDay = applyTimeDecay(state, 24 * 60 * 60 * 1000, 1000 + 24 * 60 * 60 * 1000);
    expect(afterDay.pet.needs.hunger).toBe(15);
    expect(afterDay.pet.needs.energy).toBe(15);
    expect(afterDay.pet.needs.mood).toBe(15);
    expect(afterDay.pet.needs.toilet).toBe(15);
  });

  it('recovers energy quickly while sleeping and awards credits on wake after >=25% gain', () => {
    let state = createInitialGameState('cat', 'peach', 'Мурка', 1000);
    state = { ...state, pet: { ...state.pet, needs: { ...state.pet.needs, energy: 40 } } };
    state = toggleSleep(state, true);
    expect(state.isSleeping).toBe(true);

    // 6 seconds of sleep at ~10%/sec -> energy reaches 100
    state = applyTimeDecay(state, 6000, 7000);
    expect(state.pet.needs.energy).toBe(100);

    const woken = toggleSleep(state, false);
    expect(woken.state.isSleeping).toBe(false);
    expect(woken.creditsEarned).toBe(15);
    expect(woken.state.credits).toBe(115);
  });

  it('feeds pet with free basic food without deducting credits and rewards only when hunger < 85', () => {
    let state = createInitialGameState('cat', 'peach', 'Мурка', 1000);
    // At hunger 90 (>= 85): restores hunger, drops toilet by 15, no credits earned
    const fullFeed = feedPet(state, 'basic_kibble');
    expect(fullFeed.creditsEarned).toBe(0);
    expect(fullFeed.state.pet.needs.hunger).toBe(100);
    expect(fullFeed.state.pet.needs.toilet).toBe(75);

    // At hunger 50 with favorite food ('fish'): consumes 1 fish, gives +15 credits
    state = {
      ...state,
      pet: { ...state.pet, needs: { ...state.pet.needs, hunger: 50 } },
      inventory: { ...state.inventory, foodCounts: { fish: 1 } },
    };
    const favFeed = feedPet(state, 'fish');
    expect(favFeed.creditsEarned).toBe(15);
    expect(favFeed.state.credits).toBe(115);
    expect(favFeed.state.inventory.foodCounts.fish).toBe(0);
  });

  it('handles two-step toilet and cleaning with +15 credits', () => {
    let state = createInitialGameState('rabbit', 'snow', 'Крош', 1000);
    state = { ...state, pet: { ...state.pet, needs: { ...state.pet.needs, toilet: 40 } } };
    state = useToilet(state);
    expect(state.toiletNeedsCleaning).toBe(true);

    const cleaned = cleanToilet(state);
    expect(cleaned.state.toiletNeedsCleaning).toBe(false);
    expect(cleaned.state.pet.needs.toilet).toBe(100);
    expect(cleaned.creditsEarned).toBe(15);
  });

  it('enforces 15s cooldown on petting credits and rewards toy play / mini-game', () => {
    let state = createInitialGameState('hamster', 'honey', 'Хома', 1000);
    state = { ...state, pet: { ...state.pet, needs: { ...state.pet.needs, mood: 60 } } };

    const pet1 = petAvatar(state, 20_000);
    expect(pet1.creditsEarned).toBe(10);
    const pet2 = petAvatar(pet1.state, 25_000);
    expect(pet2.creditsEarned).toBe(0);
    const pet3 = petAvatar(pet2.state, 36_000);
    expect(pet3.creditsEarned).toBe(10);

    const played = playWithToy(pet3.state, 'ball');
    expect(played.state.pet.needs.mood).toBeGreaterThan(60);
    expect(played.creditsEarned).toBe(10);

    const mini = completeMiniGame(played.state, 12);
    expect(mini.creditsEarned).toBeGreaterThanOrEqual(10);
    expect(mini.creditsEarned).toBeLessThanOrEqual(35);
  });

  it('enforces 1-time purchases for non-food items and rejects insufficient credits', () => {
    let state = createInitialGameState('parrot', 'tropical', 'Кеша', 1000);
    const crownRes = buyItem(state, 'accessories', 'crown'); // 150 > 100
    expect(crownRes.purchased).toBe(false);

    const plantRes = buyItem(state, 'home', 'plant_pot'); // 45 <= 100
    expect(plantRes.purchased).toBe(true);
    expect(plantRes.state.credits).toBe(55);
    expect(plantRes.state.inventory.unlockedFurniture).toContain('plant_pot');

    const dupRes = buyItem(plantRes.state, 'home', 'plant_pot');
    expect(dupRes.purchased).toBe(false);
    expect(dupRes.state.credits).toBe(55);
  });

  it('moves single furniture instance across rooms and equips 1 accessory per slot', () => {
    let state = createInitialGameState('cat', 'peach', 'Мурка', 1000);
    state = {
      ...state,
      inventory: {
        ...state.inventory,
        unlockedFurniture: ['plant_pot'],
        unlockedAccessories: ['bow', 'cap'],
        unlockedWallpapers: ['wp_cream', 'wp_peach'],
      },
    };

    state = placeOrMoveFurniture(state, 'living', 'plant_pot', { x: 1, y: 0, z: 1 }, 0);
    expect(state.placedFurniture).toHaveLength(1);
    expect(state.placedFurniture[0].roomId).toBe('living');

    state = placeOrMoveFurniture(state, 'kitchen', 'plant_pot', { x: -1, y: 0, z: 0 }, Math.PI / 4);
    expect(state.placedFurniture).toHaveLength(1);
    expect(state.placedFurniture[0].roomId).toBe('kitchen');

    state = removeFurniture(state, 'plant_pot');
    expect(state.placedFurniture).toHaveLength(0);

    state = equipAccessory(state, 'bow');
    expect(state.pet.equippedAccessories).toEqual(['bow']);
    state = equipAccessory(state, 'cap'); // both are slot 'head' -> replaces bow
    expect(state.pet.equippedAccessories).toEqual(['cap']);

    state = applyRoomSurface(state, 'living', 'wallpaper', 'wp_peach');
    expect(state.roomStyles.living.wallpaperId).toBe('wp_peach');
  });

  it('preserves house, credits and inventory when switching pet and safely handles corrupted JSON', () => {
    let state = createInitialGameState('cat', 'peach', 'Мурка', 1000);
    state = { ...state, credits: 250 };
    state = placeOrMoveFurniture(state, 'living', 'plant_pot', { x: 0, y: 0, z: 0 }, 0);

    const switched = switchPetKeepingHouse(state, 'dog', 'caramel', 'Рекс');
    expect(switched.pet.species).toBe('dog');
    expect(switched.pet.name).toBe('Рекс');
    expect(switched.pet.needs).toEqual({ hunger: 90, energy: 90, mood: 90, toilet: 90 });
    expect(switched.credits).toBe(250);
    expect(switched.placedFurniture).toHaveLength(1);

    expect(deserializeState('{bad json')).toBeNull();
    expect(deserializeState(JSON.stringify({ version: 999 }))).toBeNull();
    expect(deserializeState(serializeState(switched))?.pet.name).toBe('Рекс');
    expect(getPetMoodState(switched.pet.needs)).toBe('happy');
  });

  it('tracks pet XP, levels up with +50 bonus credits, and migrates saves without xp/level', () => {
    let state = createInitialGameState('cat', 'peach', 'Мурка', 1000);
    expect(state.pet.level).toBe(1);
    expect(state.pet.xp).toBe(0);

    // Feed repeatedly when hungry to gain XP and trigger level up (threshold 100 XP)
    state = { ...state, pet: { ...state.pet, needs: { ...state.pet.needs, hunger: 20 }, xp: 90 } };
    const fed = feedPet(state, 'basic_kibble');
    expect(fed.state.pet.level).toBe(2);
    expect(fed.leveledUp).toBe(true);
    expect(fed.state.credits).toBe(state.credits + 10 + 50);

    // Legacy save without xp/level should safely default to level 1, xp 0
    const legacyRaw = JSON.parse(serializeState(state));
    delete legacyRaw.pet.level;
    delete legacyRaw.pet.xp;
    const migrated = deserializeState(JSON.stringify(legacyRaw));
    expect(migrated?.pet.level).toBe(1);
    expect(migrated?.pet.xp).toBe(0);
  });
});
