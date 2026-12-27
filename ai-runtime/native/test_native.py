import unittest

try:
    import worldserva_native
except ImportError:
    worldserva_native = None


@unittest.skipIf(worldserva_native is None, "native extension is not built")
class NativeSimilarityTests(unittest.TestCase):
    def test_identical_vectors(self):
        self.assertAlmostEqual(worldserva_native.cosine_similarity([1, 0], [1, 0]), 1.0)

    def test_orthogonal_vectors(self):
        self.assertAlmostEqual(worldserva_native.cosine_similarity([1, 0], [0, 1]), 0.0)

    def test_rejects_mismatched_vectors(self):
        with self.assertRaises(ValueError):
            worldserva_native.cosine_similarity([1], [1, 2])


if __name__ == "__main__":
    unittest.main()
