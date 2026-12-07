import { describe, it, expect } from 'vitest';
import {
  PETS_CATALOG,
  FOOD_CATALOG,
  TOYS_CATALOG,
  ACCESSORIES_CATALOG,
  WALLPAPERS_CATALOG,
  FLOORS_CATALOG,
  FURNITURE_CATALOG,
  ROOMS_META,
} from '../catalog';

describe('catalog integrity', () => {
  it('defines all 5 pets with 3 colors each', () => {
    expect(Object.keys(PETS_CATALOG)).toEqual(['cat', 'dog', 'parrot', 'rabbit', 'hamster']);
    Object.values(PETS_CATALOG).forEach((pet) => {
      expect(pet.colors).toHaveLength(3);
      expect(pet.defaultNames.length).toBeGreaterThan(0);
    });
  });

  it('defines all 4 apartment rooms', () => {
    expect(Object.keys(ROOMS_META)).toEqual(['living', 'kitchen', 'bedroom', 'bathroom']);
  });

  it('has free basic food and positive prices for paid items', () => {
    const freeFood = FOOD_CATALOG.find((f) => f.id === 'basic_kibble');
    expect(freeFood?.price).toBe(0);
    [
      ...TOYS_CATALOG,
      ...ACCESSORIES_CATALOG,
      ...WALLPAPERS_CATALOG,
      ...FLOORS_CATALOG,
      ...FURNITURE_CATALOG,
    ].forEach((item) => expect(item.price).toBeGreaterThan(0));
  });
});
