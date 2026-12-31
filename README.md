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

## Manual

<!-- made:manual -->
The same manual is in the console: put the pointer on the module and press **?**.

- DTMF DTMF Tone Generator
- DTMFI International Call Progress Tones
- DTMFD DTMF Decoder and Tone Detector
- DTMFM T9 Message
- DTMFT T9 Detection

### DTMF DTMF Tone Generator

#### What it is for

The DTMF module makes the tones of a telephone. DTMF (Dual-Tone Multi-Frequency) is the pair of tones that each key of a telephone sends. Use it to dial into a line, or to test equipment that listens for keys.

#### How it works

The tones are made in this page and play on the output that you pick, so the module does not need the Audio Tap. The generator has three parts. DIAL PAD has the 16 keys and dials a whole number. NORTH AMERICA has the tones that a telephone line plays to a caller. TRUNK MF R1 has the tones that telephone exchanges used between them. A dial pad key sounds while you hold it. A tone on the other two parts stays on until you push its key again. LEVEL and OUTPUT are on the dial pad and work for the telephone modules together.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Number box** | Holds the number to dial, with 40 characters at most. You can write 0 to 9, \*, #, A to D, and a comma for a pause. |
| 2 | **Status line** | Shows PUSH A KEY, or the key that sounds. |
| 3 | **Keys 0 to 9, \*, #, A to D** | Send the two tones of the key while you hold it, for 0.1 s at least. The same keys of your computer keyboard work too. |
| 4 | **, PAUSE** | Adds a pause of 2 s to the number. |
| 5 | **DIAL SLOW** | Dials the number in the box at five keys each second. Push it again to stop. |
| 6 | **DIAL FAST** | Dials the number with shorter tones of 70 ms. |
| 7 | **CLEAR** | Empties the number box. |
| 8 | **LEVEL** | Sets the level from −40 to 0 dBFS. It starts at −12 dBFS. A move of the slider stops the tone. |
| 9 | **OUTPUT** | Selects the output of this computer. It starts at COMPUTER OUTPUT. |
| 10 | **DIAL TONE, RINGBACK, BUSY and REORDER** | On the NORTH AMERICA module. Play what a caller hears: the line is ready, the other telephone rings, it is busy, or the network is full. |
| 11 | **CALL WAITING, OFF HOOK and SIT** | On the NORTH AMERICA module. Play the second-call tone, the tone of a handset that is not hung up, and the SIT (Special Information Tone) before a recorded message. |
| 12 | **1 to 9, 0, KP and ST** | On the TRUNK MF R1 module. Play the MF R1 digits of a trunk line. KP starts a number and ST ends it. |
| 13 | **2600** | On the TRUNK MF R1 module. Plays the 2600 Hz supervision tone of a trunk line that is free. |

#### How to dial a number into a line

1. Pick the output that feeds the telephone line at OUTPUT.
2. Set LEVEL.
3. Write the number in the number box.
4. Push , PAUSE where the line needs time.
5. Push DIAL SLOW.

**Result:** The keys sound one after the other, and the line dials the number.

#### How to send one key to a menu

1. Wait for the voice of the menu.
2. Hold the key on the pad until the menu reacts.
3. Let the key go.

**Result:** The menu goes to the next step.

#### How to play a busy tone in a program

1. Go to the NORTH AMERICA module.
2. Push BUSY.
3. Push BUSY again at the end.

**Result:** The tone plays with its own rhythm until the second push.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| No tone comes from the loudspeaker. | LEVEL is too low, or OUTPUT is set to another output. | Raise LEVEL and pick the right output at OUTPUT. |
| The line misses some of the keys. | The tones are too short for the equipment. | Use DIAL SLOW, or hold each key longer. |
| The tone stops when you set the level. | A move of LEVEL stops the tone. | Set LEVEL first, then push the key again. |

#### Good to know

- When the output that you picked is gone, the tones do not play on another output.

### DTMFI International Call Progress Tones

#### What it is for

The DTMFI plays the telephone tones of nine countries. Use it when a program or a test needs the right ringing or busy tone for a place outside North America.

#### How it works

Each country has four tones: DIAL, RING, BUSY and CONG (congestion, when the network is full). Each tone has the frequencies and the rhythm of that country. A tone stays on until you push its key again, or until you push another key. The tones are made in this page. They use LEVEL and OUTPUT of the dial pad on the DTMF module, because this module has no level of its own.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Country rows** | Show the nine countries: UNITED KINGDOM, FRANCE, GERMANY, ITALY, BRAZIL, JAPAN, CHINA, INDIA and AUSTRALIA. |
| 2 | **DIAL** | Plays the tone of a line that is ready to dial. |
| 3 | **RING** | Plays what the caller hears while the other telephone rings. |
| 4 | **BUSY** | Plays the tone of a line that is in use. |
| 5 | **CONG** | Plays the tone of a network that is full. |

#### How to play the ringing tone of a country

1. Set LEVEL and OUTPUT on the DTMF module.
2. Find the row of the country.
3. Push RING.
4. Push RING again when the call is answered.

**Result:** The tone plays with the rhythm of that country and stops at the second push.

#### How to compare the busy tones of two countries

1. Push BUSY of the first country and listen.
2. Push BUSY of the second country.
3. Listen for the pitch and the speed.

**Result:** You hear which tone belongs to which country.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| No tone comes. | LEVEL or OUTPUT on the DTMF module is wrong. | Set both on the dial pad of the DTMF module. |
| A tone does not stop. | The tones stay on until the next push. | Push the key of that tone again. |

### DTMFD DTMF Decoder and Tone Detector

#### What it is for

The DTMFD listens for telephone tones and tells which ones it hears. Use it to read the number that somebody dials, or to find out which tone is on a line.

#### How it works

The module comes in two parts. The decoder reads DTMF (Dual-Tone Multi-Frequency) keys and writes them in a row. The tone detector names each telephone tone and shows how long it was. Both listen to the source that you pick on the decoder: an input of this computer or the generator of this view. The work is done in this page, without the Audio Tap. A key counts when it is above −50 dBFS and its two tones differ by 8 dB at most. The module listens only while this view is on the screen.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **SOURCE** | Selects OFF, THIS GENERATOR, COMPUTER INPUT or another input. COMPUTER INPUT is selected each time you open the view. |
| 2 | **Key screen** | Shows the key that sounds now. It shows LISTENING, INPUT GONE or OFF when there is no key. |
| 3 | **Digits** | Show the last 48 keys. A comma is a pause. |
| 4 | **CLEAR** | Empties the digits and the lists. |
| 5 | **Tone name** | On the TONE DETECTOR module. Names the tone that sounds, for example DIAL TONE or BUSY, and shows its length in s. |
| 6 | **Tone list** | On the TONE DETECTOR module. Shows the last ten tones with their lengths. |

#### How to read a number from a telephone line

1. Connect the line to an input of this computer.
2. Pick that input at SOURCE.
3. Allow the microphone when the browser asks.
4. Push CLEAR.
5. Let the person dial.
6. Read the digits.

**Result:** The digits show the number in the order of the keys.

#### How to test the decoder with the generator

1. Pick THIS GENERATOR at SOURCE.
2. Hold a key on the dial pad of the DTMF module.
3. Look at the key screen.

**Result:** The key screen shows the key that you hold.

#### How to find out which tone is on a line

1. Pick the input at SOURCE.
2. Wait until the tone sounds.
3. Read its name on the TONE DETECTOR.
4. Wait until the tone ends, if it is BUSY or REORDER.

**Result:** The list shows the name and the length of the tone.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The screen shows LISTENING, but no key comes. | The level is too low, or SOURCE is the wrong input. | Pick the right input and raise its level above −50 dBFS. |
| The browser gives no sound to the module. | The microphone is not allowed for this page. | Allow the microphone in the settings of the browser. |
| The screen shows INPUT GONE. | The input was disconnected. | Connect it again, or pick another input at SOURCE. |
| Keys are missing after you went to another view. | The module listens only while its view is on the screen. | Keep this view open. |

### DTMFM T9 Message

#### What it is for

The DTMFM sends a text message as telephone key tones. T9 here means text on nine keys: a letter is one or more pushes of the key that carries it. Use it to send words over a line that passes sound only.

#### How it works

You write the text, and the module changes each letter into the pushes of a telephone keypad. The code starts with A and ends with B, so that the receiver knows where the message is. The key # is a space. A 0 stands between two letters of the same key. The tones are DTMF (Dual-Tone Multi-Frequency) and are made in this page. They use LEVEL and OUTPUT of the DTMF module. The T9 Detection module reads the message at the other end.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Message box** | Holds the text, with 160 characters at most: letters, digits and the signs . , ? ! ' - |
| 2 | **Keys screen** | Shows the keys that will be sent. |
| 3 | **SEND SLOW** | Sends the message at five keys each second. Push it again to stop. |
| 4 | **SEND FAST** | Sends the message with shorter tones. |

#### How to send a message to another computer

1. Set LEVEL and OUTPUT on the DTMF module.
2. Open this view on the other computer and pick its input at SOURCE.
3. Write the text in the message box.
4. Push SEND SLOW.
5. Read T9 Detection on the other computer.

**Result:** The other computer shows your text.

#### How to try a message on this computer

1. Pick THIS GENERATOR at SOURCE of the decoder.
2. Write a short text.
3. Push SEND FAST.
4. Look at the T9 Detection module.

**Result:** The text comes back on the T9 Detection module.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| Nothing is sent. | The message box is empty, or has only signs that the module does not know. | Write letters or digits and look at the keys screen. |
| The far end reads wrong letters. | The line loses some of the short tones. | Use SEND SLOW and raise LEVEL. |
| A message takes very long. | One letter can need several keys. | Write a shorter text, or use SEND FAST. |

### DTMFT T9 Detection

#### What it is for

The DTMFT shows a text message that comes as telephone key tones. Use it at the far end of a line to read what the T9 Message module sends.

#### How it works

The module takes the keys that the DTMF decoder hears and changes them back into letters. It has no source and no keys of its own: SOURCE and CLEAR are on the decoder beside it. A message starts at the key A and ends at the key B. Keys that come without this start are a normal telephone number, so the module does not show them as text.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Text screen** | Shows the letters of the message as they come. |
| 2 | **State line** | Shows NO T9 MESSAGE HEARD, T9 ENCODED · RECEIVING, or T9 MESSAGE when the message is complete. |

#### How to receive a text message

1. Pick the input at SOURCE of the DTMF decoder.
2. Push CLEAR there.
3. Ask the other person to send the message.
4. Wait until the state line shows T9 MESSAGE.
5. Read the text.

**Result:** The screen shows the whole text.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| Keys come on the decoder, but no text shows here. | The start key A was not heard, or the keys are a telephone number. | Ask for the message again, and keep this view open. |
| The state line stays at RECEIVING. | The end key B was not heard. | Push CLEAR on the decoder and ask for the message again. |
| Some letters are wrong. | The line lost a tone. | Ask the sender to use SEND SLOW. |
<!-- /made:manual -->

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
