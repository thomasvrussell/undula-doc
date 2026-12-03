# What's New

Release highlights from the [`UNDULA` changelog](https://github.com/thomasvrussell/undula/blob/main/CHANGELOG.md).

## 2026

### `v0.7.2` — Dec 3, 2026

- Published all four demonstration data archives (`roman_reference_only`, `roman_joint`, `jwst_reference_only`, `jwst_joint`) as [GitHub release assets](https://github.com/thomasvrussell/undula/releases/tag/v0.7.2).
- Added direct download and unpack commands to `README.md` and `examples/README.md` so users can run the CPU quickstart out of the box.
- Code and numerical outputs are identical to `v0.7.0`.

### `v0.7.1` — Dec 2, 2026

- Finalized citation metadata (`CITATION.cff` and `README.md`) for Hu et al. (2026), *Bias-Controlled Difference Imaging for Undersampled Space-Based Observations*, ahead of arXiv posting.
- Code and numerical outputs are identical to `v0.7.0`.

### `v0.7.0` — Dec 2, 2026

- **Terminology & acronym update:** Adopted *bias-controlled difference imaging* and the full expansion **Undersampled Native-pixel Differencing Using a Linear Algorithm** across metadata, banner, and docstrings ("unbiased" is reserved strictly for the unregularized exact solution limit when $\operatorname{Null}(A) \subseteq \operatorname{Null}(B)$). No function, option, or record key changed.
- **Deterministic single-thread CPU host transforms:** `undula.nufft.type1_sum` (`device="cpu"`) now uses a single FINUFFT thread, eliminating OpenMP oversubscription when callers build multiple exposure responses in parallel and ensuring bitwise reproducibility.
- **Faster CPU example setup:** `examples/undula_examples.py` now defaults to `UNDULA_CPU_THREADS=8` and `OMP_NUM_THREADS=1`, reducing 8-core CPU PSF-response setup from `1.7–4.0 min` to `1.1–3.0 min`.
- **STPSF 2.3.1 validation:** Added `stpsf 2.3.1` to `undula.io.STPSF_CHECKED_VERSIONS` (noting that WFI wavefront updates between `2.3.0` and `2.3.1` require matching versions between simulated images and differencing kernels).

### `v0.6.2` — Nov 28, 2026

- **Strict unit guards:** Surface-brightness unit parsing (`flux_to_jy`, `WorkflowConfig.bunit`) is now case-sensitive so `mJy/sr` is never mistaken for `MJy/sr`, and `read_level2` validates `SCI`, `ERR`, and `VAR_*` FITS `BUNIT` headers against the declared unit before fitting.
- **Joint-photometry safety guard:** Public calibrated photometry routines (`measure_flux`, `support_weight`, `physical_retention`, `transformed_weight`) now refuse off-position requests on a joint-fit member exposure unless that candidate position was protected during the fit.

### `v0.6.1` — Nov 28, 2026

- Added parallel ePSF preparation with in-memory node deduplication in `examples/undula_examples.py`.
- Split example timing reports into `load & ePSF prep`, `PSF responses`, and `core` stages to align with Figure 6 of Hu et al. (2026).

### `v0.6.0` — Nov 28, 2026

- **Paper-aligned API naming:** Updated public names to match Hu et al. (2026) (with helpful `AttributeError` messages pointing old names to their replacements):

| `0.5.2` | `0.6.0+` |
| --- | --- |
| `whitened_image` | `delivered_difference` |
| `LocalCovariance` / `probe_local_covariance` | `WindowKernels` / `sample_window_kernels` |
| `DifferenceResult.fitted_position` | `DifferenceResult.x_adopted` |
| `gram_apply` / `gram_diag` | `normal_term_apply` / `normal_term_diag` |
| `ConstantTransfer(kernel=...)` | `ConstantTransfer(epsf=...)` |
| `profile_factor` / `exact_profile_factor` | `centered_transfer` / `exact_centered_transfer` |

- **Transient exclusion for joint-fit whitening probes:** `sample_window_kernels` now skips probe pixels within `transient_exclusion_radius` of the adopted transient position, improving blank-sky variance accuracy on small tiles.
- **Updated defaults:** `SceneFitConfig.ridge` and `WorkflowConfig.ridge` default to `0.004`; `WorkflowConfig.L` defaults to `256`.
