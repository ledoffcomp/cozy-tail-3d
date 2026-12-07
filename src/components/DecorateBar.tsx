import { useState } from 'react';
import {
  ALL_FLOORS,
  ALL_WALLPAPERS,
  FURNITURE_CATALOG,
  ROOMS_META,
} from '../data/catalog';
import { clampFurniturePosition, ROOM_CENTERS } from '../three/roomBounds';
import type { GameState, RoomId } from '../types/game';

interface DecorateBarProps {
  state: GameState;
  selectedFurnitureId: string | null;
  onSelectFurniture: (id: string | null) => void;
  onApplySurface: (roomId: RoomId, type: 'wallpaper' | 'floor', itemId: string) => void;
  onPlaceFurniture: (
    roomId: RoomId,
    furnitureId: string,
    pos: { x: number; y: number; z: number },
    rotationY: number,
  ) => void;
  onRemoveFurniture: (furnitureId: string) => void;
  onOpenShop: () => void;
  onDone: () => void;
}

export function DecorateBar({
  state,
  selectedFurnitureId,
  onSelectFurniture,
  onApplySurface,
  onPlaceFurniture,
  onRemoveFurniture,
  onOpenShop,
  onDone,
}: DecorateBarProps) {
  const [subTab, setSubTab] = useState<'furniture' | 'wallpapers' | 'floors'>('furniture');

  const selectedPlaced = selectedFurnitureId
    ? state.placedFurniture.find(
        (f) => f.furnitureId === selectedFurnitureId && f.roomId === state.activeRoom,
      ) ?? null
    : null;
  const selectedMeta = selectedPlaced
    ? FURNITURE_CATALOG.find((f) => f.id === selectedPlaced.furnitureId) ?? null
    : null;

  const unlockedFurnitureItems = FURNITURE_CATALOG.filter((f) =>
    state.inventory.unlockedFurniture.includes(f.id),
  );
  const unlockedWallpapers = ALL_WALLPAPERS.filter((w) =>
    state.inventory.unlockedWallpapers.includes(w.id),
  );
  const unlockedFloors = ALL_FLOORS.filter((f) => state.inventory.unlockedFloors.includes(f.id));

  const handleToggleFurniture = (furnitureId: string) => {
    const meta = FURNITURE_CATALOG.find((f) => f.id === furnitureId);
    if (!meta) return;

    const existing = state.placedFurniture.find((f) => f.furnitureId === furnitureId);
    if (existing && existing.roomId === state.activeRoom) {
      onRemoveFurniture(furnitureId);
      if (selectedFurnitureId === furnitureId) onSelectFurniture(null);
      return;
    }

    const [cx, , cz] = ROOM_CENTERS[state.activeRoom];
    const offsetX = meta.placementType === 'floor' ? -1.4 : 0;
    const offsetZ = meta.placementType === 'floor' ? -0.75 : 0;
    const pos = clampFurniturePosition(
      state.activeRoom,
      meta.placementType,
      cx + offsetX,
      1.6,
      cz + offsetZ,
    );
    onPlaceFurniture(state.activeRoom, furnitureId, pos, 0);
    onSelectFurniture(furnitureId);
  };

  return (
    <div className="decorate-panel">
      {selectedPlaced && selectedMeta && (
        <div className="decorate-selected-bar">
          <span>
            {selectedMeta.emoji} {selectedMeta.name} (тяни по комнате)
          </span>
          <div className="decorate-controls">
            {selectedMeta.placementType === 'floor' && (
              <button
                type="button"
                className="mini-btn"
                onClick={() =>
                  onPlaceFurniture(
                    selectedPlaced.roomId,
                    selectedPlaced.furnitureId,
                    { x: selectedPlaced.x, y: selectedPlaced.y, z: selectedPlaced.z },
                    selectedPlaced.rotationY + Math.PI / 4,
                  )
                }
              >
                🔄 Повернуть
              </button>
            )}
            <button
              type="button"
              className="mini-btn danger"
              onClick={() => {
                onRemoveFurniture(selectedPlaced.furnitureId);
                onSelectFurniture(null);
              }}
            >
              📦 Убрать
            </button>
          </div>
        </div>
      )}

      <div className="decorate-tabs">
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className={`tab-btn ${subTab === 'furniture' ? 'active' : ''}`}
            onClick={() => setSubTab('furniture')}
          >
            🪑 Мебель
          </button>
          <button
            type="button"
            className={`tab-btn ${subTab === 'wallpapers' ? 'active' : ''}`}
            onClick={() => setSubTab('wallpapers')}
          >
            🎨 Обои
          </button>
          <button
            type="button"
            className={`tab-btn ${subTab === 'floors' ? 'active' : ''}`}
            onClick={() => setSubTab('floors')}
          >
            🏠 Полы
          </button>
        </div>
        <button type="button" className="done-btn" onClick={onDone}>
          ✅ Готово
        </button>
      </div>

      <div className="tray-scroll">
        {subTab === 'furniture' && (
          <>
            {unlockedFurnitureItems.length === 0 ? (
              <button type="button" className="action-chip" onClick={onOpenShop}>
                <span className="chip-emoji">🛍️</span>
                <span>Купить мебель</span>
              </button>
            ) : (
              unlockedFurnitureItems.map((item) => {
                const placed = state.placedFurniture.find((f) => f.furnitureId === item.id);
                const inThisRoom = placed?.roomId === state.activeRoom;
                const statusLabel = inThisRoom
                  ? 'Убрать'
                  : placed
                    ? `В: ${ROOMS_META[placed.roomId].label}`
                    : 'Поставить';
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`action-chip ${inThisRoom ? 'equipped' : ''}`}
                    onClick={() => handleToggleFurniture(item.id)}
                  >
                    <span className="chip-emoji">{item.emoji}</span>
                    <span>{item.name}</span>
                    <span style={{ fontSize: 10, color: '#64748b' }}>{statusLabel}</span>
                  </button>
                );
              })
            )}
          </>
        )}

        {subTab === 'wallpapers' &&
          unlockedWallpapers.map((wp) => {
            const active = state.roomStyles[state.activeRoom].wallpaperId === wp.id;
            return (
              <button
                key={wp.id}
                type="button"
                className={`action-chip ${active ? 'equipped' : ''}`}
                onClick={() => onApplySurface(state.activeRoom, 'wallpaper', wp.id)}
              >
                <span className="chip-emoji">{wp.emoji}</span>
                <span>{wp.name}</span>
              </button>
            );
          })}

        {subTab === 'floors' &&
          unlockedFloors.map((fl) => {
            const active = state.roomStyles[state.activeRoom].floorId === fl.id;
            return (
              <button
                key={fl.id}
                type="button"
                className={`action-chip ${active ? 'equipped' : ''}`}
                onClick={() => onApplySurface(state.activeRoom, 'floor', fl.id)}
              >
                <span className="chip-emoji">{fl.emoji}</span>
                <span>{fl.name}</span>
              </button>
            );
          })}
      </div>
    </div>
  );
}
