import { ACCESSORIES_CATALOG, FOOD_CATALOG, PETS_CATALOG, TOYS_CATALOG } from '../data/catalog';
import type { GameState } from '../types/game';

interface ActionBarProps {
  state: GameState;
  onFeed: (foodId: string) => void;
  onToggleSleep: (sleep: boolean) => void;
  onUseToilet: () => void;
  onCleanToilet: () => void;
  onPetAvatar: () => void;
  onThrowBall: () => void;
  onPlayToy: (toyId: string) => void;
  onEquipAccessory: (accessoryId: string) => void;
  onStartMiniGame: () => void;
  onOpenShop: () => void;
}

export function ActionBar({
  state,
  onFeed,
  onToggleSleep,
  onUseToilet,
  onCleanToilet,
  onPetAvatar,
  onThrowBall,
  onPlayToy,
  onEquipAccessory,
  onStartMiniGame,
  onOpenShop,
}: ActionBarProps) {
  const favFoodId = PETS_CATALOG[state.pet.species].favoriteFoodId;

  if (state.activeRoom === 'kitchen') {
    const availableFoods = FOOD_CATALOG.filter(
      (f) => f.price === 0 || (state.inventory.foodCounts[f.id] ?? 0) > 0,
    );

    return (
      <div className="action-tray">
        <div className="tray-scroll">
          {availableFoods.map((food) => {
            const count = state.inventory.foodCounts[food.id] ?? 0;
            const isFav = food.id === favFoodId;
            return (
              <button
                key={food.id}
                type="button"
                className="action-chip"
                onClick={() => onFeed(food.id)}
              >
                {isFav && <span className="fav-badge">★</span>}
                {food.price > 0 && <span className="chip-badge">×{count}</span>}
                <span className="chip-emoji">{food.emoji}</span>
                <span>{food.name}</span>
              </button>
            );
          })}
          <button type="button" className="action-chip" onClick={onOpenShop}>
            <span className="chip-emoji">🛍️</span>
            <span>Купить еду</span>
          </button>
        </div>
      </div>
    );
  }

  if (state.activeRoom === 'bedroom') {
    return (
      <div className="action-tray">
        <button
          type="button"
          className="action-chip primary"
          onClick={() => onToggleSleep(!state.isSleeping)}
        >
          <span>{state.isSleeping ? '☀️ Разбудить' : '🌙 Уложить спать'}</span>
        </button>
      </div>
    );
  }

  if (state.activeRoom === 'bathroom') {
    return (
      <div className="action-tray">
        {state.toiletNeedsCleaning ? (
          <button type="button" className="action-chip clean-btn" onClick={onCleanToilet}>
            <span>✨ Убрать и смыть! (+15)</span>
          </button>
        ) : (
          <button type="button" className="action-chip primary" onClick={onUseToilet}>
            <span>✨ Сходить в туалет</span>
          </button>
        )}
      </div>
    );
  }

  // Living room
  const unlockedToys = TOYS_CATALOG.filter((t) => state.inventory.unlockedToys.includes(t.id));
  const unlockedAccs = ACCESSORIES_CATALOG.filter((a) =>
    state.inventory.unlockedAccessories.includes(a.id),
  );

  return (
    <div className="action-tray">
      <div className="tray-scroll">
        <button type="button" className="action-chip ball-btn" onClick={onThrowBall}>
          <span className="chip-emoji">⚽</span>
          <span>Бросить мяч!</span>
        </button>
        <button type="button" className="action-chip" onClick={onPetAvatar}>
          <span className="chip-emoji">💖</span>
          <span>Погладить</span>
        </button>
        <button type="button" className="action-chip game-btn" onClick={onStartMiniGame}>
          <span className="chip-emoji">⭐</span>
          <span>Мини-игра!</span>
        </button>
        {unlockedToys.map((toy) => (
          <button
            key={toy.id}
            type="button"
            className="action-chip"
            onClick={() => onPlayToy(toy.id)}
          >
            <span className="chip-emoji">{toy.emoji}</span>
            <span>{toy.name}</span>
          </button>
        ))}
        {unlockedAccs.map((acc) => {
          const equipped = state.pet.equippedAccessories.includes(acc.id);
          return (
            <button
              key={acc.id}
              type="button"
              className={`action-chip ${equipped ? 'equipped' : ''}`}
              onClick={() => onEquipAccessory(acc.id)}
            >
              <span className="chip-emoji">{acc.emoji}</span>
              <span>{equipped ? 'Снять' : 'Надеть'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
