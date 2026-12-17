# What's New

Release highlights adapted from the [`UNDULA` changelog](https://github.com/thomasvrussell/undula/blob/main/CHANGELOG.md).

## 2026

### `v0.7.8` (2026-12-17)

- **Generic Linux BLAS safety.** `_numpy_uses_openblas` now treats generic BLAS wrappers (`blas` / `cblas`, such as Linux conda-forge NumPy builds linking OpenBLAS at runtime) conservatively as OpenBLAS while continuing to recognize explicit non-OpenBLAS backends (`accelerate`, `mkl`, `blis`).
- **Delivered-mask consistency in whitening diagnostics.** `whitening_residual` and `whitening_check` now honor explicit `transform.output_valid` masks alongside the native science validity mask, and `support_weight` checks science-grid shape before computing template footprints.
- **Example resilience and packaging.** Fixed a retry deadlock in `RomanArrays._prepare_roman_grid_cached` when serial PSF node preparation fails (`UNDULA_CPU_THREADS=1`), added `finufft>=2.2` to the `dev` extra, and clarified headline stage timing and FITS weight `NaN` zero-filling.

### `v0.7.7` (2026-12-17)

- **Output masks and joint-fit guards.** `NoiseEnsemble.variance_map`, `NoiseEnsemble.covariance_disk`, and `support_weight` honor explicit `output_valid` masks; `NoiseEnsemble.flux_variance` rejects unprotected off-position queries on joint-fit members; `write_products` handles one-shot `select` iterators; and the startup banner renders `undula.__version__` dynamically.
- **CPU example defaults and CI.** Apple Accelerate NumPy builds are no longer misidentified as OpenBLAS; the four example notebooks default to `BACKEND = "cpu"` (`128 × 128` tile) with refreshed CPU outputs; added data-free CPU regression tests to CI and updated `CITATION.cff`.

### `v0.7.6` (2026-12-15)

- **Public API cleanup.** Removed `undula.exact_whitening` from the public package, accepted `"identity"` wherever `None` selects the native frame in photometry and `NoiseEnsemble`, and unified large-tile (>5,000 retained modes) transformed certification solve warnings.

### `v0.7.5` (2026-12-12)

- **Lower working memory and faster whitening/photometry.** Reused FINUFFT plans per CPU build thread, streamed thin-SVD mode subsets, defaulted GPU sub-batches to 3 transforms at `512 × 512`, added batched GPU FFT whitening for large window sets, restricted support-weight projections to overlapping windows, and parallelized CPU physical-covariance and window-filter terms in deterministic order.

### `v0.7.4` (2026-12-11)

- **In-library multi-threaded PSF response builds.** Exact gridded PSF transport now parallelizes across `build_thread_count()` CPU threads inside the library with bounded concurrent builds (`BUILDS_AT_ONCE`), cutting 8-core `128 × 128` CPU response builds from `70–190 s` (`4.0–6.1 GB`) to `58–111 s` (`3.2–4.1 GB`) while matching `0.7.3` bit for bit on CPU. Required `cufinufft>=2.5.0` in the `gpu` extra.

### `v0.7.3` (2026-12-04)

- Refined the startup banner wordmark and moved the four demonstration archives to [`thomasvrussell/undula-data`](https://github.com/thomasvrussell/undula-data/releases/tag/v1.0.0) (`v1.0.0`).

### `v0.7.2` (2026-12-03)

- Published the four demonstration datasets (`roman_reference_only`, `roman_joint`, `jwst_reference_only`, and `jwst_joint`) as release archives (now hosted at [`thomasvrussell/undula-data` `v1.0.0`](https://github.com/thomasvrussell/undula-data/releases/tag/v1.0.0)), with download and unpack commands documented in `README.md` and `examples/README.md`.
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
