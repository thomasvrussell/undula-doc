# Tutorials

Run a Roman supernova measurement on a CPU, compare your result with the paper, then adapt the same procedure to a JWST exposure. All four examples use the full set of visits for the chosen case.

## Quickstart {#cpu-quickstart}

From the root of the [UNDULA v0.7.8 checkout](installation.md#install-from-github), activate the environment and run the eight-reference Roman WFI F106 example.

```bash
python -m pip install -e '.[fast,stpsf]'
export OPENBLAS_NUM_THREADS=1
export OMP_NUM_THREADS=1
export UNDULA_CPU_THREADS=8
mkdir -p examples/data
curl -fL https://github.com/thomasvrussell/undula-data/releases/download/v1.0.0/undula-example-roman_reference_only.tar.gz \
  | tar -xz -C examples/data
python examples/run_example.py roman_reference_only
```

Look for **23.453 ± 0.033 AB mag**, measured-flux S/N **33.12** and retention **0.9461**. The saved CPU notebook took **51 s** on a 128 × 128 tile. It spent 5 s loading data and preparing ePSFs, 26 s compiling responses and 19 s in the core. The whitened difference was ready 6 s into the core. Independently rounded stages may differ from the total.

The runner saves FITS products and `example_result.json` in `example_output/<case>_<backend>_<size>/`. Use `--out DIR` to choose another location.

## Four example notebooks

The [release examples](https://github.com/thomasvrussell/undula/tree/v0.7.8/examples) walk through the scene fit, subtraction, local whitening, photometry and diagnostics. Open the notebook corresponding to the instrument and fit you want to inspect.

| Notebook | Data and construction | Interface | Paper |
| --- | --- | --- | --- |
| [`roman_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/v0.7.8/examples/roman_reference_only.ipynb) | Roman F106, reference epochs 1–8 and science epoch 13 | Python API | Figure 3a |
| [`roman_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/v0.7.8/examples/roman_joint.ipynb) | Roman F106, reference epoch 2 and science epochs 12–17 | Python API | Figure 3b |
| [`jwst_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/v0.7.8/examples/jwst_reference_only.ipynb) | NIRCam F090W, AT 2022aewf with 13 references | Level-2 workflow | Figure 5a |
| [`jwst_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/v0.7.8/examples/jwst_joint.ipynb) | NIRCam F090W, SN 2023adto with 1 reference and 12 science visits | Level-2 workflow | Figure 5a |

Since v0.7.7 the notebooks and runner default to the CPU. In each notebook's `Settings` cell, keep `BACKEND = "cpu"` for 128 × 128 or choose `BACKEND = "gpu"` for the paper's 512 × 512 tile. You can enable optional Monte Carlo diagnostics separately.

### Downloading all four example datasets

The [`undula-data` v1.0.0 release](https://github.com/thomasvrussell/undula-data/releases/tag/v1.0.0) supplies one archive per case. To populate a fresh `examples/data/` directory, run the loop below. Omit `roman_reference_only` if you already ran the quickstart.

```bash
mkdir -p examples/data
for case in roman_reference_only roman_joint jwst_reference_only jwst_joint; do
  curl -fL "https://github.com/thomasvrussell/undula-data/releases/download/v1.0.0/undula-example-$case.tar.gz" \
    | tar -xz -C examples/data
done
```

If the release requires authentication, use your signed-in browser to download the archives and unpack them into `examples/data/`.

=== "CPU · 256 × 256"

    Try a larger target-centered tile for the JWST reference-only example.

    ```bash
    python examples/run_example.py jwst_reference_only --size 256
    ```

    On eight AMD EPYC 7763 cores, the delivered difference image was ready in 73 s and the core took 194 s including photometry. The separately rounded fit and whitening times were 19 s and 55 s. The measured magnitude was 28.089 ± 0.109 AB mag.

=== "GPU · 512 × 512"

    With [CUDA 12 and the GPU extra](installation.md#install-from-github), run the Roman joint fit.

    ```bash
    export OPENBLAS_NUM_THREADS=1
    export UNDULA_GPU_MAX_TRANS=2
    python examples/run_example.py roman_joint --backend gpu
    ```

    In [Figure 6](overview.md#runtime-on-gpu), this case takes 81 s to compile once on an A100. With cached responses the difference is ready in 30 s and the core takes 70 s. Optional diagnostics take another 73 s.

### Expected measurements and core runtimes

Compare the **same noise realization** across tile sizes. Both magnitude columns are in AB mag. The final column gives the absolute flux shift in units of the quoted uncertainty, using the unrounded measurements.

| Case | GPU, 512 × 512 | S/N | CPU, 128 × 128 | Shift |
| --- | ---: | ---: | ---: | ---: |
| Roman reference-only | 23.454 ± 0.033 | 33.1 | 23.453 ± 0.033 | 0.003 σ |
| Roman joint | 23.431 ± 0.040 | 27.3 | 23.430 ± 0.040 | 0.010 σ |
| JWST reference-only | 28.088 ± 0.109 | 10.0 | 28.089 ± 0.109 | 0.007 σ |
| JWST joint | 28.451 ± 0.185 | 5.9 | 28.452 ± 0.185 | 0.008 σ |

!!! note "Why Figure 3 reports a different Roman magnitude"

    The Roman notebooks also evaluate the deterministic estimator on the noise-free twin. Figure 3 reports those estimates, 23.42 ± 0.03 AB mag (S/N 34.3, bias −0.08%) and 23.42 ± 0.04 AB mag (S/N 27.7, bias +0.04%). Use `config.json` for the full-precision detector scale and Fourier cutoff. Table 3 rounds them to 0.108″ and 1.40 cycles per unit.

### CPU timings

These are **saved v0.7.7 CPU outputs** for the v0.7.7–0.7.8 examples, using 128 × 128 tiles and `UNDULA_CPU_THREADS=8`. Allow about 2–4 GB of RAM and roughly 1–3 minutes on an eight-core laptop or workstation. Local timings will vary.

| Case | Load and ePSF prep | Responses | Ready | Core | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Roman reference-only | 5 s | 26 s | 6 s | 19 s | 51 s |
| Roman joint | 7 s | 32 s | 8 s | 29 s | 68 s |
| JWST reference-only | 4 s | 16 s | 4 s | 19 s | 39 s |
| JWST joint | 5 s | 28 s | 8 s | 42 s | 75 s |

**Ready** measures time from core initialization through whitening. **Core** includes photometry (19–42 s overall). **Total** adds loading, ePSF preparation and response compilation (39–75 s overall). These timings exclude leverage and MC maps. The [A100 benchmark](overview.md#runtime-on-gpu) uses larger tiles and a separate compilation clock.

??? info "Inspect the CPU stages and optional diagnostics"

    | Case | Init and fit | Whitening | Photometry | CPU S/N | Retention |
    | --- | ---: | ---: | ---: | ---: | ---: |
    | Roman reference-only | 3 s | 3 s | 13 s | 33.12 | 0.9461 |
    | Roman joint | 3 s | 5 s | 21 s | 27.30 | 0.7599 |
    | JWST reference-only | 1 s | 3 s | 14 s | 9.97 | 0.9498 |
    | JWST joint | 2 s | 6 s | 33 s | 5.87 | 0.8458 |

    The saved JWST runs took an additional 22 s for the reference-only MC map, and 27 s for leverage plus 29 s for the joint MC map.

## Two ways to call UNDULA

Choose the input format first. The snippets use the path, grid, exposure and coordinate variables prepared in the corresponding notebooks.

=== "Level-2 workflow"

    For a JWST visit, give each `ExposureSpec` its ePSF grid. Supply the WCS grid and position convention used by your astrometric solution. This example illustrates a Gaussian-window centroid convention.

    ```python
    from undula.workflow import ExposureSpec, WorkflowConfig, run_reference_only

    refs = [
        ExposureSpec(path, epsf_grid=grid, wcs_epsf_grid=wcs_grid)
        for path, grid, wcs_grid in reference_inputs
    ]
    target = ExposureSpec(
        sci_path, epsf_grid=static_grid, transient_epsf_grid=sn_grid,
        wcs_epsf_grid=science_wcs_grid,
    )
    cfg = WorkflowConfig(
        ra=ra_center, dec=dec_center, L=256,
        wcs_position_type="gaussian-window-centroid",
    )
    summary = run_reference_only(cfg, refs, target, out_dir="out_ref")
    ```

    Inspect `out_ref/summary.json` and the [selected FITS products](api.md#default-products). For a joint fit, [supply the protected coordinate and science visits](api.md#run-a-construction).

=== "Modular Python API"

    For a Roman simulation, build the modes, reference exposures and science exposure in memory. Fit the scene and keep the difference object for later noise propagation.

    ```python
    import undula

    cfg = undula.SceneFitConfig(ridge=0.004, refine=1)
    model = undula.fit_reference(modes, ref_exposures, cfg)
    diff = undula.subtract(model, sci_exposure)
    kernels = undula.sample_window_kernels(diff, xi_c=16, window=128, n_probe=5)
    V = undula.WhiteningTransform(kernels)
    delivered = undula.delivered_difference(diff, kernels)
    ```

    Continue with the [flux, variance and retention calculation](api.md#covariance-aware-photometry) using `diff`, `V` and `delivered`.

## Practical tips

- **Reuse pixel responses.** For repeated fits on the same exposure set and tile, [save and validate the compiled responses](api.md#response-preparation).
- **Choose the delivered frame.** For forced photometry at a known position, `science_side_transformation="identity"` skips local whitening. Keep the covariance calculation in the same frame as the weights.
- **Check saved weights.** Zero masked `NaN` values in `photometric_weight.fits` before calculating [retention or ensemble flux variance](api.md#detection-and-monte-carlo).
