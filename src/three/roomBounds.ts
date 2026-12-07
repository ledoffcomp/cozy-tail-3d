import { clamp } from '../state/gameEngine';
import type { PlacementType, RoomId } from '../types/game';

export const ROOM_SIZE = 5.6;
export const ROOM_HALF = ROOM_SIZE / 2;

export const ROOM_CENTERS: Record<RoomId, [number, number, number]> = {
  living: [-9.3, 0, 0],
  kitchen: [-3.1, 0, 0],
  bedroom: [3.1, 0, 0],
  bathroom: [9.3, 0, 0],
};

export function clampFurniturePosition(
  roomId: RoomId,
  placementType: PlacementType,
  x: number,
  y: number,
  z: number,
): { x: number; y: number; z: number } {
  const [cx, , cz] = ROOM_CENTERS[roomId];

  if (placementType === 'wall') {
    return {
      x: clamp(x, cx - 1.9, cx + 1.9),
      y: clamp(y, 1.1, 2.2),
      z: cz - 2.74,
    };
  }

  return {
    x: clamp(x, cx - 2.1, cx + 2.1),
    y: 0,
    z: clamp(z, cz - 2.0, cz + 2.0),
  };
}
