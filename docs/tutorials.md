# Tutorials

## CPU Quickstart

UNDULA includes four runnable demonstrations that reproduce the Roman and JWST examples in Hu et al. (2026). You can run the Roman reference-only case on a CPU (`128 × 128` tile with all eight reference visits, ~3–4 GB peak memory since `v0.7.4`, no GPU needed) directly from the root of the [UNDULA repository](https://github.com/thomasvrussell/undula):

```bash
python -m pip install -e '.[fast,stpsf]'
mkdir -p examples/data
curl -fL https://github.com/thomasvrussell/undula-data/releases/download/v1.0.0/undula-example-roman_reference_only.tar.gz \
  | tar -xz -C examples/data
python examples/run_example.py roman_reference_only
```

At the end of the run, the script prints the stage timings and supernova photometry:

```text
roman_reference_only: tile 128 x 128, fit converged True, 247 s
  stages:    load & ePSF prep 23 s | PSF responses 178 s | core 46 s (init + fit 8 s, whitening 9 s, photometry 29 s)
  transient: 23.453 +- 0.033 AB mag (1508.855 +- 45.558 nJy), measured-flux S/N 33.12, retention 0.9461
  (not compared with the paper run: it used a 512 x 512 tile)
  injected:  23.416 AB mag (the simulation's input flux)
```

On this same noise realization, the full `512 × 512` GPU run in the paper measures `23.454 ± 0.033 AB mag`, so using the smaller `128 × 128` CPU tile shifts the measured flux by only `0.003 σ`. On a laptop or CPU workstation you can also step up to a `256 × 256` tile by passing `--size 256`: for instance, on 8 CPU cores `jwst_reference_only` (`256 × 256`, 13 references) delivers the whitened difference image in `73 s` (`19 s` fit + `55 s` whitening) and completes the full core run with photometry in `194 s` (~3.2 min).

## Four Example Notebooks

Four Jupyter notebooks in [`examples/`](https://github.com/thomasvrussell/undula/tree/main/examples) walk through the paper's four cases step by step. Each notebook fits the static scene, forms and whitens the difference image, measures the supernova flux, and plots the stamp strip from Figure 3 or Figure 5 together with full-field views, background correlation checks, and Monte Carlo variance maps:

| Notebook | Dataset | Construction and Interface | Paper Figure |
| --- | --- | --- | --- |
| [`roman_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/roman_reference_only.ipynb) | Roman WFI F106, references epochs 1–8, science epoch 13 | Reference-only (array interface) | Figure 3a |
| [`roman_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/roman_joint.ipynb) | Roman WFI F106, reference epoch 2, science epochs 12–17 | Joint (array interface) | Figure 3b |
| [`jwst_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/jwst_reference_only.ipynb) | JWST/NIRCam F090W, AT 2022aewf, 13 references | Reference-only (Level-2 workflow) | Figure 5a |
| [`jwst_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/jwst_joint.ipynb) | JWST/NIRCam F090W, SN 2023adto, 1 reference + 12 science visits | Joint (Level-2 workflow) | Figure 5a |

In each notebook's `Settings` cell, set `BACKEND = "gpu"` to run the full `512 × 512` tile from the paper, or `BACKEND = "cpu"` to run on a `128 × 128` tile without a GPU. You can also toggle optional Monte Carlo diagnostics there for faster interactive runs.

### Downloading All Four Example Datasets

All four datasets (328–656 MB compressed) are published in the [`undula-data` `v1.0.0` release](https://github.com/thomasvrussell/undula-data/releases/tag/v1.0.0):

```bash
mkdir -p examples/data
for case in roman_reference_only roman_joint jwst_reference_only jwst_joint; do
  curl -fL "https://github.com/thomasvrussell/undula-data/releases/download/v1.0.0/undula-example-${case}.tar.gz" \
    | tar -xz -C examples/data
done
```

If `undula-data` is accessed while private, download the archives from an authenticated browser session or with `gh release download v1.0.0 --repo thomasvrussell/undula-data -p 'undula-example-*.tar.gz' -D examples/data`, then unpack them into `examples/data/`.

!!! tip "Running on a GPU from the command line"

    ```bash
    python examples/run_example.py roman_joint --backend gpu
    ```

    `examples/undula_examples.py` defaults to `UNDULA_GPU_MAX_TRANS=2` (and since `v0.7.5`, UNDULA's default GPU sub-batch holds 3 transforms at `512 × 512`). Each run writes its FITS products and `example_result.json` to `example_output/<case>_<backend>_<size>/` (or to `--out DIR`).

### Expected Measurements and Core Runtimes

Core run times (`init + fit + whitening + photometry`, with delivered-difference readiness in parentheses) measured on an AMD EPYC 7763 node with one NVIDIA A100 GPU:

| Case | A100 GPU (`512 × 512`) | 8-Core CPU (`128 × 128`) | Core Time (GPU / CPU) |
| --- | --- | --- | --- |
| `roman_reference_only` | `23.454 ± 0.033 AB mag` (S/N 33.1) | `23.453 ± 0.033` (`0.003 σ`) | `62 s` (diff `32 s`) / `46 s` (diff `17 s`, 6.0 GB) |
| `roman_joint` | `23.431 ± 0.040 AB mag` (S/N 27.3) | `23.430 ± 0.040` (`0.010 σ`) | `82 s` (diff `38 s`) / `68 s` (diff `25 s`, 5.6 GB) |
| `jwst_reference_only` | `28.088 ± 0.109 AB mag` (S/N 10.0) | `28.089 ± 0.109` (`0.007 σ`) | `68 s` (diff `36 s`) / `49 s` (diff `14 s`, 4.2 GB) |
| `jwst_joint` | `28.451 ± 0.185 AB mag` (S/N 5.9) | `28.452 ± 0.185` (`0.008 σ`) | `98 s` (diff `40 s`) / `91 s` (diff `28 s`, 4.7 GB) |

## Two Ways to Call UNDULA

UNDULA offers a high-level FITS workflow for standard space-telescope products alongside a modular array interface:

=== "Level-2 FITS Workflow"

    Use `undula.workflow` when your observations come as calibrated Level-2 FITS files with `SCI`, `ERR`, `DQ`, `AREA`, and `VAR_*` extensions (as in the JWST examples):

    ```python
    from undula.workflow import (
        ExposureSpec,
        WorkflowConfig,
        run_reference_only,
        run_joint,
    )

    refs = [
        ExposureSpec(path, epsf_grid=static_grid, wcs_epsf_grid=wcs_grid)
        for path in ref_fits_paths
    ]
    target = ExposureSpec(
        sci_path,
        epsf_grid=static_grid,
        transient_epsf_grid=sn_grid,
        wcs_epsf_grid=wcs_grid,
    )

    # Reference-only construction (no prior transient position needed)
    cfg = WorkflowConfig(
        ra=ra_center,
        dec=dec_center,
        L=256,
        cutoff=1.25,
        ridge=0.004,
        refine=1,
        wcs_position_type="gaussian-window-centroid",  # match how the exposure WCS was fitted
    )
    summary_ref = run_reference_only(cfg, refs, target, out_dir="out_ref")

    # Joint construction (includes science visits around an adopted sky position)
    cfg_joint = WorkflowConfig(
        ra=ra_center,
        dec=dec_center,
        L=256,
        cutoff=1.25,
        ridge=0.0063,
        refine=1,
        wcs_position_type="gaussian-window-centroid",
        x0_sky=(ra_sn, dec_sn),
    )
    summary_joint = run_joint(
        cfg_joint, refs, [target, *other_science], target, out_dir="out_joint"
    )
    ```

    Each run writes its FITS products (`science`, `scene_model`, `native_difference`, `delivered_difference`, plus optional diagnostics) and a checkpointed `summary.json` to `out_dir`.

=== "Array Interface"

    When your data live in memory or custom formats rather than JWST-style FITS files (as in the Roman simulations), construct `ReferenceExposure` and `ScienceExposure` objects directly from NumPy arrays, WCS mappings, `DiagonalNoise`, and ePSF transfers:

    ```python
    import numpy as np
    import undula

    # 1. Fit the static scene
    fit_cfg = undula.SceneFitConfig(ridge=0.004, refine=1)
    model = undula.fit_reference(modes, ref_exposures, fit_cfg)

    # 2. Render onto the science exposure and subtract
    diff = undula.subtract(model, sci_exposure)

    # 3. Sample local whitening kernels and form the delivered difference
    kernels = undula.sample_window_kernels(diff, xi_c=16, window=128, n_probe=5)
    V = undula.WhiteningTransform(kernels)
    delivered = undula.delivered_difference(diff, kernels)
    delivered_flat = np.where(V.valid, delivered.ravel(), 0.0)

    # 4. Measure covariance-aware transient flux on the delivered difference
    cov_phys = undula.PhysicalDifferenceCovariance(diff)
    weight, _ = undula.support_weight(diff, x0_plane, cov_phys, transform=V)
    variance, variance_info = undula.physical_flux_variance(
        diff, weight, transform=V
    )
    retention, _ = undula.physical_retention(
        diff,
        x0_plane,
        weight,
        transform=V,
        variance=variance,
        variance_info=variance_info,
    )
    flux = float(weight @ delivered_flat)
    ```

    See [`roman_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/roman_reference_only.ipynb) and [`roman_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/roman_joint.ipynb) for complete examples showing how to build the WCS and ePSF inputs.

## Practical Tips

!!! tip "Cache compiled PSF responses across runs"

    Compiling shared-plane pixel responses takes `54–160 s` on an A100 for a `512 × 512` tile, but only needs to be done once per exposure set on a given tile. Saving and reusing those compiled responses in a survey pipeline lets subsequent fits go straight to the core solve (`55–105 s`).

!!! tip "Skip local whitening when only photometry is needed (`V = I`)"

    UNDULA whitens the difference image by default to provide uncorrelated background noise for detection and inspection. Because invertible whitening leaves the photometric information unchanged, users who only need forced photometry at a known coordinate can set `science_side_transformation="identity"` (`V = I`) to run photometry directly on the native difference in less time.
