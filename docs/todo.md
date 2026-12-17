# Todo List

Open extensions and software improvements planned for upcoming versions of **UNDULA**.

## Method and Pipeline Extensions

- [ ] **Multi-epoch light-curve photometry and joint localization.** Extend the single-exposure workflow to refine the transient position jointly across science visits and combine exposures within and across epochs on native pixels, accounting for full cross-exposure and cross-epoch covariances (planned for a companion paper).
- [ ] **Correlated pixel noise in Level-2 inputs.** Extend the input noise model beyond diagonal pixel variances (`DiagonalNoise`) to handle short-range, locally stationary background correlations in calibrated exposures, propagating them through scene fitting, whitening, and flux uncertainties.
- [ ] **Chromatic PSFs in broadband imaging.** Address source-to-source color variation across the static sky when wavelength-dependent PSFs make pixel responses depend on local scene colors.
- [ ] **Roman WFI Level-2 calibration adapters.** Add support for per-exposure PSF jitter broadening, higher-order cross-roll astrometric detrending with foreground proper motion, quadratic spatial ePSF variation on corner detectors, and standardized H4RG data-quality bitmask rules.

## Software and Diagnostics

- [ ] **Unsampled sky-mode diagnostic.** Provide a small pedagogical helper and notebook example visualizing static-sky Fourier modes left unconstrained by a reference set that would otherwise leak onto a rotated or shifted science exposure.

## Completed Milestones

- [x] **Matrix-free GPU and CPU solver (`v0.6.0`).** Double-precision matrix-free scene fitting, sliding-window local whitening, covariance-aware linear photometry, and Monte Carlo variance and leverage diagnostics.
- [x] **Paper-aligned API and defaults (`v0.6.0`–`v0.7.0`).** Public names, defaults, and terminology matched to Hu et al. (2026).
- [x] **Runnable Roman and JWST examples (`v0.7.2`–`v0.7.7`).** Four step-by-step notebooks defaulting to CPU (`128 × 128`), a command-line runner (`examples/run_example.py`), and public example archives (`thomasvrussell/undula-data` `v1.0.0`) supporting both 8-core CPU (`128 × 128`) and A100 GPU (`512 × 512`) runs.
- [x] **In-library multi-threaded PSF response builds and reduced memory (`v0.7.4`–`v0.7.5`).** Gridded PSF response compilation parallelizes inside the library across CPU worker threads while preserving bitwise-identical CPU outputs, cutting 8-core `128 × 128` peak memory to `3.2–4.1 GB`.
