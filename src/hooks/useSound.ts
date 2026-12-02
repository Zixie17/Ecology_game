import { useCallback, useEffect, useRef, useState } from 'react';
import { isSoundMuted, setSoundMuted } from '../lib/storage';

export type SoundEffect = 'click' | 'correct' | 'wrong' | 'combo' | 'lifeLost' | 'gameover';

let sharedAudioCtx: AudioContext | null = null;
let userUnlockedAudio = false;

export function unlockAudioFromGesture(): void {
  userUnlockedAudio = true;
  if (typeof window === 'undefined') return;
  if (!sharedAudioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
}

function triggerErrorVibration(pattern: number | number[]): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
    .userActivation;
  if (activation && !activation.hasBeenActive) return;
  if (!activation && !userUnlockedAudio) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Игнорируем отказ вибрации в окружении без поддержки
  }
}

export function playToneEffect(effect: SoundEffect, muted: boolean): void {
  if (muted) return;
  unlockAudioFromGesture();
  if (!userUnlockedAudio || !sharedAudioCtx) return;

  const ctx = sharedAudioCtx;
  const now = ctx.currentTime;
  const playNote = (
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.11,
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(volume, now + startOffset + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  switch (effect) {
    case 'click':
      playNote(560, 0, 0.055, 'triangle', 0.075);
      break;
    case 'correct':
      playNote(523.25, 0, 0.09, 'sine', 0.11);
      playNote(659.25, 0.065, 0.14, 'sine', 0.11);
      break;
    case 'combo':
      playNote(587.33, 0, 0.08, 'triangle', 0.11);
      playNote(783.99, 0.06, 0.09, 'triangle', 0.11);
      playNote(1046.5, 0.12, 0.18, 'triangle', 0.12);
      break;
    case 'wrong':
      playNote(220, 0, 0.13, 'sawtooth', 0.075);
      playNote(165, 0.085, 0.18, 'sawtooth', 0.075);
      triggerErrorVibration(90);
      break;
    case 'lifeLost':
      playNote(310, 0, 0.1, 'triangle', 0.095);
      playNote(215, 0.09, 0.16, 'triangle', 0.095);
      playNote(150, 0.2, 0.22, 'sine', 0.09);
      triggerErrorVibration([70, 40, 90]);
      break;
    case 'gameover':
      playNote(523.25, 0, 0.12, 'sine', 0.11);
      playNote(440, 0.11, 0.12, 'sine', 0.11);
      playNote(392, 0.22, 0.25, 'sine', 0.11);
      break;
  }
}

export function useSound() {
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onFirstGesture = () => {
      if (!mutedRef.current) {
        unlockAudioFromGesture();
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      if (!next) {
        playToneEffect('click', false);
      }
      return next;
    });
  }, []);

  const play = useCallback((effect: SoundEffect) => {
    playToneEffect(effect, mutedRef.current);
  }, []);

  return { muted, toggleMute, play };
}
