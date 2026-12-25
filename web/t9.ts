/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * A text message as the presses of a telephone keypad (multi-tap, called T9 here), sent as DTMF (Dual-Tone Multi-Frequency)
 * keys. Arithmetic only, no page: test/dtmf-tones.test.mjs runs it.
 *
 * Why (user, 2026-12-25): "A would b 2 and B would b 22 and Ba would be 2202 indicating there is a break between the two".
 * A letter is its key pressed once for each place on the key. 0 is the break between two characters of one key. # is a
 * space and * is the digit zero. The other digits are one press past the letters of their key. The keys A and B, that no
 * text uses, stand before and after a message: the decoder knows it by them.
 */
export const T9_START = 'A';
export const T9_END = 'B';
const BREAK = '0', SPACE = '#', ZERO = '*';
/** The characters of each key, in the order of its presses. */
const CYCLES: Record<string, string> = { 1: ".,?!'-1", 2: 'ABC2', 3: 'DEF3', 4: 'GHI4', 5: 'JKL5', 6: 'MNO6', 7: 'PQRS7', 8: 'TUV8', 9: 'WXYZ9' };

/** Gives the keys of a text. A character that no key has is left out; letters have no case. */
export function encodeT9(text: string): string {
  let keys = '';
  for (const character of text.toUpperCase()) {
    if (/\s/.test(character)) { keys += SPACE; continue; }
    if (character === '0') { keys += ZERO; continue; }
    const found = Object.entries(CYCLES).find(([, cycle]) => cycle.includes(character));
    if (!found) continue;
    const [key, cycle] = found;
    if (keys.endsWith(key)) keys += BREAK;
    keys += key.repeat(cycle.indexOf(character) + 1);
  }
  return keys;
}

/** Gives the text of the keys of a message (without its two marks). */
export function decodeT9(keys: string): string {
  return (keys.match(/(.)\1*/g) ?? []).map((run) => {
    const key = run[0]!;
    if (key === SPACE) return ' '.repeat(run.length);
    if (key === ZERO) return '0'.repeat(run.length);
    const cycle = CYCLES[key];
    return cycle ? cycle[(run.length - 1) % cycle.length]! : '';
  }).join('');
}

/** Picks the messages out of the keys that the decoder hears, one key at a time. */
export class T9Reader {
  private keys: string | null = null;

  /** Takes one key. It gives the message so far, and whether it is whole; null when no message is under way. */
  take(key: string): { text: string; whole: boolean } | null {
    if (key === T9_START) { this.keys = ''; return { text: '', whole: false }; }
    if (this.keys === null) return null;
    if (key === T9_END) {
      const text = decodeT9(this.keys);
      this.keys = null;
      return { text, whole: true };
    }
    this.keys += key;
    return { text: decodeT9(this.keys), whole: false };
  }

  forget(): void { this.keys = null; }
}
