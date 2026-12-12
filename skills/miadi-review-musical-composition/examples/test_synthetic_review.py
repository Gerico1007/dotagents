import struct
import unittest

import synthetic_review as example


class SyntheticReviewTest(unittest.TestCase):
    def test_score_return_and_cadence(self):
        first, second, third, fourth = example.SCORE
        self.assertEqual(first, third)
        self.assertNotEqual(first, second)
        self.assertEqual((second[-1][0], fourth[-1][0]), (62, 60))
        self.assertEqual([sum(beats for _, beats in bar) for bar in example.SCORE], [4] * 4)

    def test_quantization_preserves_notes_and_moves_only_one_onset(self):
        notes = example.SYNTHETIC_TAKE
        revised = example.quantize(notes)
        self.assertEqual([p for _, p in revised], [p for _, p in notes])
        self.assertEqual([a - b for (a, _), (b, _) in zip(revised, notes)], [0, -100, 0])

    def test_missing_or_mismatched_source_does_not_prove_lineage(self):
        receipt = example.QUANTIZE_RECEIPT
        self.assertEqual(example.lineage(receipt), 'notes-only')
        self.assertEqual(example.lineage({**receipt, 'source': None}), 'unknown')
        self.assertEqual(example.lineage({**receipt, 'onsets_ms': [0, 600, 1000]}), 'unknown')

    def test_render_is_nonempty_with_bounded_samples_and_byte_equal_replay(self):
        pcm = example.render(example.SCORE, 96)
        self.assertEqual(pcm, example.render(example.SCORE, 96))
        self.assertEqual(len(pcm), 128_000)
        peak = max(abs(vol) for (vol,) in struct.iter_unpack('<h', pcm))
        self.assertLess(0, peak)
        self.assertLess(peak, 32767)

    def test_control_change_reduces_peak_without_changing_duration(self):
        quiet = example.render(example.SCORE, 48)
        loud = example.render(example.SCORE, 96)
        self.assertEqual(len(quiet), len(loud))
        self.assertNotEqual(quiet, loud)
        peak = lambda pcm: max(abs(vol) for (vol,) in struct.iter_unpack('<h', pcm))
        self.assertLess(peak(quiet), peak(loud))


if __name__ == '__main__':
    unittest.main()
