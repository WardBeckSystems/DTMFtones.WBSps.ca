/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Hears the tones of dtmf-tones.ts in a window of samples. Arithmetic only, no page: test/dtmf-tones.test.mjs runs it.
 *
 * A tone is heard when all its frequencies are there, at nearly the same level (the "twist"), and when together they are
 * most of the sound: speech and music have too much at other frequencies.
 */
import { KEYPAD_TONES, PROGRESS_TONES, TRUNK_TONES } from './dtmf-tones';

/** What the detector listens for: the kind, the name that is shown, and the frequencies (hertz). */
export interface Signature { kind: 'digit' | 'progress' | 'trunk'; name: string; frequencies: number[] }

export const SIGNATURES: Signature[] = [
  ...KEYPAD_TONES.map((tone): Signature => ({ kind: 'digit', name: tone.key, frequencies: tone.segments[0].frequencies })),
  ...TRUNK_TONES.map((tone): Signature => ({ kind: 'trunk', name: tone.key === '2600' ? '2600 SUPERVISION' : `MF ${tone.key}`, frequencies: tone.segments[0].frequencies })),
  // Busy and reorder are the same two frequencies: only the length of a burst tells them apart (ToneLog).
  ...PROGRESS_TONES.filter((tone) => tone.key !== 'reorder' && tone.key !== 'intercept').map((tone): Signature =>
    ({ kind: 'progress', name: tone.key === 'busy' ? 'BUSY / REORDER' : tone.label, frequencies: tone.segments[0].frequencies })),
  ...[913.8, 1370.6, 1776.7].map((frequency): Signature => ({ kind: 'progress', name: 'SIT', frequencies: [frequency] })),
];

/** The quietest sound that is judged (root mean square, -50 dBFS). */
const QUIETEST = 0.0032;
/** The most that one frequency of a tone may be stronger than another, as a ratio of powers (8 decibels). */
const MOST_TWIST = 6.3;
/** The part of all the sound that the tone's frequencies must be. */
const LEAST_PART = 0.7;

/** The power of one frequency in the samples (the Goertzel algorithm), as a mean square. */
function power(samples: Float32Array, sampleRate: number, frequency: number): number {
  const coefficient = 2 * Math.cos((2 * Math.PI * frequency) / sampleRate);
  let first = 0, second = 0;
  for (let position = 0; position < samples.length; position++) {
    const next = samples[position] + coefficient * first - second;
    second = first;
    first = next;
  }
  return (2 * (first * first + second * second - coefficient * first * second)) / (samples.length * samples.length);
}

/** The places that are tried round a frequency, as parts of it: a sender may be a little off. */
const PLACES = [-0.015, -0.012, -0.009, -0.006, -0.003, 0, 0.003, 0.006, 0.009, 0.012, 0.015];

/**
 * Gives the tone in the latest samples, or null. The pairs of the keypad and the trunks are judged on a short window, so
 * that fast dialling is heard; the call progress tones, which lie closer together, on the whole window (4096 samples).
 * Of two tones that both fit (MF 7 is near key 3), the one whose frequencies are closer is it.
 */
export function detect(samples: Float32Array, sampleRate: number): Signature | null {
  const short = samples.subarray(Math.max(0, samples.length - 2048));
  const measured = new Map<string, { strongest: number; off: number }>();
  const measure = (window: Float32Array, frequency: number) => {
    const name = `${window.length}:${frequency}`;
    let found = measured.get(name);
    if (!found) {
      found = { strongest: -1, off: 0 };
      for (const place of PLACES) {
        const strength = power(window, sampleRate, frequency * (1 + place));
        if (strength > found.strongest) found = { strongest: strength, off: Math.abs(place) };
      }
      measured.set(name, found);
    }
    return found;
  };
  let best: Signature | null = null, bestScore = -Infinity;
  for (const signature of SIGNATURES) {
    const window = signature.kind === 'progress' ? samples : short;
    let total = 0;
    for (let position = 0; position < window.length; position++) total += window[position] * window[position];
    total /= window.length;
    if (total < QUIETEST * QUIETEST) continue;
    const found = signature.frequencies.map((frequency) => measure(window, frequency));
    const powers = found.map((one) => one.strongest);
    if (Math.max(...powers) > MOST_TWIST * Math.min(...powers)) continue;
    const part = powers.reduce((sum, one) => sum + one, 0) / total;
    if (part < LEAST_PART) continue;
    const score = part - (4 * found.reduce((sum, one) => sum + one.off, 0)) / found.length;
    if (score > bestScore) { best = signature; bestScore = score; }
  }
  return best;
}

/** One tone that was heard: what, when (seconds) and how long. */
export interface Heard { kind: Signature['kind']; name: string; started: number; seconds: number }

/**
 * Gives the commas that a silence between two keys stands for: one for each pause of two seconds that the dialer makes.
 * A silence under 1.2 seconds is no pause; a very long one counts as three.
 */
export const pausesIn = (silenceSeconds: number): number => (silenceSeconds < 1.2 ? 0 : Math.max(1, Math.min(3, Math.round(silenceSeconds / 2))));

/**
 * Makes one entry of each burst out of what detect() says many times a second: a tone counts after two hearings, and it
 * ends after two hearings without it.
 */
export class ToneLog {
  current: Heard | null = null;
  private candidate = '';
  private candidateSince = 0;
  private missed = 0;

  /** Takes what is heard now. It gives 'started' or 'ended' with the entry when the state changes. */
  take(signature: Signature | null, seconds: number): { change: 'started' | 'ended'; heard: Heard } | null {
    const current = this.current;
    if (current) {
      if (signature?.name === current.name) { this.missed = 0; current.seconds = seconds - current.started; return null; }
      if (++this.missed < 2) return null;
      this.current = null;
      this.candidate = '';
      // A burst that is shorter than a reorder's was cut off: it stays unnamed.
      if (current.name === 'BUSY / REORDER' && current.seconds > 0.19) current.name = current.seconds > 0.37 ? 'BUSY' : 'REORDER';
      return { change: 'ended', heard: current };
    }
    if (!signature) { this.candidate = ''; return null; }
    if (signature.name !== this.candidate) { this.candidate = signature.name; this.candidateSince = seconds; return null; }
    this.current = { kind: signature.kind, name: signature.name, started: this.candidateSince, seconds: seconds - this.candidateSince };
    this.missed = 0;
    return { change: 'started', heard: this.current };
  }
}
