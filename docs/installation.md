# Installation

Start with the CPU backend for the [four example notebooks](tutorials.md#four-example-notebooks). Their default 128 × 128 tiles need about 2–4 GB of RAM. Add GPU support for the 512 × 512 paper examples.

## Requirements

UNDULA v0.8.0 requires **Python 3.10 or newer**. CI tests Python 3.10 through 3.13. The default installation includes `numpy>=1.24`, `scipy>=1.10`, `galsim>=2.4`, `finufft>=2.2`, `astropy>=5.3`, and `pysiaf`. Importing `undula` loads NumPy alone; all other libraries load lazily when called.

## Install from GitHub

Check out the [v0.8.0 release](https://github.com/thomasvrussell/undula/tree/v0.8.0) and create a virtual environment. The commands below use a POSIX shell.

```bash
git clone --branch v0.8.0 https://github.com/thomasvrussell/undula.git
cd undula
python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
```

Install the default CPU package, or add optional extras for GPU acceleration or source position fitting.

=== "Laptop or CPU"

    ```bash
    python -m pip install -e .
    ```

=== "NVIDIA GPU and CPU"

    ```bash
    python -m pip install -e '.[gpu]'
    ```

    The GPU backend requires CUDA 12 runtime libraries on the system, including `libcudart.so.12`, `libcufft.so.11` and `libcusolver.so.11`.

=== "With position fitting"

    To add native-frame source position fitting, include the `position` extra.

    ```bash
    python -m pip install -e '.[position]'
    ```

## Optional dependencies

| Extra | Packages | Purpose |
| --- | --- | --- |
| `gpu` | `cupy-cuda12x`, `cufinufft>=2.5.0` | GPU backend for CUDA 12 |
| `position` | `photutils>=2.0` | Native-frame source position fitting |
| `dev` | `pytest>=7.0`, `pytest-cov`, `ruff`, `PyYAML>=6` | Tests and linting |

!!! note "Preparing PSF inputs"

    The default installation includes `astropy` and `pysiaf` for the PSF preparation helpers. Supply precomputed stamps or ePSF grids to the solver. For Roman WFI, [match the STPSF versions](issue.md#stpsf-version-consistency) used for the simulated exposures and kernels.

## Quick check

The installed version should print `0.8.0`.

```bash
python -c "import undula; print(undula.__version__)"
```

For a GPU installation, also check that the CUDA libraries load and that CuPy sees a device.

```bash
python -c "import cupy, cufinufft; print(cupy.cuda.runtime.getDeviceCount())"
```

## Environment variables on clusters

Set the thread limits before starting Python. These are the CPU example settings for an eight-core allocation.

```bash
export OPENBLAS_NUM_THREADS=1
export OMP_NUM_THREADS=1
export UNDULA_CPU_THREADS=8
```

For GPU examples, cap concurrent cuFINUFFT transforms. Keep OpenBLAS at one thread for parallel JWST loading. GPU host work uses up to eight workers unless `WorkflowConfig.load_workers` is lower.

```bash
export UNDULA_GPU_MAX_TRANS=2
```

See [runtime controls](api.md#runtime-controls) for backend-specific behavior.

!!! tip "Test the installation"

    With `.[dev]` installed, run `pytest -q tests` from the software repository. For an end-to-end science check, follow the [quickstart](tutorials.md#cpu-quickstart).
