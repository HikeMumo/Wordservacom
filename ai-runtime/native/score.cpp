#include <pybind11/pybind11.h>
#include <pybind11/stl.h>
#include <cmath>
#include <stdexcept>
#include <vector>

namespace py = pybind11;

static double cosine_similarity(const std::vector<double>& left,
                                const std::vector<double>& right) {
    if (left.empty() || left.size() != right.size()) {
        throw std::invalid_argument("Vectors must be non-empty and have equal lengths.");
    }
    double dot = 0.0, left_norm = 0.0, right_norm = 0.0;
    for (std::size_t i = 0; i < left.size(); ++i) {
        dot += left[i] * right[i];
        left_norm += left[i] * left[i];
        right_norm += right[i] * right[i];
    }
    if (left_norm == 0.0 || right_norm == 0.0) {
        throw std::invalid_argument("Zero-length vectors cannot be compared.");
    }
    return dot / (std::sqrt(left_norm) * std::sqrt(right_norm));
}

PYBIND11_MODULE(worldserva_native, module) {
    module.doc() = "WorldServa native C++ helpers exposed to Python with pybind11";
    module.def("cosine_similarity", &cosine_similarity,
               "Compute cosine similarity for two numeric vectors.");
}
