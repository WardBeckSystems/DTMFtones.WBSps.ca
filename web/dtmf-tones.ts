/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The tones of a telephone: the sixteen DTMF (Dual-Tone Multi-Frequency) keys of ITU-T (International Telecommunication
 * Union, telecommunication sector) Q.23, the North American call progress tones, and the MF (Multi-Frequency) R1 trunk
 * signals. Data and arithmetic only, no page: test/dtmf-tones.test.mjs runs it.
 */

/** One part of a tone: these frequencies (hertz) together for this long (seconds). No frequency: silence. */
export interface Segment { seconds: number; frequencies: number[] }
/** A tone: its key, the words under the key, and the parts that repeat while it sounds. */
export interface Tone { key: string; label: string; segments: Segment[] }

/** The low tone of each keypad row and the high tone of each column (hertz). */
export const ROW_FREQUENCIES = [697, 770, 852, 941];
export const COLUMN_FREQUENCIES = [1209, 1336, 1477, 1633];
/** The keypad, row by row: A, B, C and D are the fourth column. */
export const KEYPAD_ROWS = [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']];
/** The AUTOVON (Automatic Voice Network) precedence of the lettered keys: flash override, flash, immediate, priority. */
const PRECEDENCE: Record<string, string> = { A: 'FO', B: 'F', C: 'I', D: 'P' };

/** The letters that a telephone prints under its digits. */
export const KEY_LETTERS: Record<string, string> = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ', 0: 'OPER' };

/** A pause in a number to dial. */
export const PAUSE = ',';
/** Gives the keys and pauses of a number to dial, in order: spaces, hyphens, brackets and other signs are left out. */
export const dialKeys = (number: string): string[] => [...number.toUpperCase()].filter((sign) => sign === PAUSE || /^[0-9A-D*#]$/.test(sign));

/** A steady part: one second, so that a whole number of hertz loops without a click. */
const steady = (...frequencies: number[]): Segment[] => [{ seconds: 1, frequencies }];
/** A part that sounds, then rests. */
const cadence = (onSeconds: number, offSeconds: number, ...frequencies: number[]): Segment[] =>
  [{ seconds: onSeconds, frequencies }, { seconds: offSeconds, frequencies: [] }];

export const KEYPAD_TONES: Tone[] = KEYPAD_ROWS.flatMap((row, rowNumber) => row.map((key, columnNumber) =>
  ({ key, label: PRECEDENCE[key] ?? '', segments: steady(ROW_FREQUENCIES[rowNumber], COLUMN_FREQUENCIES[columnNumber]) })));

/** What a telephone line says about itself (the Precise Tone Plan). SIT is the Special Information Tone before a recording. */
export const PROGRESS_TONES: Tone[] = [
  { key: 'dial', label: 'DIAL TONE', segments: steady(350, 440) },
  { key: 'ringback', label: 'RINGBACK', segments: cadence(2, 4, 440, 480) },
  { key: 'busy', label: 'BUSY', segments: cadence(0.5, 0.5, 480, 620) },
  { key: 'reorder', label: 'REORDER', segments: cadence(0.25, 0.25, 480, 620) },
  { key: 'waiting', label: 'CALL WAITING', segments: cadence(0.3, 9.7, 440) },
  { key: 'howler', label: 'OFF HOOK', segments: cadence(0.1, 0.1, 1400, 2060, 2450, 2600) },
  { key: 'intercept', label: 'SIT', segments: [{ seconds: 0.274, frequencies: [913.8] }, { seconds: 0.274, frequencies: [1370.6] },
    { seconds: 0.38, frequencies: [1776.7] }, { seconds: 2, frequencies: [] }] },
];

/** The signals between exchanges (MF R1): two of six frequencies. KP starts a number, ST ends it; 2600 hertz frees a trunk. */
const TRUNK_PAIRS: [string, number, number][] = [['1', 700, 900], ['2', 700, 1100], ['3', 900, 1100], ['4', 700, 1300],
  ['5', 900, 1300], ['6', 1100, 1300], ['7', 700, 1500], ['8', 900, 1500], ['9', 1100, 1500], ['KP', 1100, 1700],
  ['0', 1300, 1500], ['ST', 1500, 1700]];
export const TRUNK_TONES: Tone[] = [
  ...TRUNK_PAIRS.map(([key, low, high]) => ({ key, label: '', segments: steady(low, high) })),
  { key: '2600', label: 'SUPERVISION', segments: steady(2600) },
];

/**
 * Draws one round of a tone, to be looped. Its frequencies share the full scale equally, so the sum never passes 1
 * (the level knob sets the peak), and both tones of a pair have the same level (no twist).
 */
export function renderTone(tone: Tone, sampleRate: number): Float32Array<ArrayBuffer> {
  const lengths = tone.segments.map((segment) => Math.round(segment.seconds * sampleRate));
  const samples = new Float32Array(lengths.reduce((total, length) => total + length, 0));
  let start = 0;
  tone.segments.forEach((segment, segmentNumber) => {
    const length = lengths[segmentNumber], fade = Math.round(0.002 * sampleRate);
    const fades = tone.segments.length > 1; // A steady tone loops: a fade would tick each second.
    for (let position = 0; position < length; position++) {
      const edge = fades ? Math.min(1, position / fade, (length - 1 - position) / fade) : 1;
      let sum = 0;
      for (const frequency of segment.frequencies) sum += Math.sin((2 * Math.PI * frequency * position) / sampleRate);
      samples[start + position] = segment.frequencies.length ? (sum / segment.frequencies.length) * edge : 0;
    }
    start += length;
  });
  return samples;
}
