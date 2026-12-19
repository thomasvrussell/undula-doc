# What's New

**UNDULA v0.8.0** was released on 17 December 2026 at commit [`0616c4f`](https://github.com/thomasvrussell/undula/commit/0616c4f). This release simplifies default installation and moves comprehensive guides to this dedicated documentation site. Tagged releases are listed on [GitHub Releases](https://github.com/thomasvrussell/undula/releases).

## 2026

### v0.8.0 (2026-12-17)

- **Simplified default CPU installation.** Promoted `finufft>=2.2`, `astropy>=5.3`, and `pysiaf` into default core dependencies so `pip install -e .` provides the complete CPU backend and Level-2 / STPSF preparation helpers out of the box, while keeping `import undula` lightweight (loading NumPy alone until other modules are called).
- **Cleaner optional extras.** Removed the redundant `fast`, `fits`, and `stpsf` extras; optional extras are now `gpu` (`pip install -e '.[gpu]'`), `position`, and `dev`.
- **Dedicated documentation site.** Streamlined the repository `README.md` into a concise entry point directing users to this documentation site and added the `Documentation` link to `pyproject.toml`.

### v0.7.8 (2026-12-17)

- **Delivered masks.** `whitening_residual` and `whitening_check` account for explicit `transform.output_valid` masks alongside native science validity. `support_weight` checks the science-grid shape before computing template footprints.
- **Linux threading.** Generic `blas` and `cblas` wrappers are treated conservatively as OpenBLAS. Explicit Accelerate, MKL and BLIS backends remain distinguishable.
- **Preparation and packaging.** A failed serial Roman PSF-node preparation can be retried without a deadlock. The `dev` extra now includes `finufft>=2.2`.
- **Examples.** The [notebook timing guide](tutorials.md#cpu-timings) separates response builds, core work and optional diagnostics. When reusing [saved FITS weights](issue.md#non-finite-saved-weights), zero masked entries first.

### v0.7.7 (2026-12-17)

The four notebooks and command-line runner default to **CPU, 128 × 128** with all exposures. Saved results are available for all four cases. CI includes CPU regression tests that run without the demonstration archives.

`NoiseEnsemble.variance_map`, `NoiseEnsemble.covariance_disk` and `support_weight` honor explicit output masks. `NoiseEnsemble.flux_variance` rejects unprotected off-position queries on joint-fit members. `write_products` handles one-shot selection iterators, and the startup banner reads `undula.__version__`.

### v0.7.6 (2026-12-15)

`undula.exact_whitening` was removed. In photometry and `NoiseEnsemble`, `"identity"` is accepted wherever `None` selects the native frame. See [API migration](api.md#api-migration) and [local whitening](api.md#local-whitening).

### v0.7.5 (2026-12-12)

The solver reuses FINUFFT plans per CPU build thread, streams thin-SVD mode subsets and batches GPU FFTs for large sets of whitening windows. Support weights use overlapping windows, and CPU covariance and filter terms run in parallel in deterministic order. At 512 × 512 the GPU default is three transforms per sub-batch.

### v0.7.4 (2026-12-11)

Gridded PSF response compilation moved to parallel workers inside the library. In the **v0.7.4 setup benchmark** on eight AMD EPYC 7763 cores at 128 × 128, response builds took 58–111 s with 3.2–4.1 GB peak RAM. The GPU extra requires `cufinufft>=2.5.0`.

### v0.7.3 (2026-12-04)

The four demonstration archives moved to [`undula-data` v1.0.0](https://github.com/thomasvrussell/undula-data/releases/tag/v1.0.0). The [tutorials](tutorials.md#downloading-all-four-example-datasets) include the download commands.

## Earlier changes

- <span id="v072-2026-12-03">The four example datasets became available as release archives.</span>
- <span id="v071-2026-12-02">The citation metadata was updated for Hu et al. (2026).</span>
- <span id="v070-2026-12-02">The terminology was aligned with the paper.</span> The package added STPSF 2.3.1 support and confined host `type1_sum` to a single FINUFFT thread to avoid nested parallelism.

| Release | Changes to remember |
| --- | --- |
| <span id="v062-2026-11-28">v0.6.2</span> | Case-sensitive `BUNIT` checks and position guards for photometry on joint-fit members |
| <span id="v061-2026-11-28">v0.6.1</span> | Parallel ePSF preparation with node deduplication and separate timing stages in examples |
| <span id="v060-2026-11-28">v0.6.0</span> | [Paper-aligned public names](api.md#api-migration), `ridge=0.004` and `WorkflowConfig.L=256`. Joint whitening probes exclude pixels near the protected position. |
