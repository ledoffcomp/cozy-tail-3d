import { describe, it, expect } from 'vitest';
import { computePetPose, getAccessoryAttachment } from '../petAnimations';
import type { PetMoodState, PetSpecies } from '../../types/game';

describe('petAnimations', () => {
  it('computes finite pose values for all mood states', () => {
    const moods: PetMoodState[] = ['happy', 'hungry', 'sleepy', 'bored', 'needsToilet'];
    moods.forEach((mood) => {
      const pose = computePetPose(2.5, mood, { isSleeping: mood === 'sleepy', isEating: false, isPlaying: false });
      expect(Number.isFinite(pose.bobY)).toBe(true);
      expect(Number.isFinite(pose.headPitch)).toBe(true);
      expect(Number.isFinite(pose.tailWag)).toBe(true);
      expect(Number.isFinite(pose.eyelidScale)).toBe(true);
      expect(pose.eyelidScale).toBeGreaterThanOrEqual(0);
      expect(pose.eyelidScale).toBeLessThanOrEqual(1);
    });
  });

  it('closes eyelids while sleeping and leans head down while eating', () => {
    const sleepPose = computePetPose(1.0, 'sleepy', { isSleeping: true, isEating: false, isPlaying: false });
    expect(sleepPose.eyelidScale).toBeGreaterThan(0.8);

    const eatPose = computePetPose(0.5, 'hungry', { isSleeping: false, isEating: true, isPlaying: false });
    expect(eatPose.headPitch).toBeGreaterThan(0.15);
  });

  it('provides attachment transforms for every species', () => {
    const speciesList: PetSpecies[] = ['cat', 'dog', 'parrot', 'rabbit', 'hamster'];
    speciesList.forEach((s) => {
      const head = getAccessoryAttachment(s, 'head');
      const eyes = getAccessoryAttachment(s, 'eyes');
      const neck = getAccessoryAttachment(s, 'neck');
      expect(head.position).toHaveLength(3);
      expect(eyes.position).toHaveLength(3);
      expect(neck.position).toHaveLength(3);
    });
  });
});
