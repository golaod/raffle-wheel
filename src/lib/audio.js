import { spinEase, timeFractionForProgress } from './spinMath.js';

let audioCtx = null;
function ensureAudio() {
  if (audioCtx) return audioCtx;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    audioCtx = null;
  }
  return audioCtx;
}

// Ticks bunch up in time near the start of a spin (equal angular steps land
// closer together while the wheel is still fast), so their decay tails
// overlap and sum louder there than near the end. Routing them through a
// compressor flattens that back toward one consistent level.
let tickBus = null;
function ensureTickBus(ac) {
  if (tickBus) return tickBus;
  tickBus = ac.createDynamicsCompressor();
  tickBus.threshold.setValueAtTime(-30, ac.currentTime);
  tickBus.knee.setValueAtTime(10, ac.currentTime);
  tickBus.ratio.setValueAtTime(12, ac.currentTime);
  tickBus.attack.setValueAtTime(0.002, ac.currentTime);
  tickBus.release.setValueAtTime(0.08, ac.currentTime);
  tickBus.connect(ac.destination);
  return tickBus;
}

function blip(ac, { at, type, freq, gain, decay, destination }) {
  if (gain <= 0) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(Math.max(0.0001, gain), at);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  osc.connect(amp).connect(destination || ac.destination);
  osc.start(at);
  osc.stop(at + decay + 0.02);
}

function playCustom(dataUrl, volume) {
  if (!dataUrl) return;
  const audio = new Audio(dataUrl);
  audio.volume = Math.max(0, Math.min(1, volume));
  audio.play().catch(() => {});
}

const SPIN_VOICES = {
  tick: { type: 'square', freq: 1200, decay: 0.05, gain: 0.1 },
  click: { type: 'triangle', freq: 2400, decay: 0.025, gain: 0.09 },
  beep: { type: 'sine', freq: 880, decay: 0.07, gain: 0.09 }
};

const WIN_VOICES = {
  chime: { type: 'triangle', notes: [[523.25, 0], [659.25, 0.12], [783.99, 0.24]], decay: 0.5 },
  fanfare: {
    type: 'sawtooth',
    notes: [[392, 0], [523.25, 0.1], [659.25, 0.2], [783.99, 0.3], [1046.5, 0.42]],
    decay: 0.42
  },
  ding: { type: 'sine', notes: [[1318.5, 0], [1975.5, 0.02]], decay: 0.9 }
};

/**
 * `gainMultiplier` scales this one hit down when other ticks are still
 * ringing (see scheduleTicks) so a burst of overlapping ticks sums to about
 * the same loudness as a single one, instead of getting louder with density.
 * @param {{sound: string, volume: number, custom?: string|null}} setting
 */
export function playSpin(setting, gainMultiplier = 1) {
  const { sound, volume, custom } = setting;
  if (!sound || sound === 'none' || volume <= 0) return;
  if (sound === 'custom') return playCustom(custom, volume * gainMultiplier);

  const voice = SPIN_VOICES[sound];
  if (!voice) return;
  const ac = ensureAudio();
  if (!ac) return;
  blip(ac, {
    ...voice,
    at: ac.currentTime,
    gain: voice.gain * volume * gainMultiplier,
    destination: ensureTickBus(ac)
  });
}

/** @param {{sound: string, volume: number, custom?: string|null}} setting */
export function playWin(setting) {
  const { sound, volume, custom } = setting;
  if (!sound || sound === 'none' || volume <= 0) return;
  if (sound === 'custom') return playCustom(custom, volume);

  const voice = WIN_VOICES[sound];
  if (!voice) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime;
  for (const [freq, delay] of voice.notes) {
    blip(ac, { at: t + delay, type: voice.type, freq, decay: voice.decay, gain: 0.14 * volume });
  }
}

const MAX_TICKS = 220;
const TICK_PITCH_DEG = 9;
const DEFAULT_TICK_DECAY = 0.06;
let tickTimers = [];

export function clearScheduledTicks() {
  tickTimers.forEach(clearTimeout);
  tickTimers = [];
}

/**
 * Ticks are spaced evenly by angle, so the deceleration curve packs many of
 * them into a few milliseconds near the start of a fast/short spin. Rather
 * than capping how close together they're allowed to fire (which flattens
 * out the very rate difference that makes a spin sound fast), each tick's
 * gain is scaled down by how many others are still ringing when it fires —
 * an N-tick pile-up sums to about one tick's worth of loudness instead of N.
 */
export function scheduleTicks(deltaRotationDeg, durationMs, setting) {
  clearScheduledTicks();
  const { sound, volume } = setting;
  if (deltaRotationDeg <= 0 || sound === 'none' || volume <= 0) return;
  if (sound !== 'custom' && !SPIN_VOICES[sound]) return;

  const count = Math.min(Math.floor(deltaRotationDeg / TICK_PITCH_DEG), MAX_TICKS);
  if (count <= 0) return;

  const decayMs = (SPIN_VOICES[sound]?.decay ?? DEFAULT_TICK_DECAY) * 1000;
  const times = [];
  for (let i = 1; i <= count; i++) {
    times.push(timeFractionForProgress(spinEase, i / count) * durationMs);
  }

  times.forEach((time, i) => {
    let overlapping = 0;
    for (let j = i - 1; j >= 0 && time - times[j] < decayMs; j--) overlapping++;
    const gainMultiplier = 1 / Math.sqrt(overlapping + 1);
    tickTimers.push(setTimeout(() => playSpin(setting, gainMultiplier), time));
  });
}
