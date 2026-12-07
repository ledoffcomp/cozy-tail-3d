import { useCallback, useEffect, useState } from 'react';
import type { PetSpecies, RoomId, ShopCategory, GameState } from '../types/game';
import {
  STORAGE_KEY,
  applyRoomSurface,
  applyTimeDecay,
  buyItem,
  cleanToilet,
  completeMiniGame,
  createInitialGameState,
  deserializeState,
  equipAccessory,
  feedPet,
  petAvatar,
  placeOrMoveFurniture,
  playWithToy,
  removeFurniture,
  serializeState,
  switchPetKeepingHouse,
  toggleSleep,
  useToilet,
} from './gameEngine';
import { soundManager } from '../utils/sound';

export function useGameState() {
  const [state, setState] = useState<GameState | null>(() => {
    const saved = deserializeState(localStorage.getItem(STORAGE_KEY));
    if (!saved) return null;
    const now = Date.now();
    const elapsed = now - (saved.lastTickAt || now);
    return applyTimeDecay(saved, elapsed, now);
  });

  const [creditPopup, setCreditPopup] = useState<{ id: number; amount: number } | null>(null);
  const [levelUpBanner, setLevelUpBanner] = useState<{ id: number; level: number } | null>(null);

  const notifyCredits = useCallback((amount: number) => {
    if (amount > 0) {
      setCreditPopup({ id: Date.now() + Math.random(), amount });
      soundManager.playCoin();
    }
  }, []);

  const notifyActionResult = useCallback(
    (res: { state: GameState; creditsEarned: number; leveledUp?: boolean }) => {
      if (res.creditsEarned > 0) notifyCredits(res.creditsEarned);
      if (res.leveledUp) {
        soundManager.playLevelUp();
        const id = Date.now() + Math.random();
        setLevelUpBanner({ id, level: res.state.pet.level });
        window.setTimeout(() => {
          setLevelUpBanner((cur) => (cur?.id === id ? null : cur));
        }, 2800);
      }
    },
    [notifyCredits],
  );

  useEffect(() => {
    if (!state) return;
    soundManager.setEnabled(state.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, serializeState(state));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [state]);

  useEffect(() => {
    if (!state) return;
    const timer = window.setInterval(() => {
      setState((prev) => {
        if (!prev) return prev;
        const now = Date.now();
        const elapsed = now - prev.lastTickAt;
        const next = applyTimeDecay(prev, elapsed, now);
        // Auto-wake if energy reaches 100 while sleeping
        if (next.isSleeping && next.pet.needs.energy >= 100) {
          const woken = toggleSleep(next, false);
          if (woken.creditsEarned > 0) {
            window.setTimeout(() => notifyCredits(woken.creditsEarned), 0);
          }
          return woken.state;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [Boolean(state), notifyCredits]);

  const startNewGame = useCallback((species: PetSpecies, colorId: string, name: string) => {
    soundManager.playPop();
    setState((prev) => {
      if (prev) {
        return switchPetKeepingHouse(prev, species, colorId, name);
      }
      return createInitialGameState(species, colorId, name, Date.now());
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(null);
  }, []);

  const setActiveRoom = useCallback((roomId: RoomId) => {
    soundManager.playStep();
    setState((prev) => {
      if (!prev) return prev;
      if (prev.isSleeping && roomId !== 'bedroom') {
        const woken = toggleSleep(prev, false);
        if (woken.creditsEarned > 0) notifyCredits(woken.creditsEarned);
        return { ...woken.state, activeRoom: roomId };
      }
      return { ...prev, activeRoom: roomId };
    });
  }, [notifyCredits]);

  const handleFeed = useCallback((foodId: string) => {
    soundManager.playEat();
    setState((prev) => {
      if (!prev) return prev;
      const res = feedPet(prev, foodId);
      notifyActionResult(res);
      return res.state;
    });
  }, [notifyActionResult]);

  const handleToggleSleep = useCallback((sleep: boolean) => {
    soundManager.playSleep();
    setState((prev) => {
      if (!prev) return prev;
      if (sleep) return toggleSleep(prev, true);
      const res = toggleSleep(prev, false);
      notifyActionResult(res);
      return res.state;
    });
  }, [notifyActionResult]);

  const handleUseToilet = useCallback(() => {
    soundManager.playPop();
    setState((prev) => (prev ? useToilet(prev) : prev));
  }, []);

  const handleCleanToilet = useCallback(() => {
    soundManager.playBubble();
    setState((prev) => {
      if (!prev) return prev;
      const res = cleanToilet(prev);
      notifyActionResult(res);
      return res.state;
    });
  }, [notifyActionResult]);

  const handlePetAvatar = useCallback(() => {
    soundManager.playHappy();
    setState((prev) => {
      if (!prev) return prev;
      const res = petAvatar(prev, Date.now());
      notifyActionResult(res);
      return res.state;
    });
  }, [notifyActionResult]);

  const handlePlayToy = useCallback((toyId: string) => {
    soundManager.playHappy();
    setState((prev) => {
      if (!prev) return prev;
      const res = playWithToy(prev, toyId);
      notifyActionResult(res);
      return res.state;
    });
  }, [notifyActionResult]);

  const handleCompleteMiniGame = useCallback((score: number) => {
    soundManager.playHappy();
    setState((prev) => {
      if (!prev) return prev;
      const res = completeMiniGame(prev, score);
      notifyActionResult(res);
      return res.state;
    });
  }, [notifyActionResult]);

  const handleBuyItem = useCallback((category: ShopCategory, itemId: string): boolean => {
    let ok = false;
    setState((prev) => {
      if (!prev) return prev;
      const res = buyItem(prev, category, itemId);
      ok = res.purchased;
      if (res.purchased) soundManager.playCoin();
      return res.state;
    });
    return ok;
  }, []);

  const handleEquipAccessory = useCallback((accessoryId: string) => {
    soundManager.playPop();
    setState((prev) => (prev ? equipAccessory(prev, accessoryId) : prev));
  }, []);

  const handleApplySurface = useCallback(
    (roomId: RoomId, surfaceType: 'wallpaper' | 'floor', itemId: string) => {
      soundManager.playPop();
      setState((prev) => (prev ? applyRoomSurface(prev, roomId, surfaceType, itemId) : prev));
    },
    [],
  );

  const handlePlaceFurniture = useCallback(
    (roomId: RoomId, furnitureId: string, position: { x: number; y: number; z: number }, rotationY: number) => {
      setState((prev) => (prev ? placeOrMoveFurniture(prev, roomId, furnitureId, position, rotationY) : prev));
    },
    [],
  );

  const handleRemoveFurniture = useCallback((furnitureId: string) => {
    soundManager.playPop();
    setState((prev) => (prev ? removeFurniture(prev, furnitureId) : prev));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      if (!prev) return prev;
      const nextEnabled = !prev.soundEnabled;
      soundManager.setEnabled(nextEnabled);
      if (nextEnabled) soundManager.playPop();
      return { ...prev, soundEnabled: nextEnabled };
    });
  }, []);

  return {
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
  };
}
