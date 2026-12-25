# DTMF tones

The telephone tone generator of the [XTM](https://xtm.wbsps.ca/#dtmf), in its TONES views.

| Section | Tones |
|---|---|
| DIAL PAD | The sixteen DTMF (Dual-Tone Multi-Frequency) keys of ITU-T Q.23: 0–9, `*`, `#`, A, B, C, D |
| CALL PROGRESS | Dial, ringback, busy, reorder, call waiting, off hook, Special Information Tone (North American) |
| TRUNK MF R1 | 1–9, 0, KP, ST, and 2600 Hz supervision |

A dial pad key sounds while it is held (at least 100 ms), also from the computer's keys. The others stay on until
pushed again. Sound goes to the picked output of this computer; if that output is gone, nothing plays elsewhere.

| Keypad | 1209 Hz | 1336 Hz | 1477 Hz | 1633 Hz |
|---|---|---|---|---|
| **697 Hz** | 1 | 2 | 3 | A |
| **770 Hz** | 4 | 5 | 6 | B |
| **852 Hz** | 7 | 8 | 9 | C |
| **941 Hz** | * | 0 | # | D |

Test: `node test/dtmf-tones.test.mjs` (Node 24).

Licence: Apache-2.0 (see LICENSE and NOTICE).
