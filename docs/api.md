# API Reference

**UNDULA v0.8.0** exposes two ways to run the same native-pixel model. Use `undula.workflow` to work from calibrated FITS files. Import `undula` directly to build the fit, transform and photometric weights in memory.

<div class="undula-paths" markdown="1">

[**Level-2 workflow →** <span>Configure a tile, supply calibrated exposures, and select output products.</span>](#level-2-fits-workflow)

[**Modular Python API →** <span>Fit the static scene, apply local whitening, and measure fluxes in memory.</span>](#core-array-interface)

</div>

## Architecture and module map

Follow a target exposure through five stages. The middle stages use public names from `undula`. The workflow coordinates them and the I/O modules supply instrument-specific inputs.

| Stage | Module or public interface | What passes to the next stage |
| --- | --- | --- |
| 1 · Model the exposures | `modes`, `geometry`, `response`, `noise` | Sky modes, detector coordinates, a response for each pixel and a noise model |
| 2 · Fit the static sky | `fit_reference`, `fit_joint` | A `SceneModel` or `JointSceneModel` |
| 3 · Subtract and transform | `subtract`, `WhiteningTransform`, `IdentityTransform` | The native `DifferenceResult` and a choice of delivered frame |
| 4 · Measure and check | `measure_flux`, `score_positions`, `score_map`, `draw_ensemble` | Photometry, detection scores and optional noise diagnostics |
| 5 · Run and record | `undula.workflow`, `undula.io` | Selected FITS products and a checkpointed `summary.json` |

The [four notebooks](tutorials.md#four-example-notebooks) supply complete inputs. Code fragments below assume the named exposures, grids and coordinates have already been prepared. For the exact release source, see [v0.8.0 at commit `6e5da5d`](https://github.com/thomasvrussell/undula/tree/v0.8.0/src/undula).

## Level-2 workflow {#level-2-fits-workflow}

### Describe each exposure

Import `ExposureSpec` and `WorkflowConfig` from `undula.workflow`. An `ExposureSpec` pairs the path to one calibrated exposure with its response inputs. The JWST examples use `SCI`, `ERR`, `DQ`, `AREA` and `VAR_*` extensions.

| `ExposureSpec` field | Default | Purpose |
| --- | --- | --- |
| `path` | Required | Input Level-2 FITS file |
| `stamp`, `transient_stamp` | `None` | Static-scene and transient PSF stamps |
| `epsf_grid`, `transient_epsf_grid` | `None` | Spatially varying ePSFs for the scene and the transient |
| `wcs_epsf_grid` | `None` | Grid for the WCS position convention |
| `psf_constant` | `False` | Select a constant PSF |
| `wcs_position_type` | `None` | Exposure-specific position convention |
| `extra_mask` | `None` | Additional pixels to exclude |
| `label` | `''` | Exposure label |

### Configure the run

Set the tile center with `ra` and `dec`. In a joint fit, also specify the transient coordinate to protect. These are separate choices even when the transient happens to lie at the center.

| `WorkflowConfig` field | Default | Role |
| --- | --- | --- |
| `ra`, `dec` | Required | Sky coordinates of the tile center |
| `L` | `256` | Tile side length. The CPU examples explicitly use 128. |
| `cutoff` | `1.25` | Fourier cutoff |
| `ridge` | `0.004` | Relative ridge regularization |
| `refine` | `1` | Iterative refinement count |
| `maxiter` | `3000` | Iteration limit for the workflow |
| `gpu` | `False` | Select the GPU backend |
| `load_workers` | `8` | Host worker setting for exposure loading |
| `dq_flags` | `('DO_NOT_USE', 'OUTLIER')` | Data-quality flags to mask |
| `noise_policy` | `'components'` | Input noise policy |
| `bunit` | `'MJy/sr'` | Expected brightness unit, with case-sensitive SI prefixes |
| `wcs_position_type` | `None` (required on Level-2 route) | WCS star-position convention: `'gaussian-window-centroid'`, `'first-moment-centroid'`, or `'chief-ray'` |
| `x0_plane`, `x0_sky` | `None` | Adopted transient position on the shared plane or on the sky |
| `science_side_transformation` | `'scene-independent-whitening'` | Transform for the delivered difference image |
| `photometry_route` | `'support-cg'` | Photometry with a conjugate gradient solve on the support |
| `support_iterations` | `3` | Iterations for that route |
| `n_mc` | `24` | Draws for Monte Carlo variance estimation |
| `leverage_n_mc` | `16` | Draws for joint leverage diagnostics |
| `products` | `ALL_PRODUCTS` | Selection of output products |

### Run a construction

```python
from undula.workflow import ExposureSpec, WorkflowConfig, run_joint, run_reference_only

references = [
    ExposureSpec(path, epsf_grid=grid, wcs_epsf_grid=wcs_grid)
    for path, grid, wcs_grid in reference_inputs
]
target = ExposureSpec(
    science_path,
    epsf_grid=scene_grid,
    transient_epsf_grid=sn_grid,
    wcs_epsf_grid=science_wcs_grid,
)
```

=== "Reference-only"

    `run_reference_only(cfg, references, target, out_dir, x0_plane=None)` fits transient-free references. The target stays outside the fit. A position is optional for subtraction and needed to measure a specified source (otherwise photometry is evaluated at the tile center).

    ```python
    cfg = WorkflowConfig(
        ra=ra_center,
        dec=dec_center,
        wcs_position_type="gaussian-window-centroid",
    )
    summary = run_reference_only(cfg, references, target, out_dir="out_ref")
    ```

=== "Joint"

    `run_joint(cfg, references, sciences, target, out_dir)` includes science visits in the fit. Here `other_science` contains the other science `ExposureSpec` objects. The example adopts the ridge used for the single-reference joint tests.

    ```python
    cfg = WorkflowConfig(
        ra=ra_center,
        dec=dec_center,
        x0_sky=(ra_sn, dec_sn),
        ridge=0.0063,
        wcs_position_type="gaussian-window-centroid",
    )
    summary = run_joint(
        cfg, references, [target, *other_science], target, out_dir="out_joint"
    )
    ```

### Default products

`ALL_PRODUCTS` selects the eleven default products below: ten FITS images plus `whitening_kernels.npz`. The workflow omits `whitening_kernels.npz` in identity mode.

| Product | Contents |
| --- | --- |
| `science` | Target science pixels (`.fits`) |
| `scene_model` | Fitted static scene rendered on the target detector (`.fits`) |
| `native_difference` | Science minus the rendered model on the native grid (`.fits`) |
| `delivered_difference` | Difference in the selected science-side frame (`.fits`) |
| `difference_bias` | Estimated difference bias (`.fits`) |
| `photometric_weight` | Linear weights for flux measurement (`.fits`) |
| `whitening_kernels` | Frozen local whitening filters (`whitening_kernels.npz`) |
| `mask` | Pixel mask (`.fits`) |
| `science_variance_scene_independent` | Scene-independent science variance (`.fits`) |
| `science_variance_physical` | Physical science variance (`.fits`) |
| `reference_example` | Example reference image (`.fits`) |

### Optional products

Include the desired names from `OPTIONAL_PRODUCTS` in `WorkflowConfig.products`. For example, use `products=(*ALL_PRODUCTS, "delivered_difference_variance_mc")` to add a variance map to the defaults. The draw counts alone do not select an output.

| Product | Contents |
| --- | --- |
| `whitened_science` | Science image after whitening |
| `whitened_scene_model` | Rendered static scene after whitening |
| `covariance_residual` | Residual covariance diagnostic |
| `whitened_background_std` | Background scatter after whitening, recorded **only in the summary** |
| `delivered_transient_model` | Transient model in the delivered frame |
| `delivered_transient_residual` | Residual after subtracting the transient model |
| `delivered_difference_variance_mc` | Monte Carlo pixel variances for the delivered difference |
| `detection_map` | Detection scores across the image |

### Read the summary

Each workflow writes `summary.json` to `out_dir` alongside the selected images. Use this checkpoint to review convergence and solve residuals before quoting a flux uncertainty. When selected, `whitened_background_std` appears here. The example runner also writes its own `example_result.json`. See [Troubleshooting](issue.md#conjugate-gradient-convergenceerror) for a failed solve.

## Modular Python API {#core-array-interface}

### Build the exposures

1. Use `ModeSet` to specify the retained Fourier modes on the shared tangent plane.
2. Describe detector coordinates with `ExposureGeometry` and the appropriate `AffineMapping`, `DistortedMapping` or `WCSMapping`.
3. Supply the response using `ConstantTransfer`, `VaryingTransfer`, `EPSFTransfer` or `GriddedEPSFTransfer`. For repeated fits, see [response preparation](#response-preparation).
4. Combine the arrays, geometry, response and `DiagonalNoise` in `ReferenceExposure` and `ScienceExposure` objects. `WeightedScienceExposure` is also exported.

### Fit and subtract

`SceneFitConfig` controls the array-level fit. Its iteration limit differs from the higher-level workflow.

| Field | Default | Meaning |
| --- | --- | --- |
| `ridge` | `0.004` | Relative ridge regularization |
| `refine` | `1` | Refinement count |
| `tol` | `1e-9` | Solver tolerance |
| `maxiter` | `1000` | Maximum iterations |
| `nufft_backend` | `'auto'` | Nonuniform FFT backend selection |
| `precision` | `'double'` | Arithmetic precision |

```python
import undula

fit_cfg = undula.SceneFitConfig()
model = undula.fit_reference(modes, ref_exposures, fit_cfg)
diff = undula.subtract(model, sci_exposure)
```

`fit_reference` returns a `SceneModel`. For scarce references and a known position, `fit_joint` builds a `JointSceneModel` with the transient template triplet projected out of the science visits. See the [Roman joint notebook](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/roman_joint.ipynb) for the science inputs.

`subtract` renders the scene onto a science exposure. Keep the resulting `DifferenceResult` for the transform and covariance calculations. `DifferenceResult.x_adopted` records the adopted position for joint-fit science members (`None` otherwise). A failed solve can raise `ConvergenceError`.

### Local whitening

`SCIENCE_SIDE_TRANSFORMATIONS` contains two choices. Use the same transform for the image, source response, weights and propagated variance.

| Workflow value | Array transform | Use |
| --- | --- | --- |
| `"scene-independent-whitening"` | `WhiteningTransform` | Reduce local background correlations for inspection and detection |
| `"identity"` | `IdentityTransform` | Keep the native difference for covariance-aware forced photometry |

`window_tiling` describes local windows with `WindowTiling`. `sample_window_kernels` probes the propagated covariance and returns `WindowKernels`. The [Roman F106 notebooks](tutorials.md#roman-wfi-f106) use these sampling settings from `config.json`.

```python
kernels = undula.sample_window_kernels(
    diff, xi_c=24, window=128, n_probe=2, tol=1e-3
)
V = undula.WhiteningTransform(kernels)
delivered = undula.delivered_difference(diff, kernels)
```

Inspect `kernel_spectrum` for the filter spectrum. Use `whitening_residual` to examine remaining covariance, `whitening_check` to assess whitening and `background_whitening_check` to check the background. Since v0.7.8, `whitening_residual` and `whitening_check` respect an explicit `transform.output_valid` mask as well as the native science validity mask.

## Covariance-aware photometry

`SceneIndependentDifferenceCovariance` supplies the scene-independent covariance used for whitening. `PhysicalDifferenceCovariance` propagates the physical noise used to quantify flux uncertainty. Local whitening alone does not establish the uncertainty of a weighted flux.

| Function | Role |
| --- | --- |
| `support_weight` | Construct photometric weights on the source support |
| `transformed_weight` | Work with weights under a science-side transform |
| `covariance_solve` | Solve a covariance system |
| `measure_flux` | Perform the flux measurement with the `PhotometryResult` interface |
| `delivered_variance` | Evaluate variance in the delivered frame |
| `physical_flux_variance` | Propagate physical noise for a chosen weight |
| `physical_retention` | Compare the resulting S/N with the ideal science-only limit |

For an explicit calculation, continue from the whitened image above. `x0_plane` is the source position on the shared plane.

```python
import numpy as np

cov = undula.PhysicalDifferenceCovariance(diff)
weight, _ = undula.support_weight(diff, x0_plane, cov, transform=V)
pixels = np.where(V.valid, delivered.ravel(), 0.0)
flux = float(weight @ pixels)
variance, info = undula.physical_flux_variance(diff, weight, transform=V)
retention, _ = undula.physical_retention(
    diff, x0_plane, weight, transform=V, variance=variance, variance_info=info
)
```

!!! warning "Keep the joint position fixed"

    On a member of a joint fit, use the position protected in that fit. Off-position photometry and `NoiseEnsemble.flux_variance` reject unprotected positions. To search for candidates first, start with the reference-only construction.

## Detection and Monte Carlo

Use `score_positions` for a list of candidate coordinates or `score_map` for a field. `DetectionResult` is the public detection result type. The FITS workflow exposes the image through `detection_map`.

| Diagnostic | Use |
| --- | --- |
| `draw_ensemble`, `NoiseEnsemble` | Generate noise realizations and evaluate their statistics |
| `NoiseEnsemble.variance_map` | Estimate the variance at each delivered pixel |
| `NoiseEnsemble.covariance_disk`, `CovarianceDisk` | Inspect spatial covariance within a disk |
| `NoiseEnsemble.flux_variance` | Estimate variance for supplied photometric weights |
| `noise_absorption` | Assess how much noise the scene fit absorbs |
| `build_scene_fit_operators` | Construct the operators used in scene-fit diagnostics |
| `fitted_scene_bias`, `fitted_scene_bias_noise` | Assess fitted-scene bias and the noise in that diagnostic |

The variance map and covariance disk respect explicit output masks. For **reloaded FITS weights**, masked pixels in `photometric_weight.fits` contain `NaN`. Before calling `physical_retention` or `NoiseEnsemble.flux_variance`, zero non-finite entries in the loaded array.

```python
weight = np.where(np.isfinite(weight), weight, 0.0)
```

## I/O and preparation

### Level-2 data and geometry

| Module | Interfaces |
| --- | --- |
| `undula.io.adapters` | `TileDefinition` and `tile_definition` describe the tile. `wcs_geometry` and `wcs_rectangle_geometry` build WCS geometry. `effective_psf`, `epsf_transfer` and `gridded_epsf_transfer` adapt PSF inputs. |
| `undula.io.level2` | `read_level2` checks FITS units, including case-sensitive `BUNIT` prefixes. `write_products` writes the selection of images. |
| `undula.io.position` | `fit_source_response` and `NativeSourceResponse` support native-frame position fitting. `write_position_record` and `read_position_record` persist and reload the result. |

### STPSF inputs

Supply precomputed PSF stamps or grids to the fit. `STPSF_CHECKED_VERSIONS` lists `("2.1.0", "2.3.0", "2.3.1")` for both NIRCam and Roman WFI. Use `check_stpsf_version` and [match the simulation and kernel versions](issue.md#stpsf-version-consistency) for Roman WFI.

| Module | Helpers |
| --- | --- |
| `undula.io.stpsf` | `request_nircam_psf_stamp`, `prepare_stpsf_overdist`, `prepare_stpsf_grid` |
| `undula.io.stpsf_roman` | `request_wfi_psf_stamp`, `prepare_stpsf_roman`, `prepare_stpsf_roman_grid` |
| `undula.io.stpsf_grid` | `request_psf_stamp_grid`, `write_epsf_grid` |

### Response preparation

`prepare_response` packages oversampled effective PSF stamps and their detector positions into a `PreparedResponse` so PSF generation does not need to be repeated. In `undula.io.prepared`, use `write_prepared_response` to save it, `is_prepared_response` to identify a prepared input, and `read_prepared_response` and `validate_prepared_response` to reload and check it; tile-specific Fourier response compilation is then performed by `transfer.expansion(L, nu_flat, geometry, band=None)` and cached in memory per `geometry` object across runs sharing the same exposure and tile geometry.

For centering and response checks, the public interface includes `first_moment`, `windowed_centroid`, `consistent_transfer` and `exact_centered_transfer`. `measure_wcs_offset_vector` and `WCSOffsetVector` describe offsets associated with the WCS position convention.

## Runtime controls

Set environment variables before starting Python. The values below describe the examples or a specific action.

| Setting | Effect |
| --- | --- |
| `OPENBLAS_NUM_THREADS=1` | Confine OpenBLAS. Other values cause JWST exposure loading to run serially. |
| `OMP_NUM_THREADS=1` | Avoid nested OpenMP teams during parallel work. |
| `UNDULA_CPU_THREADS=8` | Use eight CPU threads for the CPU examples. |
| `UNDULA_GPU_MAX_TRANS=2` | Cap concurrent cuFINUFFT transforms as in the examples. The library default at 512 × 512 is three. |
| `UNDULA_BANNER=0` | Disable the startup banner. |

On the GPU backend, host ePSF preparation and JWST loading can use up to eight workers. Reduce `WorkflowConfig.load_workers` to lower the limit. `UNDULA_CPU_THREADS` applies to CPU runs. In Python, use `undula.set_banner_enabled` to control the banner and `undula.__version__` to check the release.

## API migration

The following names changed in v0.6.0. Old public names such as `whitened_image` raise `AttributeError` with guidance on the replacement.

| Earlier spelling | Current interface in v0.8.0 |
| --- | --- |
| `whitened_image` | `delivered_difference` |
| `LocalCovariance` | `WindowKernels` |
| `probe_local_covariance` | `sample_window_kernels` |
| `DifferenceResult.fitted_position` | `DifferenceResult.x_adopted` |
| `gram_apply`, `gram_diag` | `normal_term_apply`, `normal_term_diag` |
| `ConstantTransfer(kernel=...)` | `ConstantTransfer(epsf=...)` |
| `profile_factor`, `exact_profile_factor` | `centered_transfer`, `exact_centered_transfer` |

**v0.7.6 removed `undula.exact_whitening`.** Access raises `AttributeError`. Use the [supported transforms](#local-whitening). The same release accepted `"identity"` wherever `None` selects the native frame in photometry and `NoiseEnsemble`. Subsequent updates added explicit output-mask propagation and joint-fit position checks.
