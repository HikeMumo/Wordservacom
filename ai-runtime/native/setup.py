from setuptools import setup, Extension
import pybind11

extension = Extension(
    "worldserva_native",
    ["score.cpp"],
    include_dirs=[pybind11.get_include()],
    language="c++",
    extra_compile_args=["-O3", "-std=c++17"],
)

setup(
    name="worldserva-native",
    version="0.1.0",
    description="WorldServa native C++ helpers",
    ext_modules=[extension],
    zip_safe=False,
)
