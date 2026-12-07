import { PETS_CATALOG } from '../data/catalog';
import { XP_PER_LEVEL } from '../state/gameEngine';
import type { GameState, NeedKey, RoomId } from '../types/game';
import { CoinIcon, DecorIcon, NeedIcon, SettingsIcon, ShopIcon, SoundIcon } from './GameIcons';

interface HudBarProps {
  state: GameState;
  creditPopup: { id: number; amount: number } | null;
  levelUpBanner: { id: number; level: number } | null;
  isDecorating: boolean;
  onJumpToRoom: (roomId: RoomId) => void;
  onOpenShop: () => void;
  onToggleDecorate: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
}

const NEED_ITEMS: Array<{ key: NeedKey; label: string; room: RoomId }> = [
  { key: 'hunger', label: 'Еда', room: 'kitchen' },
  { key: 'energy', label: 'Сон', room: 'bedroom' },
  { key: 'mood', label: 'Игры', room: 'living' },
  { key: 'toilet', label: 'Туалет', room: 'bathroom' },
];

function getNeedColor(value: number): string {
  if (value >= 60) return '#2ec4b6';
  if (value >= 35) return '#ffbe0b';
  return '#ff4d6d';
}

export function HudBar({
  state,
  creditPopup,
  levelUpBanner,
  isDecorating,
  onJumpToRoom,
  onOpenShop,
  onToggleDecorate,
  onToggleSound,
  onOpenSettings,
}: HudBarProps) {
  const petMeta = PETS_CATALOG[state.pet.species];
  const xpPct = Math.min(100, Math.round(((state.pet.xp ?? 0) / XP_PER_LEVEL) * 100));
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;

  return (
    <header className="hud-layer">
      <div className="hud-top-row">
        <div className="pet-badge">
          <span className="pet-badge-emoji">{petMeta.emoji}</span>
          <div className="pet-badge-text">
            <div className="pet-name-line">
              <span>{state.pet.name}</span>
              <span className="lvl-pill">Ур.{state.pet.level ?? 1}</span>
            </div>
            <div className="xp-track" title={`Опыт: ${state.pet.xp ?? 0}/${XP_PER_LEVEL}`}>
              <div className="xp-fill" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>

        <div className="credits-badge" aria-label="Кредиты">
          <CoinIcon size={20} />
          <span>{state.credits}</span>
          {creditPopup && (
            <span key={creditPopup.id} className="credit-popup">
              +{creditPopup.amount}
            </span>
          )}
        </div>

        <div className="hud-actions">
          <button type="button" className="icon-btn" onClick={onOpenShop} title="Магазин" aria-label="Магазин">
            <ShopIcon size={21} />
          </button>
          <button
            type="button"
            className={`icon-btn ${isDecorating ? 'active' : ''}`}
            onClick={onToggleDecorate}
            title="Обстановка"
            aria-label="Обстановка"
          >
            <DecorIcon size={21} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSound}
            title={state.soundEnabled ? 'Выключить звук' : 'Включить звук'}
            aria-label="Звук"
          >
            <SoundIcon enabled={state.soundEnabled} size={20} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            title="Настройки"
            aria-label="Настройки"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </div>

      {/* Modern Circular Need Rings (Talking Tom / Nintendo style) */}
      <div className="needs-row">
        {NEED_ITEMS.map((item) => {
          const val = Math.round(state.pet.needs[item.key]);
          const urgent = val < 40 || (item.key === 'toilet' && state.toiletNeedsCleaning);
          const color = getNeedColor(val);
          const dashOffset = ringCircumference * (1 - val / 100);
          return (
            <button
              key={item.key}
              type="button"
              className={`need-ring-btn ${urgent ? 'urgent' : ''}`}
              onClick={() => onJumpToRoom(item.room)}
              title={`${item.label}: ${val}%`}
              aria-label={`${item.label} ${val}%`}
            >
              <div className="ring-wrap">
                <svg width="46" height="46" viewBox="0 0 46 46" className="ring-svg">
                  <circle cx="23" cy="23" r={ringRadius} fill="#ffffff" stroke="#e2e8f0" strokeWidth="4.5" />
                  <circle
                    cx="23"
                    cy="23"
                    r={ringRadius}
                    fill="none"
                    stroke={color}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 23 23)"
                  />
                </svg>
                <div className="ring-icon">
                  <NeedIcon need={item.key} size={20} />
                </div>
              </div>
              <span className="need-pct">{val}%</span>
            </button>
          );
        })}
      </div>

      {levelUpBanner && (
        <div key={levelUpBanner.id} className="levelup-banner" role="status">
          <span>★ УРОВЕНЬ {levelUpBanner.level}! +50 кредитов! ★</span>
        </div>
      )}
    </header>
  );
}
