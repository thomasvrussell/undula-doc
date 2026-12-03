# What's New

Release highlights adapted from the [`UNDULA` changelog](https://github.com/thomasvrussell/undula/blob/main/CHANGELOG.md).

## 2026

### `v0.7.2` (2026-12-03)

- Published the four demonstration datasets (`roman_reference_only`, `roman_joint`, `jwst_reference_only`, and `jwst_joint`) as [GitHub release archives](https://github.com/thomasvrussell/undula/releases/tag/v0.7.2), with download and unpack commands documented in `README.md` and `examples/README.md`.
- Code and numerical outputs are identical to `0.7.0`.

### `v0.7.1` (2026-12-02)

- Updated citation metadata in `README.md` and `CITATION.cff` for Hu et al. (2026), *Bias-Controlled Difference Imaging for Undersampled Space-Based Observations*, ahead of posting on arXiv.
- Code and numerical outputs are identical to `0.7.0`.

### `v0.7.0` (2026-12-02)

- **Bias-controlled terminology and acronym expansion.** The method is now referred to as *bias-controlled difference imaging*, and UNDULA stands for **Undersampled Native-pixel Differencing Using a Linear Algorithm** ("unbiased" is kept only for the exact unregularized limit where $\operatorname{Null}(A) \subseteq \operatorname{Null}(B)$). No function, option, or summary key changed.
- **Bitwise-repeatable CPU host transforms.** `undula.nufft.type1_sum` (`device="cpu"`) now runs on a single FINUFFT thread, avoiding nested OpenMP thread teams when callers build several exposures in parallel.
- **Faster parallel CPU setup in examples.** `examples/undula_examples.py` now defaults to `UNDULA_CPU_THREADS=8` and `OMP_NUM_THREADS=1`, shortening 8-core CPU PSF-response builds from `1.7–4.0 min` to `1.1–3.0 min`.
- **STPSF 2.3.1 support.** Added `2.3.1` to `undula.io.STPSF_CHECKED_VERSIONS`; Roman WFI simulations and their differencing kernels should come from the same `stpsf` release.

### `v0.6.2` (2026-11-28)

- **Case-sensitive surface-brightness units.** Unit parsing (`flux_to_jy` and `WorkflowConfig.bunit`) now distinguishes SI prefixes strictly so `mJy/sr` is never read as `MJy/sr`, and `read_level2` checks `SCI`, `ERR`, and `VAR_*` FITS `BUNIT` headers before fitting.
- **Joint-photometry position check.** Public photometry routines (`measure_flux`, `support_weight`, `physical_retention`, and `transformed_weight`) now refuse off-position queries on a joint-fit member exposure unless that position was protected during the fit.

### `v0.6.1` (2026-11-28)

- Added parallel ePSF preparation with in-memory node deduplication in `examples/undula_examples.py`.
- Separated `load & ePSF prep`, `PSF responses`, and `core` stages in example timing reports to match Figure 6 of Hu et al. (2026).

### `v0.6.0` (2026-11-28)

- **Public names aligned with the paper.** Old names raise an `AttributeError` naming their replacement:

| `0.5.2` | `0.6.0+` |
| --- | --- |
| `whitened_image` | `delivered_difference` |
| `LocalCovariance` / `probe_local_covariance` | `WindowKernels` / `sample_window_kernels` |
| `DifferenceResult.fitted_position` | `DifferenceResult.x_adopted` |
| `gram_apply` / `gram_diag` | `normal_term_apply` / `normal_term_diag` |
| `ConstantTransfer(kernel=...)` | `ConstantTransfer(epsf=...)` |
| `profile_factor` / `exact_profile_factor` | `centered_transfer` / `exact_centered_transfer` |

- **Transient exclusion for whitening probes.** In the joint construction, `sample_window_kernels` now skips probe pixels within `transient_exclusion_radius` of the adopted transient coordinate, keeping small-tile background scatter properly normalized.
- **Updated defaults.** `SceneFitConfig.ridge` and `WorkflowConfig.ridge` default to `0.004`, and `WorkflowConfig.L` defaults to `256`.
