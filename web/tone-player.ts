/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Plays one tone at a time out of an output of this computer. It has its own AudioContext, so that the tone goes to the
 * output that is picked here and not into the console's mix.
 */
import { renderTone, type Tone } from './dtmf-tones';

/** A context that can pick its output. Why: not every browser can. */
type OutputContext = AudioContext & { setSinkId?: (deviceIdentifier: string) => Promise<void> };
/** A press sounds at least this long (seconds): ITU-T (International Telecommunication Union) Q.24 receivers need 40 thousandths. */
const SHORTEST_SECONDS = 0.1;

export class TonePlayer {
  private audioContext: OutputContext | null = null;
  private sounding: { source: AudioBufferSourceNode; gain: GainNode; started: number } | null = null;
  private turn = 0;
  private heard: GainNode | null = null;
  /** '' is the output of the computer. */
  output = '';
  levelDecibels = -12;
  readonly canPickOutput = typeof AudioContext !== 'undefined' && 'setSinkId' in AudioContext.prototype;

  context(): AudioContext { return (this.audioContext ??= new AudioContext() as OutputContext); }

  /** Everything that the generator plays, for the decoder. */
  monitor(): GainNode { return (this.heard ??= this.context().createGain()); }

  /** Plays a tone until stop(). It gives false when the picked output is gone: nothing plays anywhere else in its place. */
  async play(tone: Tone): Promise<boolean> {
    this.stop();
    const turn = ++this.turn;
    const audioContext = this.context() as OutputContext;
    try {
      await audioContext.setSinkId?.(this.output);
      await audioContext.resume();
    } catch { return false; }
    if (turn !== this.turn) return true; // Let go, or another key, while the output opened.
    const samples = renderTone(tone, audioContext.sampleRate);
    const buffer = audioContext.createBuffer(1, samples.length, audioContext.sampleRate);
    buffer.copyToChannel(samples, 0);
    const source = audioContext.createBufferSource(), gain = audioContext.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, audioContext.currentTime);
    gain.gain.linearRampToValueAtTime(10 ** (this.levelDecibels / 20), audioContext.currentTime + 0.004);
    source.connect(gain).connect(audioContext.destination);
    gain.connect(this.monitor());
    source.start();
    this.sounding = { source, gain, started: audioContext.currentTime };
    return true;
  }

  stop(shortestSeconds = SHORTEST_SECONDS): void {
    this.turn++;
    const sounding = this.sounding, audioContext = this.audioContext;
    if (!sounding || !audioContext) return;
    this.sounding = null;
    const end = Math.max(audioContext.currentTime, sounding.started + shortestSeconds);
    sounding.gain.gain.setValueAtTime(sounding.gain.gain.value || 10 ** (this.levelDecibels / 20), end);
    sounding.gain.gain.linearRampToValueAtTime(0, end + 0.004);
    sounding.source.stop(end + 0.01);
  }
}
