import { describe, it, expect } from 'vitest';
import { ROOM_CENTERS, clampFurniturePosition } from '../roomBounds';
import type { RoomId } from '../../types/game';

describe('roomBounds', () => {
  it('defines distinct centers for all 4 rooms', () => {
    const rooms: RoomId[] = ['living', 'kitchen', 'bedroom', 'bathroom'];
    const keys = rooms.map((r) => `${ROOM_CENTERS[r][0]},${ROOM_CENTERS[r][2]}`);
    expect(new Set(keys).size).toBe(4);
  });

  it('clamps floor furniture inside active room bounds at y=0', () => {
    const [cx, , cz] = ROOM_CENTERS.kitchen;
    const clamped = clampFurniturePosition('kitchen', 'floor', cx + 99, 5, cz - 99);
    expect(clamped.y).toBe(0);
    expect(clamped.x).toBeLessThanOrEqual(cx + 2.1);
    expect(clamped.x).toBeGreaterThanOrEqual(cx - 2.1);
    expect(clamped.z).toBeLessThanOrEqual(cz + 2.0);
    expect(clamped.z).toBeGreaterThanOrEqual(cz - 2.0);
  });

  it('clamps wall decor onto the back wall within safe height', () => {
    const [cx, , cz] = ROOM_CENTERS.bedroom;
    const clamped = clampFurniturePosition('bedroom', 'wall', cx - 50, 10, cz + 10);
    expect(clamped.z).toBeCloseTo(cz - 2.74, 2);
    expect(clamped.y).toBeLessThanOrEqual(2.2);
    expect(clamped.y).toBeGreaterThanOrEqual(1.1);
    expect(clamped.x).toBeGreaterThanOrEqual(cx - 1.9);
  });
});
