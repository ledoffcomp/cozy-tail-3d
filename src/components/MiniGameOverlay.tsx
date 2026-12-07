interface MiniGameOverlayProps {
  timeLeft: number;
  score: number;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onStopEarly: () => void;
}

export function MiniGameOverlay({
  timeLeft,
  score,
  onMoveLeft,
  onMoveRight,
  onStopEarly,
}: MiniGameOverlayProps) {
  return (
    <>
      <div className="minigame-hud">
        <span>⏱️ {timeLeft} сек</span>
        <span>⭐ Поймано: {score}</span>
        <button type="button" className="close-btn" onClick={onStopEarly} aria-label="Завершить игру">
          ✕
        </button>
      </div>

      <div className="minigame-controls">
        <button type="button" className="move-btn" onClick={onMoveLeft}>
          ◀️ Влево
        </button>
        <button type="button" className="move-btn" onClick={onMoveRight}>
          Вправо ▶️
        </button>
      </div>
    </>
  );
}
