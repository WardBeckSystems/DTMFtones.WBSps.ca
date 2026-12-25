# DTMF tones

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
