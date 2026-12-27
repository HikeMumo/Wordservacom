# WorldServa native extension

This package is the C++ extension boundary for Python services. It is built with **pybind11**, the default choice when Python needs to call a maintained C++ library or performance-critical native routine.

The native helper provides cosine similarity for numeric vectors. The Python gateway exposes it through the authenticated `/v1/similarity` endpoint, and the Node.js AI orchestration layer can call it as a model tool when vector comparison is useful. The normal chat path remains independent of native code, so a native-extension issue cannot disable ordinary chat.

## Build and test

The AI runtime Docker image installs this extension during image build. To test locally from this directory:

```bash
python -m pip install pybind11 setuptools
python setup.py build_ext --inplace
python -c "import worldserva_native; print(worldserva_native.cosine_similarity([1, 0], [1, 0]))"
```

## When to use the other interfaces

- **Cython:** add it only after profiling identifies a Python-only hot path. It compiles Python-like code and should be introduced around measured bottlenecks, not pre-emptively.
- **ctypes:** use Python's standard-library module when integrating an existing stable C ABI/shared library. It requires no pip dependency.
- **CPython C API:** avoid for now; manual reference counting and maintenance are not justified by a measured requirement.

Do not load untrusted native libraries or accept library paths from user input. Native code runs with the gateway process's permissions.
