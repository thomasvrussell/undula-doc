# Installation

## Requirements

- **Python:** `3.10` or newer (`3.10`, `3.11`, `3.12`, and `3.13` are tested in CI).
- **GPU (recommended for real data):** An NVIDIA GPU with double-precision (`float64`) support and **CUDA 12** (`cupy-cuda12x` and `cufinufft>=2.2`).
- **CPU:** Supported via `finufft>=2.2` for small tiles, unit tests, and the CPU quickstart (`128 × 128` tile, ~4–6 GB RAM).

## Installing from GitHub

Clone the [UNDULA repository](https://github.com/thomasvrussell/undula) and install in a clean virtual environment:

=== "GPU + Fast CPU (Recommended)"

    For production runs on an NVIDIA GPU with CUDA 12 (alongside the fast CPU NUFFT backend):

    ```bash
    git clone https://github.com/thomasvrussell/undula.git
    cd undula
    python -m venv .venv
    source .venv/bin/activate
    python -m pip install --upgrade pip
    python -m pip install -e '.[fast,gpu]'
    ```

=== "CPU Only"

    For local exploration, tests, and the `128 × 128` CPU quickstart without a GPU:

    ```bash
    git clone https://github.com/thomasvrussell/undula.git
    cd undula
    python -m venv .venv
    source .venv/bin/activate
    python -m pip install --upgrade pip
    python -m pip install -e '.[fast]'
    ```

=== "Full Extras (Level-2 FITS + STPSF + Photutils)"

    If you run the Level-2 FITS workflow, STPSF preparation helpers, or native position fitting:

    ```bash
    python -m pip install -e '.[fast,gpu,fits,stpsf,position]'
    ```

!!! note "Lightweight base import"

    The base dependencies are `numpy>=1.24`, `scipy>=1.10`, and `galsim>=2.4`. Calling `import undula` loads NumPy only; `astropy`, `galsim`, and GPU libraries are imported lazily where needed.

## Optional Extras Reference

| Extra | Packages Installed | When You Need It |
| --- | --- | --- |
| `fast` | `finufft>=2.2` | Fast CPU NUFFT transforms (recommended for all installs) |
| `gpu` | `cupy-cuda12x`, `cufinufft>=2.2` | Double-precision GPU execution on CUDA 12 devices |
| `fits` | `astropy>=5.3` | Reading and writing calibrated Level-2 FITS exposures (`undula.workflow`, `undula.io.level2`) |
| `stpsf` | `astropy>=5.3`, `pysiaf` | Building effective-PSF grids from STPSF outputs (`undula.io.stpsf`) |
| `position` | `astropy>=5.3`, `photutils>=2.0` | Native-frame source centroiding and position fitting (`undula.io.position`) |
| `dev` | `pytest>=7.0`, `pytest-cov`, `ruff`, `PyYAML>=6` | Running the test suite and linter |

!!! warning "PSF simulators are not bundled"

    UNDULA never invokes a PSF simulator automatically during differencing. Effective-PSF grids (or single constant ePSF stamps) are supplied as inputs. If you generate Roman WFI or JWST/NIRCam PSF grids with `stpsf`, keep the `stpsf` version consistent between simulations and kernels (see [Issues](issue.md#stpsf-version-consistency)).

## Verifying Your Installation

Check the installed version and verify your NUFFT / GPU stack:

```bash
python -c "import undula; print(undula.__version__)"
```

To verify that the GPU backend sees your CUDA device:

```bash
python -c "import cupy, cufinufft; print('GPUs:', cupy.cuda.runtime.getDeviceCount())"
```

## Runtime Environment Variables

Two environment variables help tune memory and thread behavior on HPC clusters (such as NERSC Perlmutter):

```bash
# Limit concurrent cuFINUFFT sub-batches on 40 GB GPUs (e.g., A100) for 512 x 512 tiles
export UNDULA_GPU_MAX_TRANS=2

# Control worker threads during parallel CPU response setup (examples/notebooks)
export UNDULA_CPU_THREADS=8
export OMP_NUM_THREADS=1
```

!!! tip "Running the test suite"

    After installing with `.[fast,dev]` (or `.[fast,gpu,dev]`), run the quick tier with:

    ```bash
    pytest -m "not heavy and not nested"
    ```
