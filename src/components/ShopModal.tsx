import { useState } from 'react';
import {
  ACCESSORIES_CATALOG,
  FLOORS_CATALOG,
  FOOD_CATALOG,
  FURNITURE_CATALOG,
  TOYS_CATALOG,
  WALLPAPERS_CATALOG,
} from '../data/catalog';
import type { GameState, ShopCategory } from '../types/game';

interface ShopModalProps {
  state: GameState;
  onBuy: (category: ShopCategory, itemId: string) => boolean;
  onEquipAccessory: (accessoryId: string) => void;
  onClose: () => void;
}

export function ShopModal({ state, onBuy, onEquipAccessory, onClose }: ShopModalProps) {
  const [tab, setTab] = useState<ShopCategory>('food');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Магазин">
        <div className="modal-header">
          <h2 className="modal-title">🛍️ Магазин</h2>
          <div className="credits-badge">💰 {state.credits}</div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>

        <div className="tabs-row">
          <button
            type="button"
            className={`tab-btn ${tab === 'food' ? 'active' : ''}`}
            onClick={() => setTab('food')}
          >
            🍎 Еда
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'toys' ? 'active' : ''}`}
            onClick={() => setTab('toys')}
          >
            🎾 Игры
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'accessories' ? 'active' : ''}`}
            onClick={() => setTab('accessories')}
          >
            🎀 Наряды
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'home' ? 'active' : ''}`}
            onClick={() => setTab('home')}
          >
            🏠 Дом
          </button>
        </div>

        <div className="shop-list">
          {tab === 'food' &&
            FOOD_CATALOG.filter((f) => f.price > 0).map((food) => {
              const count = state.inventory.foodCounts[food.id] ?? 0;
              return (
                <div key={food.id} className="shop-item">
                  <div className="shop-item-info">
                    <span className="shop-item-emoji">{food.emoji}</span>
                    <div>
                      <div className="shop-item-name">{food.name}</div>
                      <div className="shop-item-sub">
                        +{food.hungerRestore}% сытости · В запасе: {count}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="buy-btn"
                    disabled={state.credits < food.price}
                    onClick={() => onBuy('food', food.id)}
                  >
                    {food.price} 💰
                  </button>
                </div>
              );
            })}

          {tab === 'toys' &&
            TOYS_CATALOG.map((toy) => {
              const owned = state.inventory.unlockedToys.includes(toy.id);
              return (
                <div key={toy.id} className="shop-item">
                  <div className="shop-item-info">
                    <span className="shop-item-emoji">{toy.emoji}</span>
                    <div>
                      <div className="shop-item-name">{toy.name}</div>
                      <div className="shop-item-sub">+{toy.moodRestore}% настроения</div>
                    </div>
                  </div>
                  {owned ? (
                    <span className="owned-tag">Куплено ✓</span>
                  ) : (
                    <button
                      type="button"
                      className="buy-btn"
                      disabled={state.credits < toy.price}
                      onClick={() => onBuy('toys', toy.id)}
                    >
                      {toy.price} 💰
                    </button>
                  )}
                </div>
              );
            })}

          {tab === 'accessories' &&
            ACCESSORIES_CATALOG.map((acc) => {
              const owned = state.inventory.unlockedAccessories.includes(acc.id);
              const equipped = state.pet.equippedAccessories.includes(acc.id);
              return (
                <div key={acc.id} className="shop-item">
                  <div className="shop-item-info">
                    <span className="shop-item-emoji">{acc.emoji}</span>
                    <div>
                      <div className="shop-item-name">{acc.name}</div>
                      <div className="shop-item-sub">3D-украшение для питомца</div>
                    </div>
                  </div>
                  {owned ? (
                    <button
                      type="button"
                      className="buy-btn"
                      style={{ background: equipped ? '#3a86ff' : '#2ec4b6' }}
                      onClick={() => onEquipAccessory(acc.id)}
                    >
                      {equipped ? 'Снять' : 'Надеть'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="buy-btn"
                      disabled={state.credits < acc.price}
                      onClick={() => onBuy('accessories', acc.id)}
                    >
                      {acc.price} 💰
                    </button>
                  )}
                </div>
              );
            })}

          {tab === 'home' && (
            <>
              <div className="shop-section-label">3D-Мебель и уют</div>
              {FURNITURE_CATALOG.map((item) => {
                const owned = state.inventory.unlockedFurniture.includes(item.id);
                return (
                  <div key={item.id} className="shop-item">
                    <div className="shop-item-info">
                      <span className="shop-item-emoji">{item.emoji}</span>
                      <div>
                        <div className="shop-item-name">{item.name}</div>
                        <div className="shop-item-sub">
                          {item.placementType === 'wall' ? 'На стену' : 'На пол'}
                        </div>
                      </div>
                    </div>
                    {owned ? (
                      <span className="owned-tag">Куплено ✓</span>
                    ) : (
                      <button
                        type="button"
                        className="buy-btn"
                        disabled={state.credits < item.price}
                        onClick={() => onBuy('home', item.id)}
                      >
                        {item.price} 💰
                      </button>
                    )}
                  </div>
                );
              })}

              <div className="shop-section-label">Обои для комнат</div>
              {WALLPAPERS_CATALOG.map((wp) => {
                const owned = state.inventory.unlockedWallpapers.includes(wp.id);
                return (
                  <div key={wp.id} className="shop-item">
                    <div className="shop-item-info">
                      <span className="shop-item-emoji">{wp.emoji}</span>
                      <div>
                        <div className="shop-item-name">{wp.name}</div>
                        <div className="shop-item-sub">Для любой комнаты</div>
                      </div>
                    </div>
                    {owned ? (
                      <span className="owned-tag">Куплено ✓</span>
                    ) : (
                      <button
                        type="button"
                        className="buy-btn"
                        disabled={state.credits < wp.price}
                        onClick={() => onBuy('home', wp.id)}
                      >
                        {wp.price} 💰
                      </button>
                    )}
                  </div>
                );
              })}

              <div className="shop-section-label">Полы для комнат</div>
              {FLOORS_CATALOG.map((fl) => {
                const owned = state.inventory.unlockedFloors.includes(fl.id);
                return (
                  <div key={fl.id} className="shop-item">
                    <div className="shop-item-info">
                      <span className="shop-item-emoji">{fl.emoji}</span>
                      <div>
                        <div className="shop-item-name">{fl.name}</div>
                        <div className="shop-item-sub">Для любой комнаты</div>
                      </div>
                    </div>
                    {owned ? (
                      <span className="owned-tag">Куплено ✓</span>
                    ) : (
                      <button
                        type="button"
                        className="buy-btn"
                        disabled={state.credits < fl.price}
                        onClick={() => onBuy('home', fl.id)}
                      >
                        {fl.price} 💰
                      </button>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
