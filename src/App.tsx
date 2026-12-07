import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionBar } from './components/ActionBar';
import { DecorateBar } from './components/DecorateBar';
import { HudBar } from './components/HudBar';
import { MiniGameOverlay } from './components/MiniGameOverlay';
import { PetSelectScreen } from './components/PetSelectScreen';
import { RoomNav } from './components/RoomNav';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { useGameState } from './state/useGameState';
import { ApartmentScene } from './three/ApartmentScene';
import type { RoomId } from './types/game';
import { soundManager } from './utils/sound';

export function App() {
  const {
    state,
    creditPopup,
    levelUpBanner,
    startNewGame,
    resetAllProgress,
    setActiveRoom,
    handleFeed,
    handleToggleSleep,
    handleUseToilet,
    handleCleanToilet,
    handlePetAvatar,
    handlePlayToy,
    handleCompleteMiniGame,
    handleBuyItem,
    handleEquipAccessory,
    handleApplySurface,
    handlePlaceFurniture,
    handleRemoveFurniture,
    toggleSound,
  } = useGameState();

  const [isChangingPet, setIsChangingPet] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isDecorating, setIsDecorating] = useState(false);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [eatingFoodId, setEatingFoodId] = useState<string | null>(null);
  const [playingToyId, setPlayingToyId] = useState<string | null>(null);
  const [ballThrowKey, setBallThrowKey] = useState(0);

  // Mini-game state
  const [miniGameActive, setMiniGameActive] = useState(false);
  const [miniGameTime, setMiniGameTime] = useState(20);
  const [miniGameScore, setMiniGameScore] = useState(0);
  const [miniGamePetX, setMiniGamePetX] = useState(0);
  const scoreRef = useRef(0);
  scoreRef.current = miniGameScore;

  const finishMiniGame = useCallback(() => {
    setMiniGameActive(false);
    handleCompleteMiniGame(scoreRef.current);
  }, [handleCompleteMiniGame]);

  useEffect(() => {
    if (!miniGameActive) return;
    const interval = window.setInterval(() => {
      setMiniGameTime((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          window.setTimeout(finishMiniGame, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [miniGameActive, finishMiniGame]);

  const startMiniGame = () => {
    setActiveRoom('living');
    setIsDecorating(false);
    setMiniGameScore(0);
    setMiniGameTime(20);
    setMiniGamePetX(0);
    setMiniGameActive(true);
  };

  const triggerFeed = (foodId: string) => {
    handleFeed(foodId);
    setEatingFoodId(foodId);
    window.setTimeout(() => setEatingFoodId((cur) => (cur === foodId ? null : cur)), 1500);
  };

  const triggerThrowBall = () => {
    setActiveRoom('living');
    handlePlayToy('ball');
    setPlayingToyId('ball');
    setBallThrowKey((k) => k + 1);
    window.setTimeout(() => setPlayingToyId((cur) => (cur === 'ball' ? null : cur)), 2800);
  };

  const triggerPlayToy = (toyId: string) => {
    handlePlayToy(toyId);
    setPlayingToyId(toyId);
    setBallThrowKey((k) => k + 1);
    window.setTimeout(() => setPlayingToyId((cur) => (cur === toyId ? null : cur)), 2600);
  };

  const handleStationTap = (roomId: RoomId) => {
    if (!state || isDecorating || miniGameActive) return;
    if (roomId !== state.activeRoom) {
      setActiveRoom(roomId);
      return;
    }
    if (roomId === 'kitchen') triggerFeed('basic_kibble');
    if (roomId === 'bedroom') handleToggleSleep(!state.isSleeping);
    if (roomId === 'bathroom') {
      if (state.toiletNeedsCleaning) handleCleanToilet();
      else handleUseToilet();
    }
  };

  if (!state || isChangingPet) {
    return (
      <div className="app-shell">
        <main className="phone-frame">
          <PetSelectScreen
            initialSpecies={state?.pet.species}
            initialColorId={state?.pet.colorId}
            initialName={state?.pet.name}
            isChangingPet={Boolean(state && isChangingPet)}
            onConfirm={(species, colorId, name) => {
              startNewGame(species, colorId, name);
              setIsChangingPet(false);
            }}
            onCancel={() => setIsChangingPet(false)}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <main className="phone-frame">
        <ApartmentScene
          state={state}
          isDecorating={isDecorating}
          selectedFurnitureId={selectedFurnitureId}
          onSelectFurniture={setSelectedFurnitureId}
          onMoveFurniture={handlePlaceFurniture}
          onPetTap={handlePetAvatar}
          onStationTap={handleStationTap}
          eatingFoodId={eatingFoodId}
          playingToyId={playingToyId}
          ballThrowKey={ballThrowKey}
          miniGameActive={miniGameActive}
          miniGamePetX={miniGamePetX}
          onMiniGameMovePetX={setMiniGamePetX}
          onMiniGameCatch={() => {
            soundManager.playCoin();
            setMiniGameScore((s) => s + 1);
          }}
        />

        {miniGameActive ? (
          <MiniGameOverlay
            timeLeft={miniGameTime}
            score={miniGameScore}
            onMoveLeft={() => setMiniGamePetX((x) => Math.max(-2.0, x - 0.65))}
            onMoveRight={() => setMiniGamePetX((x) => Math.min(2.0, x + 0.65))}
            onStopEarly={finishMiniGame}
          />
        ) : (
          <>
            <HudBar
              state={state}
              creditPopup={creditPopup}
              levelUpBanner={levelUpBanner}
              isDecorating={isDecorating}
              onJumpToRoom={(r) => {
                setIsDecorating(false);
                setActiveRoom(r);
              }}
              onOpenShop={() => setShowShop(true)}
              onToggleDecorate={() => {
                setIsDecorating((v) => !v);
                setSelectedFurnitureId(null);
              }}
              onToggleSound={toggleSound}
              onOpenSettings={() => setShowSettings(true)}
            />

            <div className="bottom-dock">
              {isDecorating ? (
                <DecorateBar
                  state={state}
                  selectedFurnitureId={selectedFurnitureId}
                  onSelectFurniture={setSelectedFurnitureId}
                  onApplySurface={handleApplySurface}
                  onPlaceFurniture={handlePlaceFurniture}
                  onRemoveFurniture={handleRemoveFurniture}
                  onOpenShop={() => {
                    setShowShop(true);
                  }}
                  onDone={() => {
                    setIsDecorating(false);
                    setSelectedFurnitureId(null);
                  }}
                />
              ) : (
                <ActionBar
                  state={state}
                  onFeed={triggerFeed}
                  onToggleSleep={handleToggleSleep}
                  onUseToilet={handleUseToilet}
                  onCleanToilet={handleCleanToilet}
                  onPetAvatar={handlePetAvatar}
                  onThrowBall={triggerThrowBall}
                  onPlayToy={triggerPlayToy}
                  onEquipAccessory={handleEquipAccessory}
                  onStartMiniGame={startMiniGame}
                  onOpenShop={() => setShowShop(true)}
                />
              )}
              <RoomNav
                activeRoom={state.activeRoom}
                onSelectRoom={(r) => {
                  setSelectedFurnitureId(null);
                  setActiveRoom(r);
                }}
              />
            </div>
          </>
        )}

        {showShop && (
          <ShopModal
            state={state}
            onBuy={handleBuyItem}
            onEquipAccessory={handleEquipAccessory}
            onClose={() => setShowShop(false)}
          />
        )}

        {showSettings && (
          <SettingsModal
            soundEnabled={state.soundEnabled}
            onToggleSound={toggleSound}
            onChangePet={() => {
              setShowSettings(false);
              setIsChangingPet(true);
            }}
            onResetAll={() => {
              setShowSettings(false);
              setIsDecorating(false);
              resetAllProgress();
            }}
            onClose={() => setShowSettings(false)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
