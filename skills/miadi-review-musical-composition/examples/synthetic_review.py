"""Offline teaching fixture. Uses only the original, hard-coded musical events below."""

from hashlib import sha256
import json
import struct

# (MIDI pitch, beats) in C, at 120 BPM. Integral frequencies suit the toy synth.
SCORE = (
    ((60, 1), (64, 1), (67, 2)),
    ((65, 1), (64, 1), (62, 2)),
    ((60, 1), (64, 1), (67, 2)),
    ((65, 1), (62, 1), (60, 2)),
)
SYNTHETIC_TAKE = ((0, 60), (600, 64), (1000, 67))
QUANTIZE_RECEIPT = {
    'source': 'synthetic-events-v1',
    'output': 'synthetic-grid-v1',
    'method': 'nearest-500-ms-grid-v1',
    'onsets_ms': [0, 500, 1000],
}
SAMPLE_RATE = 8000
FRAMES_PER_BEAT = SAMPLE_RATE // 2
FREQUENCIES = {60: 262, 62: 294, 64: 330, 65: 349, 67: 392}


def quantize(events):
    return tuple((((ms + 250) // 500) * 500, pitch) for ms, pitch in events)


def lineage(receipt):
    # This checks the known fixture, not arbitrary production provenance.
    match = (
        receipt.get('source') == 'synthetic-events-v1'
        and receipt.get('output') == 'synthetic-grid-v1'
        and receipt.get('method') == 'nearest-500-ms-grid-v1'
        and receipt.get('onsets_ms') == [ms for ms, _ in quantize(SYNTHETIC_TAKE)]
    )
    return 'notes-only' if match else 'unknown'


def render(score, velocity):
    pcm = bytearray()
    for bar in score:
        for pitch, beats in bar:
            frames = FRAMES_PER_BEAT * beats
            for i in range(frames):
                phase = (i * FREQUENCIES[pitch]) % SAMPLE_RATE
                triangle = SAMPLE_RATE // 2 - abs(2 * phase - SAMPLE_RATE)
                envelope = min(i, frames - 1 - i, 64)
                pcm.extend(struct.pack('<h', triangle * velocity * envelope // (32 * 64)))
    return bytes(pcm)


def describe(pcm):
    return {
        'frames': len(pcm) // 2,
        'peak_sample': max(abs(v) for (v,) in struct.iter_unpack('<h', pcm)),
        'pcm_sha256': sha256(pcm).hexdigest(),
    }


if __name__ == '__main__':
    output = render(SCORE, 96)
    print(json.dumps({
        'composition-draft': {
            'bar_3_repeats_bar_1': SCORE[0] == SCORE[2],
            'bar_2_and_4_final_midi': [SCORE[i][-1][0] for i in (1, 3)],
        },
        'take-to-music': {
            'route': lineage(QUANTIZE_RECEIPT),
            'onset_deltas_ms': [after - before for (after, _), (before, _) in zip(quantize(SYNTHETIC_TAKE), SYNTHETIC_TAKE)],
            'without_source_link': lineage({**QUANTIZE_RECEIPT, 'source': None}),
        },
        'instrument-replay': {
            'preset': 'integer-triangle-v1',
            'sample_rate_hz': SAMPLE_RATE,
            'replay_equal': render(SCORE, 96) == output,
            'velocity_96': describe(output),
            'velocity_48': describe(render(SCORE, 48)),
        },
    }, indent=2))
