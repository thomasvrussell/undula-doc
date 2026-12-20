# Troubleshooting {#issues}

Start with the stage that failed. Check units and PSFs before the fit, thread settings during setup, and convergence and masks before using a flux uncertainty.

<div class="undula-paths" markdown="1">

[**Setup is slow →** <span>Check BLAS, OpenMP and host workers.</span>](#slow-cpu-response-setup-from-nested-threads)

[**The fit stopped →** <span>Check masks, ridge strength and solver limits.</span>](#conjugate-gradient-convergenceerror)

</div>

## GPU memory on large tiles {#gpu-out-of-memory-on-512-512-tiles}

A batched cuFINUFFT plan uses more workspace as the number of simultaneous transforms increases. At 512 × 512, the library defaults to three transforms per sub-batch. The examples use two. Set the cap before starting Python.

```bash
export UNDULA_GPU_MAX_TRANS=2
```

This setting affects GPU plans only. If the CUDA libraries fail to load, check the [CUDA 12 requirements](installation.md#install-from-github) before changing batch sizes.

## Slow CPU response setup from nested threads

Multiple workers can each start a team of BLAS or OpenMP threads. On eight CPU cores, start with the notebook settings.

```bash
export OPENBLAS_NUM_THREADS=1
export OMP_NUM_THREADS=1
export UNDULA_CPU_THREADS=8
```

If JWST exposure loading runs serially, check `OPENBLAS_NUM_THREADS` first. A value other than `1` selects serial loading. On `--backend gpu`, the host still prepares ePSFs and loads JWST exposures with up to eight workers. Lower `WorkflowConfig.load_workers` to limit those workers. `UNDULA_CPU_THREADS` controls CPU runs.

Compare like stages in the [saved notebook timings](tutorials.md#cpu-timings). A fresh response build adds work before the core run begins.

## FITS `BUNIT` mismatch errors

`read_level2` checks the units of `SCI`, `ERR` and `VAR_*`. SI prefixes are case-sensitive. In particular, `mJy/sr` and `MJy/sr` differ by a factor of a billion. Verify the calibration and headers, then set `WorkflowConfig.bunit` to the corresponding brightness unit. The default is `"MJy/sr"`.

## STPSF version consistency

`STPSF_CHECKED_VERSIONS` covers `2.1.0`, `2.3.0`, and `2.3.1` for NIRCam and `2.3.0` and `2.3.1` for Roman WFI. Because Roman WFI wavefront preparation changed in STPSF 2.3.1, generate simulated Roman exposures and their differencing kernels with the same release, and call `check_stpsf_version` during [PSF preparation](api.md#stpsf-inputs).

## Conjugate gradient convergence {#conjugate-gradient-convergenceerror}

If UNDULA raises `ConvergenceError`, inspect the available solve residuals in `summary.json` and the inputs to the fit.

1. Check masks for cosmic rays, bad pixels and saturated cores.
2. Compare your dither and roll coverage with the ridge strength. Figure 6 uses `ridge=0.004` for multi-reference fits and `ridge=0.0063` for the single-reference cases.
3. Check which interface sets the limit. `SceneFitConfig` defaults to `tol=1e-9` and `maxiter=1000`. `WorkflowConfig` defaults to `maxiter=3000`. Review convergence before increasing the iteration limit.

!!! warning "Unconverged results"

    Use `allow_unconverged=True` only to inspect intermediate outputs. The workflow flags them as unconverged and omits quoted flux uncertainties.

## Non-finite saved weights

Masked pixels in `photometric_weight.fits` are stored as `NaN`. Before reusing the loaded array for `physical_retention` or `NoiseEnsemble.flux_variance`, replace non-finite entries with zero.

```python
import numpy as np

weight = np.where(np.isfinite(weight), weight, 0.0)
```

For joint-fit science visits, also verify that the requested source position was protected during fitting.

## Reporting an issue

Open an [UNDULA issue](https://github.com/thomasvrussell/undula/issues) with the installed version, backend, tile size, exposure counts and the smallest example that reproduces the problem. Include the error and relevant solver diagnostics. For other questions or feedback, see [Contact](contact.md).
