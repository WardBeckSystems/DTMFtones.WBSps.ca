// Checks the tones: each rendered tone holds its own frequencies and not those of another key.
import assert from 'node:assert';
import { KEYPAD_TONES, PROGRESS_TONES, TRUNK_TONES, ROW_FREQUENCIES, COLUMN_FREQUENCIES, renderTone } from '../web/dtmf-tones.ts';
import { register } from 'node:module';
// The sources import each other without the ending, as the app's bundler reads them.
register('data:text/javascript,export const resolve = (name, context, next) => next(/^[.]{1,2}[/]/.test(name) && !/[.](ts|mjs)$/.test(name) ? name + ".ts" : name, context);');
const { detect, SIGNATURES, ToneLog } = await import('../web/tone-detector.ts');

const SAMPLE_RATE = 48000;
/** The strength of one frequency in the samples (1 is full scale). */
function strength(samples, frequency) {
  let real = 0, imaginary = 0;
  samples.forEach((sample, position) => {
    const angle = (2 * Math.PI * frequency * position) / SAMPLE_RATE;
    real += sample * Math.cos(angle);
    imaginary += sample * Math.sin(angle);
  });
  return (2 * Math.hypot(real, imaginary)) / samples.length;
}

assert.equal(KEYPAD_TONES.map((tone) => tone.key).join(''), '123A456B789C*0#D');
for (const tone of KEYPAD_TONES) {
  const samples = renderTone(tone, SAMPLE_RATE), own = tone.segments[0].frequencies;
  for (const frequency of [...ROW_FREQUENCIES, ...COLUMN_FREQUENCIES]) {
    assert.ok(Math.abs(strength(samples, frequency) - (own.includes(frequency) ? 0.5 : 0)) < 0.001, `${tone.key} at ${frequency}`);
  }
}
for (const tone of [...PROGRESS_TONES, ...TRUNK_TONES]) {
  const samples = renderTone(tone, SAMPLE_RATE);
  assert.ok(samples.every((sample) => Math.abs(sample) <= 1), `${tone.key} is within full scale`);
  assert.ok(samples.some((sample) => Math.abs(sample) > 0.5), `${tone.key} sounds`);
}
const busy = renderTone(PROGRESS_TONES.find((tone) => tone.key === 'busy'), SAMPLE_RATE);
assert.equal(busy.length, SAMPLE_RATE);
assert.ok(busy.subarray(SAMPLE_RATE / 2).every((sample) => sample === 0), 'busy rests for half a second');
assert.equal(TRUNK_TONES.length, 13);
const { WORLD_TONES } = await import('../web/dtmf-tones.ts');
assert.equal(WORLD_TONES.length, 36);
for (const tone of WORLD_TONES) {
  const samples = renderTone(tone, SAMPLE_RATE);
  assert.ok(samples.every((sample) => Math.abs(sample) <= 1) && samples.some((sample) => Math.abs(sample) > 0.5), `${tone.key} sounds within full scale`);
}
const { dialKeys, KEY_LETTERS } = await import('../web/dtmf-tones.ts');
assert.deepEqual(dialKeys('1 (800) 555-12, *a#x'), ['1', '8', '0', '0', '5', '5', '5', '1', '2', ',', '*', 'A', '#']);
assert.equal(KEY_LETTERS[7], 'PQRS');
console.log('dtmf-tones: all pass');

// The detector: each tone is heard as itself, also off frequency and in noise; noise alone is nothing.
let seed = 1;
const noise = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
const window_ = (frequencies, shift = 1, noisy = 0.01) => Float32Array.from({ length: 4096 }, (_, position) =>
  frequencies.reduce((sum, frequency) => sum + 0.2 * Math.sin((2 * Math.PI * frequency * shift * position) / SAMPLE_RATE), 0) + noisy * noise());
for (const signature of SIGNATURES) {
  // MF 7 (700 + 1500) and key 3 (697 + 1477) are too near each other to be told apart when a sender is far off.
  const near = signature.name === '3' || signature.name === 'MF 7';
  for (const shift of near ? [0.996, 1, 1.004] : [0.985, 1, 1.015]) assert.equal(detect(window_(signature.frequencies, shift), SAMPLE_RATE)?.name, signature.name, `${signature.name} at ${shift}`);
}
assert.equal(detect(window_([], 1, 0.5), SAMPLE_RATE), null, 'noise is no tone');
assert.equal(detect(window_([697]), SAMPLE_RATE), null, 'half a key is no tone');
assert.equal(detect(new Float32Array(4096), SAMPLE_RATE), null, 'silence is no tone');

const log = new ToneLog(), busySignature = SIGNATURES.find((signature) => signature.name === 'BUSY / REORDER'), ended = [];
[[busySignature, 0.5], [null, 0.5], [busySignature, 0.25], [null, 0.2]].reduce((from, [signature, length]) => {
  for (let step = 0; step < Math.round(length / 0.02); step++) {
    const event = log.take(signature, from + step * 0.02);
    if (event?.change === 'ended') ended.push(event.heard.name);
  }
  return from + length;
}, 0);
assert.deepEqual(ended, ['BUSY', 'REORDER']);
console.log('tone-detector: all pass');

// The T9 message: the user's examples, then there and back.
const { encodeT9, decodeT9, T9Reader, T9_START, T9_END } = await import('../web/t9.ts');
assert.deepEqual(['A', 'B', 'Ba'].map(encodeT9), ['2', '22', '2202']);
for (const text of ['HELLO WORLD', 'CAB 2 0 100', "IT'S 7:00?".replace(':', '.'), 'AA  BB', '00 11 22']) assert.equal(decodeT9(encodeT9(text)), text);
const reader = new T9Reader();
assert.equal(reader.take('5'), null, 'a key outside a message');
const heard = [T9_START, ...encodeT9('HI'), T9_END].map((key) => reader.take(key));
assert.deepEqual(heard.at(-1), { text: 'HI', whole: true });
console.log('t9: all pass');

const { pausesIn } = await import('../web/tone-detector.ts');
assert.deepEqual([0.1, 1, 2.1, 4.1, 60].map(pausesIn), [0, 0, 1, 2, 3]);
console.log('pauses: all pass');
