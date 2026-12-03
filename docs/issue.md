# Issues

!!! tip "Report a bug or request a feature"

    Please report bugs, installation problems, or feature requests on the GitHub issue tracker: [UNDULA GitHub Issues](https://github.com/thomasvrussell/undula/issues).

Below are common runtime and configuration issues together with their recommended fixes.

## GPU Out-of-Memory on `512 × 512` Tiles

!!! warning "Batched cuFINUFFT memory cap"

    Each batched `cuFINUFFT` plan allocates an internal fine-grid buffer and cuFFT workspace that scales with the sub-batch size. On a 40 GB GPU (such as an NVIDIA A100) running `512 × 512` tiles with many exposures, the default batch size can exhaust device memory.

    Set the sub-batch cap before launching Python:

    ```bash
    export UNDULA_GPU_MAX_TRANS=2
    ```

    This keeps concurrent GPU NUFFT plans comfortably within 40 GB VRAM and matches the setting used in the paper's benchmarks. The CPU backend ignores this variable.

## Slow CPU Response Setup / Thread Oversubscription

!!! info "Combining worker threads with FINUFFT"

    When prebuilding PSF responses across exposures in parallel on CPU (as in `examples/undula_examples.py`), OpenMP libraries can spawn nested thread teams inside each worker if `OMP_NUM_THREADS` is left unset.

    Since `v0.7.0`, host `type1_sum` transforms run on one FINUFFT thread by default. For parallel CPU scripts on an 8-core machine, set:

    ```bash
    export UNDULA_CPU_THREADS=8
    export OMP_NUM_THREADS=1
    ```

## FITS `BUNIT` Header Mismatch

!!! failure "Case-sensitive surface-brightness units"

    Since `v0.6.2`, `undula.io.level2` and `undula.workflow` parse SI prefixes strictly (so `mJy/sr` is never confused with `MJy/sr`) and validate the `BUNIT` header of `SCI`, `ERR`, and `VAR_*` extensions before fitting.

    If `read_level2` raises a unit mismatch error, inspect the FITS headers of your calibrated Level-2 exposures and pass the matching `bunit` string explicitly in `WorkflowConfig`.

## STPSF Version Consistency

!!! warning "Roman WFI wavefront change in STPSF 2.3.1"

    Both `stpsf 2.3.0` and `stpsf 2.3.1` are checked versions (`undula.io.STPSF_CHECKED_VERSIONS`). While NIRCam stamps match between the two releases, `stpsf 2.3.1` changed how Roman WFI wavefronts are constructed. Always generate simulated Roman images and their differencing ePSF grids with the **same** `stpsf` version (verified by `undula.io.check_stpsf_version`).

## Conjugate-Gradient `ConvergenceError`

!!! note "Tolerance scaling and unconverged solves"

    UNDULA solves in double precision with default fit tolerance $\mathrm{tol} = \min(10^{-6}, 10^{-3}\,\lambda)$ and records the true residual of every solve in `summary.json`. If a heavily ill-conditioned tile fails to converge within `maxiter`, check:

    1. Whether bad pixels, cosmic rays, or saturated cores are properly masked in `DQ` / validity masks.
    2. Whether the relative ridge $\lambda$ is too small for the available dither/roll diversity (the paper uses `ridge=0.004` for multi-reference runs and `ridge=0.0063` for single-reference joint runs).
    3. Whether `maxiter` should be raised for diagnostic sweeps at very small $\lambda$.

    For debugging only, `allow_unconverged=True` allows inspection of intermediate products while marking them as unconverged and suppressing quoted flux errors.
