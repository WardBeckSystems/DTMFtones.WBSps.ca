/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The DTMF decoder and the telephone tone detector beside the generator: they listen to the generator itself or to an
 * input of this computer, only while the view is on screen.
 */
import { detect, pausesIn, ToneLog, type Heard } from './tone-detector';
import type { TonePlayer } from './tone-player';
import { T9Reader } from './t9';

/** The sources of the SOURCE pick that are not one device. */
const OFF = 'off', GENERATOR = 'generator', COMPUTER = 'computer';

export const listenerHtml = (top: (model: string, does: string) => string) => `
  <section class="wbs-mod dtmf-decoder">${top('DTMFD', 'DECODER')}
    <label class="dtmf-row">SOURCE <select data-dtmf-source><option value="${OFF}">OFF</option><option value="${GENERATOR}">THIS GENERATOR</option><option value="${COMPUTER}">COMPUTER INPUT</option></select></label>
    <div class="dtmf-screen dtmf-big" role="status"><b data-dtmf-digit></b><span data-dtmf-listening>OFF</span></div>
    <div class="dtmf-screen dtmf-digits" data-dtmf-digits aria-label="Decoded digits"></div>
    <button type="button" class="dtmf-clear" data-dtmf-forget>CLEAR</button>
  </section><i class="wbs-spacer" aria-hidden="true"></i>
  <section class="wbs-mod dtmf-detector">${top('DTMFD', 'TONE DETECTOR')}
    <div class="dtmf-screen" role="status"><b data-dtmf-tone></b><span data-dtmf-length></span></div>
    <ol class="dtmf-log" data-dtmf-log aria-label="Tones heard, newest first"></ol>
  </section><i class="wbs-spacer" aria-hidden="true"></i>
  <section class="wbs-mod dtmf-t9">${top('DTMFT', 'T9 DETECTION')}
    <div class="dtmf-screen dtmf-text" role="status"><b data-dtmf-t9></b><span data-dtmf-t9state>NO T9 MESSAGE HEARD</span></div>
  </section>`;

export class Listener {
  private source = OFF;
  private input: MediaStream | null = null;
  private node: AudioNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timer = 0;
  private log = new ToneLog();
  private digits = '';
  /** When the last key ended (seconds); null before the first. */
  private keyEnded: number | null = null;
  private messageReader = new T9Reader();
  private turn = 0;

  constructor(private element: HTMLElement, private player: TonePlayer) {}

  bind(): void {
    this.element.querySelector<HTMLSelectElement>('[data-dtmf-source]')!.addEventListener('change', (event) => void this.listen((event.target as HTMLSelectElement).value));
    this.element.querySelector('[data-dtmf-forget]')!.addEventListener('click', () => {
      this.digits = '';
      this.keyEnded = null;
      this.element.querySelector('[data-dtmf-log]')!.replaceChildren();
      for (const name of ['digits', 'digit', 'tone', 'length', 't9']) this.write(name, '');
      this.messageReader.forget();
      this.write('t9state', 'NO T9 MESSAGE HEARD');
    });
  }

  /** Adds the inputs that the browser names (after it was allowed to use one). */
  async listInputs(): Promise<void> {
    const select = this.element.querySelector<HTMLSelectElement>('[data-dtmf-source]')!;
    const devices = (await navigator.mediaDevices?.enumerateDevices().catch(() => [])) ?? [];
    const inputs = devices.filter((device) => device.kind === 'audioinput' && device.deviceId && device.deviceId !== 'default' && device.deviceId !== 'communications');
    select.querySelectorAll('option[data-device]').forEach((option) => option.remove());
    for (const [deviceNumber, device] of inputs.entries()) {
      const option = new Option(device.label || `INPUT ${deviceNumber + 1}`, device.deviceId);
      option.dataset.device = '1';
      select.add(option);
    }
    select.value = this.source;
  }

  /** The source each time the view comes on screen: the input of this computer (user, 2026-12-25). */
  listenToComputer(): void { void this.listen(COMPUTER); }

  /** Stops listening and lets go of the input. */
  stop(): void {
    this.turn++;
    window.clearInterval(this.timer);
    this.input?.getTracks().forEach((track) => track.stop());
    if (this.node && this.analyser) { try { this.node.disconnect(this.analyser); } catch { /* not connected */ } }
    this.input = this.node = this.analyser = null;
    this.log = new ToneLog();
    this.keyEnded = null;
    this.source = OFF;
    this.element.querySelector<HTMLSelectElement>('[data-dtmf-source]')!.value = OFF;
    this.write('listening', 'OFF');
  }

  /** Listens to a source. A picked input that does not open stays silent: nothing else is heard in its place. */
  private async listen(source: string): Promise<void> {
    this.stop();
    if (source === OFF) return;
    const turn = this.turn, audioContext = this.player.context();
    this.source = source;
    this.element.querySelector<HTMLSelectElement>('[data-dtmf-source]')!.value = source;
    try {
      /* Not awaited: after a reload the browser holds audio back until the first press, and the input must open now. */
      void audioContext.resume();
      window.addEventListener('pointerdown', () => void audioContext.resume(), { once: true });
      if (source === GENERATOR) this.node = this.player.monitor();
      else {
        const input = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: source === COMPUTER ? undefined : { exact: source },
          echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        if (turn !== this.turn) { input.getTracks().forEach((track) => track.stop()); return; }
        this.input = input;
        this.node = audioContext.createMediaStreamSource(input);
        void this.listInputs();
      }
    } catch { if (turn === this.turn) this.write('listening', 'INPUT GONE'); return; }
    if (turn !== this.turn) return;
    this.analyser = audioContext.createAnalyser();
    this.analyser.fftSize = 4096;
    this.node.connect(this.analyser);
    const samples = new Float32Array(this.analyser.fftSize);
    this.write('listening', 'LISTENING');
    this.timer = window.setInterval(() => {
      this.analyser!.getFloatTimeDomainData(samples);
      this.hear(this.log.take(detect(samples, audioContext.sampleRate), audioContext.currentTime));
    }, 10); // often enough to hear a fast dialled tone of 50 thousandths two times
  }

  private hear(event: { change: 'started' | 'ended'; heard: Heard } | null): void {
    const current = this.log.current;
    if (current) this.write('length', `${current.seconds.toFixed(2)} s`);
    if (!event) return;
    const { change, heard } = event;
    if (change === 'started') {
      this.write('tone', heard.name);
      if (heard.kind !== 'digit') return;
      const commas = this.keyEnded === null ? 0 : pausesIn(heard.started - this.keyEnded);
      this.keyEnded = null;
      this.digits = (this.digits + ','.repeat(commas) + heard.name).slice(-48);
      this.write('digit', heard.name);
      this.write('digits', this.digits);
      const message = this.messageReader.take(heard.name);
      if (message) { this.write('t9', message.text); this.write('t9state', message.whole ? 'T9 MESSAGE' : 'T9 ENCODED · RECEIVING'); }
      return;
    }
    this.write('digit', '');
    this.write('tone', '');
    if (heard.kind === 'digit') this.keyEnded = heard.started + heard.seconds;
    const list = this.element.querySelector('[data-dtmf-log]')!, row = document.createElement('li');
    row.textContent = `${heard.kind === 'digit' ? 'DTMF ' : ''}${heard.name} · ${heard.seconds.toFixed(2)} s`;
    list.prepend(row);
    while (list.children.length > 10) list.lastElementChild!.remove();
  }

  private write(name: string, text: string): void { this.element.querySelector(`[data-dtmf-${name}]`)!.textContent = text; }
}
