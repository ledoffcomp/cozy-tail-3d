import type { PetMoodState, PetSpecies } from '../types/game';

export interface PetPose {
  bobY: number;
  bodyScaleY: number;
  headPitch: number;
  headRoll: number;
  tailWag: number;
  wingFlap: number;
  eyelidScale: number;
  hopY: number;
}

export interface PetPoseFlags {
  isSleeping: boolean;
  isEating: boolean;
  isPlaying: boolean;
}

export function computePetPose(
  time: number,
  mood: PetMoodState,
  flags: PetPoseFlags,
): PetPose {
  // Periodic blink every ~3.4 seconds
  const blinkCycle = time % 3.4;
  const naturalBlink = blinkCycle > 3.24 ? Math.sin(((blinkCycle - 3.24) / 0.16) * Math.PI) : 0;

  if (flags.isSleeping) {
    return {
      bobY: Math.sin(time * 1.4) * 0.015 - 0.1,
      bodyScaleY: 0.92 + Math.sin(time * 1.4) * 0.025,
      headPitch: 0.22,
      headRoll: 0.12,
      tailWag: Math.sin(time * 0.8) * 0.08,
      wingFlap: 0.05,
      eyelidScale: 0.96,
      hopY: 0,
    };
  }

  if (flags.isEating) {
    const chew = Math.abs(Math.sin(time * 9));
    return {
      bobY: chew * 0.04,
      bodyScaleY: 1 + chew * 0.03,
      headPitch: 0.28 + Math.sin(time * 10) * 0.12,
      headRoll: 0,
      tailWag: Math.sin(time * 8) * 0.35,
      wingFlap: chew * 0.2,
      eyelidScale: Math.max(naturalBlink, 0.2),
      hopY: 0,
    };
  }

  if (flags.isPlaying) {
    const bounce = Math.abs(Math.sin(time * 6.5));
    return {
      bobY: 0.03,
      bodyScaleY: 0.95 + bounce * 0.1,
      headPitch: -0.08,
      headRoll: Math.sin(time * 5) * 0.14,
      tailWag: Math.sin(time * 12) * 0.55,
      wingFlap: Math.sin(time * 12) * 0.55,
      eyelidScale: naturalBlink,
      hopY: bounce * 0.26,
    };
  }

  if (mood === 'hungry') {
    return {
      bobY: Math.sin(time * 1.8) * 0.015,
      bodyScaleY: 0.98,
      headPitch: 0.14,
      headRoll: Math.sin(time * 1.5) * 0.08,
      tailWag: Math.sin(time * 1.6) * 0.1,
      wingFlap: 0.05,
      eyelidScale: Math.max(naturalBlink, 0.28),
      hopY: 0,
    };
  }

  if (mood === 'sleepy') {
    return {
      bobY: Math.sin(time * 1.3) * 0.012,
      bodyScaleY: 0.96 + Math.sin(time * 1.3) * 0.015,
      headPitch: 0.16 + Math.sin(time * 0.9) * 0.05,
      headRoll: 0.09,
      tailWag: Math.sin(time * 1.1) * 0.06,
      wingFlap: 0.04,
      eyelidScale: Math.max(naturalBlink, 0.58),
      hopY: 0,
    };
  }

  if (mood === 'needsToilet') {
    return {
      bobY: Math.abs(Math.sin(time * 7)) * 0.03,
      bodyScaleY: 0.97,
      headPitch: 0.06,
      headRoll: Math.sin(time * 8) * 0.12,
      tailWag: Math.sin(time * 7) * 0.25,
      wingFlap: Math.sin(time * 6) * 0.2,
      eyelidScale: naturalBlink,
      hopY: Math.abs(Math.sin(time * 7)) * 0.05,
    };
  }

  if (mood === 'bored') {
    return {
      bobY: Math.sin(time * 1.6) * 0.015,
      bodyScaleY: 0.98,
      headPitch: 0.08,
      headRoll: Math.sin(time * 1.2) * 0.1,
      tailWag: Math.sin(time * 1.8) * 0.12,
      wingFlap: 0.08,
      eyelidScale: Math.max(naturalBlink, 0.2),
      hopY: 0,
    };
  }

  // Happy default
  return {
    bobY: Math.sin(time * 3) * 0.025,
    bodyScaleY: 1 + Math.sin(time * 3) * 0.025,
    headPitch: Math.sin(time * 2) * 0.04,
    headRoll: Math.sin(time * 1.7) * 0.05,
    tailWag: Math.sin(time * 6) * 0.35,
    wingFlap: Math.sin(time * 4) * 0.15,
    eyelidScale: naturalBlink,
    hopY: Math.max(0, Math.sin(time * 2.8)) * 0.04,
  };
}

export interface AttachmentTransform {
  position: [number, number, number];
  scale: number;
}

export function getAccessoryAttachment(
  species: PetSpecies,
  slot: 'head' | 'eyes' | 'neck',
): AttachmentTransform {
  if (species === 'parrot') {
    if (slot === 'head') return { position: [0, 0.37, 0.02], scale: 0.78 };
    if (slot === 'eyes') return { position: [0, 0.08, 0.29], scale: 0.8 };
    return { position: [0, -0.25, 0.08], scale: 0.85 };
  }
  if (species === 'rabbit') {
    if (slot === 'head') return { position: [0, 0.34, 0.08], scale: 0.85 };
    if (slot === 'eyes') return { position: [0, 0.05, 0.33], scale: 0.92 };
    return { position: [0, -0.29, 0.06], scale: 0.92 };
  }
  if (species === 'hamster') {
    if (slot === 'head') return { position: [0, 0.35, 0.04], scale: 0.92 };
    if (slot === 'eyes') return { position: [0, 0.05, 0.35], scale: 0.98 };
    return { position: [0, -0.32, 0.06], scale: 1.05 };
  }
  if (species === 'dog') {
    if (slot === 'head') return { position: [0, 0.36, 0.03], scale: 0.95 };
    if (slot === 'eyes') return { position: [0, 0.06, 0.34], scale: 0.96 };
    return { position: [0, -0.29, 0.07], scale: 0.98 };
  }
  // cat
  if (slot === 'head') return { position: [0, 0.35, 0.03], scale: 0.92 };
  if (slot === 'eyes') return { position: [0, 0.05, 0.33], scale: 0.94 };
  return { position: [0, -0.29, 0.06], scale: 0.95 };
}
