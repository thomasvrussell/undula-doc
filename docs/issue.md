# Issues

!!! tip "Reporting bugs"

    If you run into a bug or installation issue, please open an issue on GitHub: [UNDULA Issues](https://github.com/thomasvrussell/undula/issues).

Below are a few common runtime questions and their fixes.

## GPU Out-of-Memory on `512 × 512` Tiles

!!! warning "Cap concurrent cuFINUFFT sub-batches"

    Each batched `cuFINUFFT` plan allocates workspace that grows with its sub-batch size. Since `v0.7.5`, UNDULA defaults to 3 transforms per sub-batch at `512 × 512`, and `examples/undula_examples.py` sets `UNDULA_GPU_MAX_TRANS=2` by default. On tighter VRAM budgets, set the sub-batch cap explicitly before starting Python:

    ```bash
    export UNDULA_GPU_MAX_TRANS=2
    ```

    This is the setting used in the paper's A100 benchmarks and keeps GPU memory well within 40 GB. It has no effect on CPU runs.

## Slow CPU Response Setup from Nested Threads

!!! info "Keep OpenMP single-threaded inside worker pools"

    When prebuilding exposure responses across multiple CPU workers (as in `examples/undula_examples.py`), OpenMP libraries can spawn extra threads inside each worker if `OMP_NUM_THREADS` is unset.

    Since `v0.7.0`, host `type1_sum` calls use a single FINUFFT thread, and since `v0.7.4` gridded PSF response builds parallelize inside the library when BLAS is confined. On an 8-core machine, set:

    ```bash
    export OPENBLAS_NUM_THREADS=1
    export UNDULA_CPU_THREADS=8
    export OMP_NUM_THREADS=1
    ```

## FITS `BUNIT` Mismatch Errors

!!! failure "Case-sensitive unit prefixes"

    Since `v0.6.2`, `undula.io.level2` and `undula.workflow` check SI prefixes with case sensitivity (`mJy/sr` vs. `MJy/sr`) and verify the `BUNIT` header of `SCI`, `ERR`, and `VAR_*` extensions before fitting.

    If `read_level2` reports a unit mismatch, check the FITS headers of your calibrated files and pass the matching `bunit` string in `WorkflowConfig`.

## STPSF Version Consistency

!!! warning "Match STPSF versions between simulations and kernels"

    Both `stpsf 2.3.0` and `stpsf 2.3.1` are checked versions (`undula.io.STPSF_CHECKED_VERSIONS`). NIRCam stamps match across the two releases, whereas `stpsf 2.3.1` updated how Roman WFI wavefronts are built. Make sure simulated Roman exposures and the ePSF grids used to difference them come from the same `stpsf` version (`undula.io.check_stpsf_version`).

## Conjugate-Gradient `ConvergenceError`

!!! note "Checking masks and regularization"

    UNDULA solves in double precision with default tolerance $\mathrm{tol} = \min(10^{-6}, 10^{-3}\,\lambda)$ and logs every solve's true residual in `summary.json`. If a fit hits `maxiter` without converging, check:

    1. Whether cosmic rays, bad pixels, or saturated cores are properly masked out.
    2. Whether the relative ridge $\lambda$ is set much smaller than the exposure set's dither or roll coverage supports (the paper uses `ridge=0.004` for multi-reference fits and `ridge=0.0063` for single-reference joint fits).
    3. Whether `maxiter` needs to be raised when sweeping very small $\lambda$ values.

    For diagnostic inspection only, passing `allow_unconverged=True` saves the intermediate outputs while marking them unconverged and omitting quoted flux uncertainties.
