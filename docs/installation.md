# Installation

Start with the CPU backend for the [four example notebooks](tutorials.md#four-example-notebooks). Their default 128 × 128 tiles need about 2–4 GB of RAM. Add GPU support for the 512 × 512 paper examples.

## Requirements

UNDULA v0.7.8 requires **Python 3.10 or newer**. CI tests Python 3.10 through 3.13. The core dependencies are `numpy>=1.24`, `scipy>=1.10` and `galsim>=2.4`. Importing `undula` loads only NumPy among these libraries. Astropy, GalSim and GPU libraries load when needed.

## Install from GitHub

Check out the [v0.7.8 release](https://github.com/thomasvrussell/undula/tree/v0.7.8) and create a virtual environment. The commands below use a POSIX shell.

```bash
git clone --branch v0.7.8 https://github.com/thomasvrussell/undula.git
cd undula
python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
```

Choose the extras for your machine. Both paths include FINUFFT and the astronomy helpers used by the examples.

=== "Laptop or CPU"

    ```bash
    python -m pip install -e '.[fast,stpsf]'
    ```

=== "NVIDIA GPU and CPU"

    ```bash
    python -m pip install -e '.[fast,gpu,stpsf]'
    ```

    The GPU backend requires CUDA 12 runtime libraries on the system, including `libcudart.so.12`, `libcufft.so.11` and `libcusolver.so.11`.

=== "FITS and position fitting"

    To add source position fitting on a CPU installation, include the `position` extra.

    ```bash
    python -m pip install -e '.[fast,fits,stpsf,position]'
    ```

## Optional dependencies

| Extra | Packages | Purpose |
| --- | --- | --- |
| `fast` | `finufft>=2.2` | Fast CPU nonuniform FFTs |
| `gpu` | `cupy-cuda12x`, `cufinufft>=2.5.0` | GPU backend for CUDA 12 |
| `fits` | `astropy>=5.3` | Level-2 FITS I/O |
| `stpsf` | `astropy>=5.3`, `pysiaf` | Prepare ePSF grids from STPSF outputs |
| `position` | `astropy>=5.3`, `photutils>=2.0` | Native-frame source position fitting |
| `dev` | `finufft>=2.2`, `pytest>=7.0`, `pytest-cov`, `ruff`, `PyYAML>=6` | Tests and linting |

!!! note "Preparing PSF inputs"

    The `stpsf` extra provides dependencies for the preparation helpers. Supply precomputed stamps or ePSF grids to the solver. For Roman WFI, [match the STPSF versions](issue.md#stpsf-version-consistency) used for the simulated exposures and kernels.

## Quick check

The installed version should print `0.7.8`.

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

    With `.[dev]` installed, run `pytest -q tests` from the software repository. For an end-to-end science check, follow the [CPU quickstart](tutorials.md#cpu-quickstart).
