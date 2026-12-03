# Tutorials

## Quickstart (CPU, No GPU Required)

UNDULA ships with four self-contained demonstrations reproducing the four main cases of Hu et al. (2026). You can run the Roman reference-only demonstration on a CPU (`128 × 128` tile, all 8 reference exposures, ~6 GB RAM) in a few commands from the root of the [UNDULA repository](https://github.com/thomasvrussell/undula):

```bash
python -m pip install -e '.[fast]'
mkdir -p examples/data
curl -fL https://github.com/thomasvrussell/undula/releases/download/v0.7.2/undula-example-roman_reference_only.tar.gz \
  | tar -xz -C examples/data
python examples/run_example.py roman_reference_only
```

The command finishes with a stage-by-stage timing summary and calibrated transient photometry:

```text
roman_reference_only: tile 128 x 128, fit converged True, 247 s
  stages:    load & ePSF prep 23 s | PSF responses 178 s | core 46 s (init + fit 8 s, whitening 9 s, photometry 29 s)
  transient: 23.453 +- 0.033 AB mag (1508.855 +- 45.558 nJy), measured-flux S/N 33.12, retention 0.9461
  (not compared with the paper run: it used a 512 x 512 tile)
  injected:  23.416 AB mag (the simulation's input flux)
```

On the same noise draw, the paper's full `512 × 512` GPU run measures `23.454 ± 0.033 AB mag`: shrinking the tile to `128 × 128` shifts the flux by only `0.003 σ`.

## Four Paper Demonstration Notebooks

Four interactive notebooks in [`examples/`](https://github.com/thomasvrussell/undula/tree/main/examples) walk through each demonstration step by step, drawing the UNDULA row from Figure 3 or Figure 5 alongside full-field views, empirical whitening checks, Monte Carlo variance maps, and (for Roman) noise-free twin diagnostics:

| Notebook | Data & Configuration | Construction & Interface | Paper Figure |
| --- | --- | --- | --- |
| [`roman_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/roman_reference_only.ipynb) | Roman WFI F106, references epochs 1–8, science epoch 13 | Reference-only (array interface) | Figure 3a |
| [`roman_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/roman_joint.ipynb) | Roman WFI F106, reference epoch 2, science epochs 12–17 | Joint (array interface) | Figure 3b |
| [`jwst_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/jwst_reference_only.ipynb) | JWST/NIRCam F090W, AT 2022aewf, 13 references | Reference-only (Level-2 workflow) | Figure 5a |
| [`jwst_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/jwst_joint.ipynb) | JWST/NIRCam F090W, SN 2023adto, 1 ref + 12 sci | Joint (Level-2 workflow) | Figure 5a |

Each notebook has a `Settings` cell where you can switch `BACKEND = "gpu"` (`512 × 512` tile) or `BACKEND = "cpu"` (`128 × 128` tile) and toggle optional diagnostics (24-draw Monte Carlo variance map, 16-draw joint leverage score, and background whitening check).

### Downloading All Four Demonstration Datasets

The four data archives (328–656 MB compressed) are attached to the [`v0.7.2` GitHub release](https://github.com/thomasvrussell/undula/releases/tag/v0.7.2):

```bash
mkdir -p examples/data
for case in roman_reference_only roman_joint jwst_reference_only jwst_joint; do
  curl -fL "https://github.com/thomasvrussell/undula/releases/download/v0.7.2/undula-example-${case}.tar.gz" \
    | tar -xz -C examples/data
done
```

!!! tip "Running a case on GPU from the command line"

    ```bash
    export UNDULA_GPU_MAX_TRANS=2
    python examples/run_example.py roman_joint --backend gpu
    ```

    Outputs (FITS products and `example_result.json`) are written to `example_output/<case>_<backend>_<size>/` by default, or to `--out DIR`.

### Expected Results and Runtimes

Core run times (`init + fit + whitening + photometry`, with delivered-difference readiness in parentheses) measured on an AMD EPYC 7763 node with one NVIDIA A100 GPU:

| Case | Paper Run (`512 × 512`, A100 GPU) | CPU (`128 × 128`, 8 cores) | Core Time (GPU / CPU) |
| --- | --- | --- | --- |
| `roman_reference_only` | `23.454 ± 0.033 AB mag` (S/N 33.1) | `23.453 ± 0.033` (`0.003 σ`) | `62 s` (diff `32 s`) / `46 s` (diff `17 s`, 6.0 GB) |
| `roman_joint` | `23.431 ± 0.040 AB mag` (S/N 27.3) | `23.430 ± 0.040` (`0.010 σ`) | `82 s` (diff `38 s`) / `68 s` (diff `25 s`, 5.6 GB) |
| `jwst_reference_only` | `28.088 ± 0.109 AB mag` (S/N 10.0) | `28.089 ± 0.109` (`0.007 σ`) | `68 s` (diff `36 s`) / `49 s` (diff `14 s`, 4.2 GB) |
| `jwst_joint` | `28.451 ± 0.185 AB mag` (S/N 5.9) | `28.452 ± 0.185` (`0.008 σ`) | `98 s` (diff `40 s`) / `91 s` (diff `28 s`, 4.7 GB) |

## Two Programming Routes

UNDULA provides two clean interfaces depending on how your observations are stored:

=== "Level-2 FITS Workflow (JWST-style products)"

    Use `undula.workflow` when your exposures are calibrated Level-2 FITS files carrying `SCI`, `ERR`, `DQ`, `AREA`, and `VAR_*` extensions:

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

    # Reference-only construction (no prior transient position required)
    cfg = WorkflowConfig(
        ra=ra_center,
        dec=dec_center,
        L=256,
        cutoff=1.25,
        ridge=0.004,
        refine=1,
        wcs_position_type="centroid",  # match how your WCS was constructed
    )
    summary_ref = run_reference_only(cfg, refs, target, out_dir="out_ref")

    # Joint construction (incorporates science exposures around adopted sky position)
    cfg_joint = WorkflowConfig(
        ra=ra_center,
        dec=dec_center,
        L=256,
        cutoff=1.25,
        ridge=0.0063,
        refine=1,
        wcs_position_type="centroid",
        x0_sky=(ra_sn, dec_sn),
    )
    summary_joint = run_joint(
        cfg_joint, refs, [target, *other_science], target, out_dir="out_joint"
    )
    ```

    Products are written atomically as FITS files (`science`, `scene_model`, `native_difference`, `delivered_difference`, plus optional variance maps and diagnostics) alongside a checkpointed `summary.json`.

=== "Direct Array Interface (Custom / Simulated Data)"

    When your data do not come as JWST-style Level-2 FITS files (as in the Roman simulations), build `ReferenceExposure` and `ScienceExposure` objects directly from NumPy arrays, WCS mappings, `DiagonalNoise`, and ePSF transfers:

    ```python
    import undula

    # 1. Fit the static scene (reference-only or joint)
    fit_cfg = undula.SceneFitConfig(ridge=0.004, refine=1)
    scene = undula.fit_reference(modes, ref_exposures, config=fit_cfg)

    # 2. Render the fitted scene onto the science exposure and form native difference
    diff = undula.subtract(scene, sci_exposure)

    # 3. Build local-stationary whitening kernels deterministically and whiten
    cov_si = undula.SceneIndependentDifferenceCovariance(scene, sci_exposure)
    kernels = undula.sample_window_kernels(cov_si, diff)
    delivered = undula.delivered_difference(diff, kernels)

    # 4. Run covariance-aware linear photometry on the delivered difference
    cov_phys = undula.PhysicalDifferenceCovariance(scene, sci_exposure)
    phot = undula.measure_flux(
        delivered,
        sci_exposure,
        x0_plane,
        cov_si=cov_si,
        cov_phys=cov_phys,
        transform=kernels,
    )
    ```

    See [`examples/roman_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/roman_reference_only.ipynb) and [`examples/roman_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/main/examples/roman_joint.ipynb) for complete, runnable scripts with WCS and ePSF construction.

## Practical Tips

!!! tip "Reuse compiled PSF responses across runs"

    In a pipeline or multi-epoch campaign, compiling shared-plane exposure responses is a one-time setup cost (`54–160 s` on an A100 for a `512 × 512` tile). Caching those compiled responses lets subsequent fits on the same tile jump straight to the core solve (`55–105 s`).

!!! tip "Photometry-only shortcut (`V = I`)"

    Local whitening produces uncorrelated background noise for detection and visual inspection, while leaving the theoretical photometric information unchanged. If you only need calibrated forced photometry at a known position, setting `science_side_transformation="identity"` skips local whitening and runs covariance-aware photometry directly on the native difference at lower computational cost.
