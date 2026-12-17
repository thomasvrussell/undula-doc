# Roadmap {#todo-list}

The items below describe proposed extensions. The [API Reference](api.md) documents the functionality available in v0.7.8.

## Method and pipeline extensions

- [ ] **Multi-epoch light curves and joint localization.** Refine the transient position across science visits. Combine native-pixel measurements within and across epochs, accounting for cross-exposure and cross-epoch covariance.
- [ ] **Correlated Level-2 noise.** Extend the input noise model beyond `DiagonalNoise` to account for short-range background correlations in calibrated inputs. Propagate those correlations through fitting, whitening and photometry.
- [ ] **Chromatic PSFs.** Model how source colors change the effective response across a broadband scene.
- [ ] **Roman WFI Level-2 calibration.** Account for jitter, cross-roll astrometric trends, foreground proper motion and spatial ePSF variation on corner detectors. Standardize H4RG data-quality masks.

## Software and diagnostics

- [ ] **Unsampled sky modes.** Show which Fourier modes a reference set leaves unconstrained and how a rotation or shift can expose those modes on the science detector.

## Completed milestones

- [x] **Matrix-free solver.** Double-precision CPU and GPU scene fits, local whitening, covariance-aware photometry and Monte Carlo diagnostics.
- [x] **Public interfaces.** [FITS and array workflows](api.md#architecture-and-module-map) with paper-aligned names and defaults.
- [x] **Roman and JWST examples.** [Four notebooks and a command-line runner](tutorials.md) with data archives, CPU defaults and GPU settings for the paper tiles.
- [x] **Parallel preparation.** Threaded PSF response compilation, reduced working memory and reuse of compiled responses.
- [x] **Mask and position checks.** [Recent releases](new.md) propagate explicit output masks into diagnostics and enforce joint-fit position protection.
