# Q & A

Use these questions to choose a fit and interpret the result. For installation errors, unexpected runtime or a failed solve, see [Troubleshooting](issue.md).

## Which construction should I use? {#when-should-i-use-the-reference-only-construction-vs-the-joint-construction}

**Start with reference-only when no prior transient position is needed or available.** The fit uses only transient-free reference exposures, supporting both detection and photometry when dither or roll coverage constrains the static sky.

**Use the joint construction when references are scarce and a transient position is given.** Incorporating science exposures helps constrain the static scene while projecting out the point-source template and its first-order spatial derivatives on each visit to protect the transient. Even with a single reference exposure in the simulated Roman F106 test, the joint fit keeps systematic flux bias within 0.1% with little signal-to-noise loss, whereas PSF-matched drizzle baselines show several-percent biases. [Compare the Figure 3 fits](overview.md#simulated-roman-wfi-validation).

## What does bias-controlled mean? {#why-do-you-call-the-method-bias-controlled-rather-than-unbiased}

The practical estimator uses ridge regularization and iterative refinement to limit noise from weakly constrained modes. In the selected Roman examples, the resulting flux biases were within 0.1%. That number describes those simulations.

The exact unregularized estimator is unbiased for every admissible static sky when

$$
\operatorname{Null}(A) \subseteq \operatorname{Null}(B).
\tag{1}
$$

Every sky pattern that escapes the fitted exposures ($A$) must also leave no signal in the science exposure ($B$). Otherwise the references can look identical for two skies that predict different science pixels.

## Does UNDULA resample exposures onto the shared plane?

**No.** The shared tangent plane supplies coordinates for a continuous sky model. UNDULA evaluates each pixel through its own WCS and ePSF. In [How It Works](how-it-works.md), watch Steps 6–9 to see the pixel integral stay fixed as its coordinate system changes.

## Can I skip whitening? {#do-i-always-need-local-whitening-or-can-i-skip-it}

**Yes, for forced photometry at a known position.** Set `science_side_transformation="identity"` to work with the native difference. Invertible whitening preserves the available photometric information when the weights and covariance use the corresponding transform.

For visual inspection or detection, the default `"scene-independent-whitening"` uses local filters to reduce background correlations. Check the result with [whitening diagnostics](api.md#local-whitening). In either frame, propagate physical noise to estimate a flux uncertainty.

## How does UNDULA handle small errors in the transient position?

A small position offset changes a point-source image to first order along its two spatial derivatives. Those derivatives and the source template form the **template triplet**. The joint fit projects out the triplet and the photometry accounts for it. Larger shifts may require a new fit at a revised coordinate. On a joint-fit member, the [position guard](api.md#covariance-aware-photometry) prevents measurements at unprotected positions.

## Does UNDULA call STPSF on its own?

**No.** Supply precomputed ePSF grids or constant stamps. The [STPSF helpers](api.md#stpsf-inputs) support preparation for Roman WFI and JWST/NIRCam before fitting.

## How does UNDULA relate to SFFT?

[SFFT](https://thomasvrussell.github.io/sfft-doc/) works on registered images and can search large fields quickly on a GPU. UNDULA models native pixels around selected candidates. A survey can use SFFT for initial discovery, then UNDULA for subtraction near compact host structure, localization and covariance-aware photometry.

## Can I use a laptop without a GPU? {#can-i-use-undula-on-a-laptop-or-cpu-without-a-gpu}

**Yes.** The [CPU installation](installation.md) uses FINUFFT by default. The v0.7.7–0.8.0 examples default to 128 × 128 with all visits and about 2–4 GB of RAM. Saved eight-thread notebook runs took **19–42 s** for the core and **39–75 s** including setup, excluding optional diagnostics.

For a larger 256 × 256 JWST reference-only tile, a separate eight-core AMD EPYC 7763 run took 73 s to produce the whitened difference and 194 s through photometry. See the [CPU notebook timings](tutorials.md#cpu-timings) and [512 × 512 A100 benchmark](overview.md#runtime-on-gpu) for the measurements behind these choices.
