# Todo List & Roadmap

Planned scientific extensions and software improvements tracked for future releases of **UNDULA**.

## Planned Method & Pipeline Extensions

- [ ] **Multi-epoch light-curve photometry and joint localization** — Extend the single-exposure framework to jointly refine the transient position across science epochs and combine multiple exposures within and across epochs on native pixels, propagating full cross-exposure and cross-epoch covariances (planned for the companion paper).
- [ ] **Correlated background noise in Level-2 exposures** — Support locally stationary, short-range spatial pixel covariance in the input noise model (beyond `DiagonalNoise`) and propagate it through scene fitting, whitening, and covariance-aware flux uncertainties.
- [ ] **Chromatic ePSFs and broadband scene-color effects** — Account for wavelength-dependent PSF variations across spatially varying host-galaxy colors in broadband space-based observations.
- [ ] **Roman WFI Level-2 calibration adapters** — Add support for per-exposure differential PSF jitter broadening, higher-order cross-roll astrometric detrending with stellar proper motion, corner-detector quadratic ePSF grids, and standardized H4RG data-quality bitmask policies.

## Software & Diagnostics Improvements

- [ ] **In-library multi-threaded PSF response compilation** — Parallelize exposure response construction inside `fit_reference` and `fit_joint` using worker threads (matching the pattern currently used in `examples/undula_examples.py`) while keeping bitwise reproducibility on CPU and safe serialization on GPU.
- [ ] **Unsampled sky-mode diagnostic helper** — Add a lightweight diagnostic and tutorial utility visualizing static-sky Fourier modes that are poorly constrained by a reference set yet leak onto a rotated or shifted science exposure, illustrating how dither/roll diversity and the joint construction remove aliasing.

## Completed Milestones

- [x] **Matrix-free GPU & CPU engine (`v0.6.0`)** — Double-precision matrix-free scene fitting, sliding-window local whitening, covariance-aware linear photometry, and Monte Carlo variance/leverage diagnostics.
- [x] **Paper-aligned public API (`v0.6.0`–`v0.7.0`)** — Naming, defaults, and terminology aligned with Hu et al. (2026).
- [x] **Reproducible Roman & JWST demonstrations (`v0.7.2`)** — Four runnable notebooks, CLI runner (`examples/run_example.py`), and published release data archives covering CPU (`128 × 128`) and A100 GPU (`512 × 512`) execution.
