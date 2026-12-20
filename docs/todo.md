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
