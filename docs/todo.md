---
hide:
  - navigation
---

# Roadmap {#todo-list}

The items below outline planned methodological and software extensions beyond UNDULA v0.8.0; see the [API Reference](api.md) for current functionality.

## Planned extensions

- [ ] **Multi-epoch light curves and joint localization.** Jointly determine the transient position and combine native-pixel flux measurements within each epoch and across an entire light curve, accounting for cross-exposure and cross-epoch covariances.
- [ ] **Correlated input pixel noise.** Extend the input noise model beyond diagonal pixel variances to propagate interpixel capacitance and short-range Level-2 background correlations through scene fitting, whitening, and photometry.
- [ ] **Chromatic PSFs.** Relax the single fiducial static-scene spectrum assumption to account for spatially varying source colors across broadband observations.
- [ ] **Standalone linear coaddition helpers.** Expose convenience wrappers for rendering a reference-only static-scene fit directly onto a prescribed output grid and target ePSF without pixel resampling.

## Completed in v0.8.0

- [x] **Matrix-free native-pixel solver.** Double-precision GPU and multi-threaded CPU scene fitting, sliding-window local-stationary whitening, covariance-aware linear photometry, and Monte Carlo diagnostics.
- [x] **Level-2 workflow and modular Python API.** End-to-end [calibrated FITS workflow and in-memory array API](api.md) with paper-aligned public interfaces, explicit output-mask propagation, and joint-fit position protection.
- [x] **Simulated Roman WFI and real JWST/NIRCam benchmarks.** [Four reproducible notebooks and CLI runner](tutorials.md) with `undula-data` release archives, out-of-the-box CPU installation, and parallel PSF response compilation.
