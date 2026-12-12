# Musical review — Signal Lantern (synthetic)

All events, instructions and render settings here were invented for this example. Each section below is a separate local draft, not a Review Service record. No recordings or external sounds were used.

## `composition-draft`

**Question:** Does a returning motif lead to a more final last phrase without changing tempo or meter?

```abc
X:1
T:Signal Lantern
M:4/4
L:1/4
Q:1/4=120
K:C
C E G2 | F E D2 | C E G2 | F D C2 |
```

**Evidence / finding:** Observed in the score: bars 1 and 3 repeat exactly. The descent ends on D in bar 2, but on C in bar 4. Inference: returning to C should feel more settled; this was not a listening test.

**Result:** `continue` with the motif. **Next:** In a reversible A/B, change only bar 4's final note from C to D and check which ending better gives the intended sense of arrival.

## `take-to-music`

**Question:** Does a small timing correction retain the melodic seed, and what was actually reused?

**Evidence / finding:** Observed in the synthetic receipt: the three onsets move from 0, 600, and 1000 ms to 0, 500, and 1000 ms; pitches remain C, E, G. The second note moves 100 ms earlier. `nearest-500-ms-grid-v1` is a `notes-only` route; no audio was used. With the source link missing or the output timing inconsistent, attribution returns `unknown`.

**Result:** `continue` for this tighter grid; `hold` attribution without the receipt. **Next:** Compare the unquantized and quantized phrasing before deciding the later onset was an error rather than intentional timing.

## `instrument-replay`

**Question:** Does the control respond audibly in principle, and can the same settings be repeated?

**Evidence / finding:** The original `integer-triangle-v1` fixture renders the score above at 8 kHz, mono, 16-bit PCM. At velocity 96, independent calls return equal PCM bytes. Lowering velocity to 48 halves the peak (12,000 → 6,000) while keeping 64,000 frames. Observable here: gain response and replay of the fixture. Not tested: listening, a production instrument, a Studio picker, or device playback. The toy takes no external samples or models.

**Result:** `continue` to a synthetic UI check; not a production release. **Next:** Present a selectable preset and velocity control; demonstrate the two settings, reopen the saved revision, and confirm that the same settings and expected response return.

## Reproduce from the repository root

```sh
cd skills/miadi-review-musical-composition/examples
python3 -IB synthetic_review.py
python3 -B -m unittest discover -v
```

Expected: five tests pass; the JSON reports the bar return and ending notes `[62, 60]`, onset deltas `[0, -100, 0]` with missing-source `unknown`, equal replay, and the two peak values above. Only original note events and in-memory PCM are computed. There is no network call, input-file argument, uploaded media, or generated service review.
