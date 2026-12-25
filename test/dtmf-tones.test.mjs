// Checks the tones: each rendered tone holds its own frequencies and not those of another key.
import assert from 'node:assert';
import { KEYPAD_TONES, PROGRESS_TONES, TRUNK_TONES, ROW_FREQUENCIES, COLUMN_FREQUENCIES, renderTone } from '../web/dtmf-tones.ts';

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
console.log('dtmf-tones: all pass');
