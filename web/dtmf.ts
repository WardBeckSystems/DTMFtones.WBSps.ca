/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The DTMF (Dual-Tone Multi-Frequency) rack. The generator: a dial pad of sixteen keys, the call progress tones and the trunk
 * signals, out of a picked output. A dial pad key sounds while it is held; the others stay on until pushed again.
 *
 * Beside it: the decoder and the telephone tone detector (tone-listener.ts).
 *
 * Used by: the XTM's (Ward-Beck XTM console) TONES views (#dtmf).
 */
import { onShown } from '../../src/modules/visible-loop';
import { dialKeys, KEY_LETTERS, KEYPAD_ROWS, KEYPAD_TONES, PAUSE, PROGRESS_TONES, TRUNK_TONES, COUNTRIES, WORLD_TONES, type Tone } from './dtmf-tones';
import { TonePlayer } from './tone-player';
import { Listener, listenerHtml } from './tone-listener';
import { encodeT9, T9_END, T9_START } from './t9';

/** A tone and the gap after it, in thousandths of a second, for each dialling speed: 5 and 10 keys a second. */
const TONE_MILLISECONDS = { slow: 100, fast: 70 };
type Speed = keyof typeof TONE_MILLISECONDS;
const GROUPS: Record<string, Tone[]> = { pad: KEYPAD_TONES, progress: PROGRESS_TONES, trunk: TRUNK_TONES, world: WORLD_TONES };
const top = (model: string, does: string) => `<div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>${model}</span></div><div class="wbs-mod-does">${does}</div>`;
const keys = (group: string, tones: Tone[]) => tones.map((tone) => {
  const frequencies = tone.segments.flatMap((segment) => segment.frequencies).join(' + ');
  const face = group === 'progress' || group === 'world' ? tone.label : tone.key;
  const small = group === 'progress' || group === 'world' ? '' : (group === 'pad' && KEY_LETTERS[tone.key]) || tone.label;
  return `<button type="button" class="dtmf-key" data-dtmf="${group}:${tone.key}" aria-pressed="false" title="${frequencies} Hz"><b>${face}</b>${small ? `<small>${small}</small>` : ''}</button>`;
}).join('');

export class DtmfView {
  private player = new TonePlayer();
  private held: HTMLElement | null = null;
  /** Counts the dialling runs: a new one, or a push of a key, ends the one before. */
  private dialling = 0;
  private listener!: Listener;

  constructor(private element: HTMLElement) {}

  build(): void {
    this.element.innerHTML = `<div class="wbs-bay dtmf-bay" aria-label="DTMF tone generator">
      <section class="wbs-mod dtmf-pad" data-rack-units="2" style="--rack-units:2">${top('DTMF', 'DIAL PAD')}
        <div class="dtmf-screen"><input type="text" maxlength="40" data-dtmf-number value="333,333,39123,666,6633,33322329" placeholder="NUMBER" spellcheck="false" autocomplete="off" aria-label="Number to dial: 0-9, *, #, A-D; a comma pauses"><span data-dtmf-said role="status">PUSH A KEY</span></div>
        <div class="dtmf-grid">${keys('pad', KEYPAD_ROWS.flat().map((key) => KEYPAD_TONES.find((tone) => tone.key === key)!))}</div>
        <div class="dtmf-actions"><button type="button" class="dtmf-clear" data-dtmf-pause title="Add a pause of two seconds">, PAUSE</button><button type="button" class="dtmf-clear dtmf-dial" data-dtmf-dial="slow" aria-pressed="false" title="Five keys a second">DIAL SLOW</button><button type="button" class="dtmf-clear dtmf-dial" data-dtmf-dial="fast" aria-pressed="false" title="Ten keys a second">DIAL FAST</button><button type="button" class="dtmf-clear" data-dtmf-clear>CLEAR</button></div>
        <label class="dtmf-row">LEVEL <input type="range" min="-40" max="0" step="1" value="${this.player.levelDecibels}" data-dtmf-level><output>${this.player.levelDecibels} dBFS</output></label>
        <label class="dtmf-row">OUTPUT <select data-dtmf-output ${this.player.canPickOutput ? '' : 'disabled'}><option value="">COMPUTER OUTPUT</option></select></label>
      </section><i class="wbs-spacer" aria-hidden="true"></i>
      <section class="wbs-mod dtmf-progress">${top('DTMF', 'NORTH AMERICA')}<div class="dtmf-list">${keys('progress', PROGRESS_TONES)}</div></section><i class="wbs-spacer" aria-hidden="true"></i>
      <section class="wbs-mod dtmf-world" data-rack-units="2" style="--rack-units:2">${top('DTMFI', 'INTERNATIONAL')}${COUNTRIES.map((each) =>
        `<div class="dtmf-country"><span title="${each.name}">${each.code}</span>${keys('world', each.tones)}</div>`).join('')}</section><i class="wbs-spacer" aria-hidden="true"></i>
      <section class="wbs-mod dtmf-trunk">${top('DTMF', 'TRUNK MF R1')}<div class="dtmf-grid dtmf-three">${keys('trunk', TRUNK_TONES)}</div></section><i class="wbs-spacer" aria-hidden="true"></i>
      <section class="wbs-mod dtmf-message">${top('DTMFM', 'T9 MESSAGE')}
        <div class="dtmf-screen"><textarea maxlength="160" rows="5" data-dtmf-message placeholder="TEXT" spellcheck="false" aria-label="Text message: letters, digits and . , ? ! ' -"></textarea></div>
        <div class="dtmf-screen dtmf-digits" data-dtmf-encoded aria-label="The keys that will be sent"></div>
        <div class="dtmf-actions"><button type="button" class="dtmf-clear dtmf-dial" data-dtmf-send="slow" aria-pressed="false">SEND SLOW</button><button type="button" class="dtmf-clear dtmf-dial" data-dtmf-send="fast" aria-pressed="false">SEND FAST</button></div>
      </section><i class="wbs-spacer" aria-hidden="true"></i>${listenerHtml(top)}
    </div>`;
    this.bind();
    this.listener = new Listener(this.element, this.player);
    this.listener.bind();
  }

  private bind(): void {
    const element = this.element;
    element.addEventListener('pointerdown', (event) => {
      const key = (event.target as HTMLElement).closest<HTMLElement>('[data-dtmf]');
      if (key?.dataset.dtmf!.startsWith('pad:')) this.press(key);
    });
    for (const name of ['pointerup', 'pointercancel']) window.addEventListener(name, () => this.release());
    element.addEventListener('click', (event) => {
      const target = event.target as HTMLElement, key = target.closest<HTMLElement>('[data-dtmf]');
      if (target.closest('[data-dtmf-clear]')) { this.quiet(); this.number.value = ''; this.show('PUSH A KEY'); return; }
      if (target.closest('[data-dtmf-pause]')) { this.add(PAUSE); return; }
      const dialKey = target.closest<HTMLElement>('[data-dtmf-dial]');
      if (dialKey) { if (dialKey.getAttribute('aria-pressed') === 'true') this.quiet(); else void this.dial(dialKey.dataset.dtmfDial as Speed); return; }
      const sendKey = target.closest<HTMLElement>('[data-dtmf-send]');
      if (sendKey) { if (sendKey.getAttribute('aria-pressed') === 'true') this.quiet(); else void this.send(sendKey); return; }
      if (!key || key.dataset.dtmf!.startsWith('pad:')) return;
      if (key.getAttribute('aria-pressed') === 'true') this.quiet();
      else this.sound(key);
    });
    const message = element.querySelector<HTMLTextAreaElement>('[data-dtmf-message]')!;
    message.addEventListener('input', () => { element.querySelector('[data-dtmf-encoded]')!.textContent = encodeT9(message.value); });
    this.number.addEventListener('keydown', (event) => { if (event.key === 'Enter') void this.dial('slow'); });
    // The computer's keys are the dial pad while this view is on screen.
    window.addEventListener('keydown', (event) => {
      if (!element.offsetParent || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      if ((event.target as HTMLElement).closest?.('input, select, textarea, [contenteditable]')) return;
      if (event.key === PAUSE) { event.preventDefault(); this.add(PAUSE); return; }
      const key = element.querySelector<HTMLElement>(`[data-dtmf="pad:${CSS.escape(event.key.toUpperCase())}"]`);
      if (!key) return;
      event.preventDefault();
      event.stopPropagation();
      this.press(key);
    }, true);
    window.addEventListener('keyup', (event) => { if (this.held?.dataset.dtmf === `pad:${event.key.toUpperCase()}`) this.release(); });
    window.addEventListener('blur', () => this.release());
    element.querySelector<HTMLInputElement>('[data-dtmf-level]')!.addEventListener('input', (event) => {
      const slider = event.target as HTMLInputElement;
      this.player.levelDecibels = +slider.value;
      slider.nextElementSibling!.textContent = `${slider.value} dBFS`;
      this.quiet(); // The new level is at the next push.
    });
    element.querySelector<HTMLSelectElement>('[data-dtmf-output]')!.addEventListener('change', (event) => {
      this.quiet();
      this.player.output = (event.target as HTMLSelectElement).value;
    });
    navigator.mediaDevices?.addEventListener('devicechange', () => void this.listOutputs());
    onShown(element, (shown) => { if (shown) { void this.listOutputs(); void this.listener.listInputs(); this.listener.listenToComputer(); } else { this.quiet(); this.listener.stop(); } });
  }

  /** The outputs that the browser lists (it names them only after it was allowed to use a microphone). */
  private async listOutputs(): Promise<void> {
    const select = this.element.querySelector<HTMLSelectElement>('[data-dtmf-output]')!;
    const devices = (await navigator.mediaDevices?.enumerateDevices().catch(() => [])) ?? [];
    const outputs = devices.filter((device) => device.kind === 'audiooutput' && device.deviceId && device.deviceId !== 'default' && device.deviceId !== 'communications');
    const options = [new Option('COMPUTER OUTPUT', ''), ...outputs.map((device, deviceNumber) => new Option(device.label || `OUTPUT ${deviceNumber + 1}`, device.deviceId))];
    if (this.player.output && !outputs.some((device) => device.deviceId === this.player.output)) options.push(new Option('OUTPUT GONE', this.player.output));
    select.replaceChildren(...options);
    select.value = this.player.output;
  }

  private press(key: HTMLElement): void {
    this.held = key;
    this.dialling++;
    this.add(key.dataset.dtmf!.slice(4));
    this.sound(key);
  }

  /** Puts a key or a pause on the end of the number. */
  private add(sign: string): void { this.number.value = (this.number.value + sign).slice(-40); }

  private get number(): HTMLInputElement { return this.element.querySelector<HTMLInputElement>('[data-dtmf-number]')!; }

  /** Plays the number of the dial pad. */
  private async dial(speed: Speed): Promise<void> {
    const keys = dialKeys(this.number.value);
    if (!keys.length) { this.show('NO NUMBER'); return; }
    await this.playKeys(keys, speed, this.element.querySelector(`[data-dtmf-dial="${speed}"]`)!);
  }

  /** Sends the text message: its keys between the two marks of a message. */
  private async send(button: HTMLElement): Promise<void> {
    const keys = encodeT9(this.element.querySelector<HTMLTextAreaElement>('[data-dtmf-message]')!.value);
    if (!keys) { this.show('NO MESSAGE'); return; }
    await this.playKeys([T9_START, ...keys, T9_END], button.dataset.dtmfSend as Speed, button);
  }

  /** Plays keys at a speed: each tone and as long a gap; a comma waits two seconds. */
  private async playKeys(keys: string[], speed: Speed, button: Element): Promise<void> {
    const milliseconds = TONE_MILLISECONDS[speed];
    this.quiet();
    const run = ++this.dialling;
    const wait = (duration: number) => new Promise((done) => window.setTimeout(done, duration));
    button.setAttribute('aria-pressed', 'true');
    for (const sign of keys) {
      if (run !== this.dialling) return;
      if (sign === PAUSE) { await wait(2000); continue; }
      const key = this.element.querySelector<HTMLElement>(`[data-dtmf="pad:${CSS.escape(sign)}"]`)!;
      this.light(key);
      this.show(`DIALING ${key.title}`);
      if (!(await this.player.play(KEYPAD_TONES.find((tone) => tone.key === sign)!))) { this.show('OUTPUT GONE'); break; }
      await wait(milliseconds);
      if (run !== this.dialling) return;
      this.player.stop(milliseconds / 1000);
      this.light(null);
      await wait(milliseconds);
    }
    if (run === this.dialling) { button.setAttribute('aria-pressed', 'false'); this.show('DIALED'); }
  }

  private release(): void {
    if (!this.held) return;
    this.held = null;
    this.quiet();
  }

  private sound(key: HTMLElement): void {
    const [group, name] = key.dataset.dtmf!.split(':'), tone = GROUPS[group].find((candidate) => candidate.key === name)!;
    this.light(key);
    this.show(key.title);
    void this.player.play(tone).then((played) => { if (!played) { this.light(null); this.show('OUTPUT GONE'); } });
  }

  private quiet(): void {
    this.dialling++;
    this.element.querySelectorAll('[data-dtmf-dial], [data-dtmf-send]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
    this.player.stop();
    this.light(null);
  }

  private light(key: HTMLElement | null): void {
    this.element.querySelectorAll('[data-dtmf]').forEach((other) => other.setAttribute('aria-pressed', String(other === key)));
  }

  private show(said: string): void {
    this.element.querySelector('[data-dtmf-said]')!.textContent = said;
  }
}
