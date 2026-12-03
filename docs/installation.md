# Installation

## Requirements

UNDULA requires **Python 3.10 or newer** (`3.10` through `3.13` are tested in CI). It is primarily designed for GPU execution in double precision on an **NVIDIA GPU with CUDA 12**, while a CPU backend is also available for small tiles, tests, and the quickstart examples.

## Install from GitHub

Clone the [UNDULA repository](https://github.com/thomasvrussell/undula) and install into a virtual environment:

=== "GPU + CPU (Recommended)"

    For full `512 × 512` runs on an NVIDIA GPU with CUDA 12 alongside the fast CPU NUFFT engine:

    ```bash
    git clone https://github.com/thomasvrussell/undula.git
    cd undula
    python -m venv .venv
    source .venv/bin/activate
    python -m pip install --upgrade pip
    python -m pip install -e '.[fast,gpu]'
    ```

=== "CPU Only"

    For small tiles, unit tests, and the `128 × 128` CPU quickstart (~4–6 GB RAM):

    ```bash
    git clone https://github.com/thomasvrussell/undula.git
    cd undula
    python -m venv .venv
    source .venv/bin/activate
    python -m pip install --upgrade pip
    python -m pip install -e '.[fast]'
    ```

=== "With Level-2 FITS and PSF Helpers"

    Include optional astronomy packages for reading calibrated Level-2 FITS files, preparing STPSF grids, and fitting native source positions:

    ```bash
    python -m pip install -e '.[fast,gpu,fits,stpsf,position]'
    ```

!!! note "Lightweight import"

    The core package requires only `numpy>=1.24`, `scipy>=1.10`, and `galsim>=2.4`. Importing `undula` loads NumPy alone; `astropy`, `galsim`, and GPU libraries are loaded only when called.

## Optional Dependencies

| Extra | Packages | Purpose |
| --- | --- | --- |
| `fast` | `finufft>=2.2` | Fast CPU NUFFT transforms (recommended for every install) |
| `gpu` | `cupy-cuda12x`, `cufinufft>=2.2` | Double-precision GPU backend for CUDA 12 |
| `fits` | `astropy>=5.3` | Reading and writing calibrated Level-2 FITS files (`undula.workflow`, `undula.io.level2`) |
| `stpsf` | `astropy>=5.3`, `pysiaf` | Preparing effective-PSF grids from STPSF outputs (`undula.io.stpsf`) |
| `position` | `astropy>=5.3`, `photutils>=2.0` | Native-frame source centroiding and position fitting (`undula.io.position`) |
| `dev` | `pytest>=7.0`, `pytest-cov`, `ruff`, `PyYAML>=6` | Running tests and linting |

!!! warning "PSF grids are supplied as inputs"

    UNDULA does not run a PSF simulator internally during differencing; you pass precomputed effective-PSF grids (or constant stamps) as inputs. When generating Roman WFI or JWST/NIRCam grids with `stpsf`, use the same `stpsf` version for simulated images and differencing kernels (see [Issues](issue.md#stpsf-version-consistency)).

## Quick Check

Confirm that `undula` imports cleanly and check the installed version:

```bash
python -c "import undula; print(undula.__version__)"
```

On a GPU machine, check that CuPy and `cuFINUFFT` detect your device:

```bash
python -c "import cupy, cufinufft; print('GPUs:', cupy.cuda.runtime.getDeviceCount())"
```

## Environment Variables on Clusters

Two environment variables are helpful on shared GPU nodes and multi-core CPUs:

```bash
# Keep batched cuFINUFFT plans within 40 GB VRAM (e.g., on one A100 at 512 x 512)
export UNDULA_GPU_MAX_TRANS=2

# Set worker count and avoid nested OpenMP threads during parallel CPU response builds
export UNDULA_CPU_THREADS=8
export OMP_NUM_THREADS=1
```

!!! tip "Running the test suite"

    With `.[fast,dev]` installed, you can run the quick test tier in a few minutes:

    ```bash
    pytest -m "not heavy and not nested"
    ```
