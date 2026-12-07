import { useState } from 'react';

interface SettingsModalProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onChangePet: () => void;
  onResetAll: () => void;
  onClose: () => void;
}

export function SettingsModal({
  soundEnabled,
  onToggleSound,
  onChangePet,
  onResetAll,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Настройки">
        <div className="modal-header">
          <h2 className="modal-title">⚙️ Настройки</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>

        <button type="button" className="secondary-btn" onClick={onToggleSound}>
          {soundEnabled ? '🔊 Звук: Включён' : '🔇 Звук: Выключен'}
        </button>

        <button type="button" className="cta-btn" onClick={onChangePet}>
          🐾 Выбрать другого питомца
        </button>
        <div className="pet-desc">Квартира, купленная мебель и кредиты сохранятся!</div>

        {!confirmReset ? (
          <button
            type="button"
            className="danger-btn"
            onClick={() => setConfirmReset(true)}
          >
            🗑️ Начать всё заново (сброс)
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="danger-btn" style={{ flex: 1 }} onClick={onResetAll}>
              Точно сбросить всё!
            </button>
            <button
              type="button"
              className="secondary-btn"
              style={{ flex: 1 }}
              onClick={() => setConfirmReset(false)}
            >
              Отмена
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
