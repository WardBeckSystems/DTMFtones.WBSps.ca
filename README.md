# DTMF tones

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **DTMF DTMF Tone Generator** | THE SIXTEEN TONES OF A TELEPHONE KEYPAD | [#dtmf](https://xtm.wbsps.ca/#dtmf) | new module | [web/dtmf-tones.ts](https://github.com/WardBeckSystems/DTMFtones.WBSps.ca/blob/main/web/dtmf-tones.ts) |
| **DTMFI International Call Progress Tones** | THE DIAL, RINGING, BUSY AND CONGESTION TONES OF NINE COUNTRIES | [#dtmf](https://xtm.wbsps.ca/#dtmf) | new module | [web/dtmf-tones.ts](https://github.com/WardBeckSystems/DTMFtones.WBSps.ca/blob/main/web/dtmf-tones.ts) |
| **DTMFD DTMF Decoder and Tone Detector** | NAMES THE TELEPHONE TONES THAT IT HEARS | [#dtmf](https://xtm.wbsps.ca/#dtmf) | new module | [web/tone-detector.ts](https://github.com/WardBeckSystems/DTMFtones.WBSps.ca/blob/main/web/tone-detector.ts) |
| **DTMFM T9 Message** | SENDS A TEXT MESSAGE AS KEYPAD TONES | [#dtmf](https://xtm.wbsps.ca/#dtmf) | new module | [web/t9.ts](https://github.com/WardBeckSystems/DTMFtones.WBSps.ca/blob/main/web/t9.ts) |
| **DTMFT T9 Detection** | SHOWS A TEXT MESSAGE THAT IT HEARS AS KEYPAD TONES | [#dtmf](https://xtm.wbsps.ca/#dtmf) | new module | [web/t9.ts](https://github.com/WardBeckSystems/DTMFtones.WBSps.ca/blob/main/web/t9.ts) |
<!-- /made:top -->

The telephone tone generator of the [XTM](https://xtm.wbsps.ca/#dtmf), in its TONES views.

| Section | Tones |
|---|---|
| DIAL PAD | The sixteen DTMF (Dual-Tone Multi-Frequency) keys of ITU-T Q.23: 0–9, `*`, `#`, A, B, C, D |
| CALL PROGRESS | Dial, ringback, busy, reorder, call waiting, off hook, Special Information Tone (North American) |
| TRUNK MF R1 | 1–9, 0, KP, ST, and 2600 Hz supervision |
| DECODER | The DTMF digits that are heard, as a string |
| TONE DETECTOR | The name and length of each tone heard: DTMF, call progress (BUSY or REORDER by the burst), MF R1, 2600 Hz |

The digit keys carry the telephone letters. **DIAL** plays the whole number in the field (100 ms a key, 100 ms gaps,
a comma waits 2 s); push it again to stop.

A dial pad key sounds while it is held (at least 100 ms), also from the computer's keys. The others stay on until
pushed again. Sound goes to the picked output of this computer; if that output is gone, nothing plays elsewhere.

| Keypad | 1209 Hz | 1336 Hz | 1477 Hz | 1633 Hz |
|---|---|---|---|---|
| **697 Hz** | 1 | 2 | 3 | A |
| **770 Hz** | 4 | 5 | 6 | B |
| **852 Hz** | 7 | 8 | 9 | C |
| **941 Hz** | * | 0 | # | D |

The decoder and detector listen to this generator or to a picked input of this computer, only while the view is on
screen. A tone counts when its frequencies are within about 1.5 % and are most of the sound. MF 7 (700 + 1500 Hz) is
that close to key 3 (697 + 1477 Hz): a 3 that is sent more than about 0.5 % high may be read as MF 7.

Test: `node test/dtmf-tones.test.mjs` (Node 24).

Licence: Apache-2.0 (see LICENSE and NOTICE).

## How to use

<!-- made:use -->
Open the XTM at [#dtmf](https://xtm.wbsps.ca/#dtmf).

**DTMF DTMF Tone Generator**

1. PICK the output at OUTPUT.
2. SET LEVEL.
3. HOLD a key of the pad. The tone plays.
4. PUSH BUSY or DIAL TONE to leave it on.
5. PUSH it again to stop.

**DTMFI International Call Progress Tones**

1. PICK the output at OUTPUT of the dial pad.
2. PUSH a country's tone.
3. PUSH it again to stop.

**DTMFD DTMF Decoder and Tone Detector**

1. PICK the source at SOURCE.
2. PLAY a tone into it.
3. READ the key on the decoder.
4. READ the name and length on the detector.
5. PUSH CLEAR to start again.

**DTMFM T9 Message**

1. TYPE the text in the box.
2. READ the keys under it.
3. PUSH SEND SLOW or SEND FAST.
4. PUSH it again to stop.

**DTMFT T9 Detection**

1. PICK the source on the DECODER.
2. SEND a message into it.
3. READ the text here.
4. PUSH CLEAR on the DECODER to start again.
<!-- /made:use -->

## Ins and outs

<!-- made:io -->
DTMF, DTMFI and DTMFM: in: nothing; out: audio.

DTMFD and DTMFT: in: audio; out: nothing.

It runs in the page of the XTM: no engine in the Audio Tap, so no MXL flow of its own.
<!-- /made:io -->

## Hooks and handles

<!-- made:hooks -->
### Face

| Export | File | What it is |
|---|---|---|
| `const ROW_FREQUENCIES` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | The low tone of each keypad row and the high tone of each column (hertz). |
| `const COLUMN_FREQUENCIES` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | – |
| `const KEYPAD_ROWS` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | The keypad, row by row: A, B, C and D are the fourth column. |
| `const KEY_LETTERS` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | The letters that a telephone prints under its digits. |
| `const PAUSE` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | A pause in a number to dial. |
| `const dialKeys` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | Gives the keys and pauses of a number to dial, in order: spaces, hyphens, brackets and other signs are left out. |
| `const KEYPAD_TONES` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | – |
| `const PROGRESS_TONES` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | What a telephone line says about itself (the Precise Tone Plan). |
| `const COUNTRIES` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | Outside North America. |
| `const WORLD_TONES` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | – |
| `const TRUNK_TONES` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | – |
| `renderTone(tone, sampleRate)` | [web/dtmf-tones.ts](web/dtmf-tones.ts) | Draws one round of a tone, to be looped. |
| `class DtmfView` | [web/dtmf.ts](web/dtmf.ts) | – |
| `const T9_START` | [web/t9.ts](web/t9.ts) | A text message as the presses of a telephone keypad (multi-tap, called T9 here), sent as DTMF (Dual-Tone Multi-Frequency) keys. |
| `const T9_END` | [web/t9.ts](web/t9.ts) | – |
| `encodeT9(text)` | [web/t9.ts](web/t9.ts) | Gives the keys of a text. |
| `decodeT9(keys)` | [web/t9.ts](web/t9.ts) | Gives the text of the keys of a message (without its two marks). |
| `class T9Reader` | [web/t9.ts](web/t9.ts) | Picks the messages out of the keys that the decoder hears, one key at a time. |
| `const SIGNATURES` | [web/tone-detector.ts](web/tone-detector.ts) | – |
| `detect(samples, sampleRate)` | [web/tone-detector.ts](web/tone-detector.ts) | Gives the tone in the latest samples, or null. |
| `class ToneLog` | [web/tone-detector.ts](web/tone-detector.ts) | Makes one entry of each burst out of what detect() says many times a second: a tone counts after two hearings, and it ends after two hearings without it. |
| `const listenerHtml` | [web/tone-listener.ts](web/tone-listener.ts) | – |
| `class Listener` | [web/tone-listener.ts](web/tone-listener.ts) | – |
| `class TonePlayer` | [web/tone-player.ts](web/tone-player.ts) | – |

`data-*` handles (the code looks for them): `data-device`, `data-dtmf`, `data-dtmf-clear`, `data-dtmf-dial`, `data-dtmf-encoded`, `data-dtmf-forget`, `data-dtmf-level`, `data-dtmf-log`, `data-dtmf-message`, `data-dtmf-number`, `data-dtmf-output`, `data-dtmf-pause`, `data-dtmf-said`, `data-dtmf-send`, `data-dtmf-source`.

`data-*` marks (the face writes them; the XTM's shell or CSS reads them): `data-dtmf-digit`, `data-dtmf-digits`, `data-dtmf-length`, `data-dtmf-listening`, `data-dtmf-t9`, `data-dtmf-t9state`, `data-dtmf-tone`, `data-rack-units`.
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
Build and test:

```sh
# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

## Reuse it

<!-- made:reuse -->
- **As a face**: the XTM mounts this repo as `DTMFtones.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder. The XTM uses it so (`src/app.ts`):

  ```ts
  mountLazy(document.getElementById('dtmfStage'), () => import('../DTMFtones.WBSps.ca/web/dtmf'), (loaded, element) => new loaded.DtmfView(element).build());
  ```
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
