# Todo List

Open extensions and software improvements planned for upcoming versions of **UNDULA**.

## Method and Pipeline Extensions

- [ ] **Multi-epoch light-curve photometry and joint localization.** Extend the single-exposure workflow to refine the transient position jointly across science visits and combine exposures within and across epochs on native pixels, accounting for full cross-exposure and cross-epoch covariances (planned for a companion paper).
- [ ] **Correlated pixel noise in Level-2 inputs.** Extend the input noise model beyond diagonal pixel variances (`DiagonalNoise`) to handle short-range, locally stationary background correlations in calibrated exposures, propagating them through scene fitting, whitening, and flux uncertainties.
- [ ] **Chromatic PSFs in broadband imaging.** Address source-to-source color variation across the static sky when wavelength-dependent PSFs make pixel responses depend on local scene colors.
- [ ] **Roman WFI Level-2 calibration adapters.** Add support for per-exposure PSF jitter broadening, higher-order cross-roll astrometric detrending with foreground proper motion, quadratic spatial ePSF variation on corner detectors, and standardized H4RG data-quality bitmask rules.

## Software and Diagnostics

- [ ] **Worker-thread PSF response builds inside the library.** Parallelize exposure response compilation inside `fit_reference` and `fit_joint` across CPU worker threads while preserving bitwise-identical results on CPU and serialized execution on GPU.
- [ ] **Unsampled sky-mode diagnostic.** Provide a small pedagogical helper and notebook example visualizing static-sky Fourier modes left unconstrained by a reference set that would otherwise leak onto a rotated or shifted science exposure.

## Completed Milestones

- [x] **Matrix-free GPU and CPU solver (`v0.6.0`).** Double-precision matrix-free scene fitting, sliding-window local whitening, covariance-aware linear photometry, and Monte Carlo variance and leverage diagnostics.
- [x] **Paper-aligned API and defaults (`v0.6.0`–`v0.7.0`).** Public names, defaults, and terminology matched to Hu et al. (2026).
- [x] **Runnable Roman and JWST examples (`v0.7.2`).** Four step-by-step notebooks, a command-line runner (`examples/run_example.py`), and public example archives supporting both 8-core CPU (`128 × 128`) and A100 GPU (`512 × 512`) runs.
