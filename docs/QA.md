# Q & A

These notes summarize key methodological choices in UNDULA. For installation errors, runtime tuning, or solver convergence issues, see [Troubleshooting](issue.md).

## Which construction should I use? {#when-should-i-use-the-reference-only-construction-vs-the-joint-construction}

**Use the reference-only construction when no prior transient position is needed or available.** Fitting the static scene solely from transient-free reference exposures supports both transient detection and photometry whenever dither or roll diversity constrains the sky.

**Use the joint construction when transient-free references are scarce and a transient position is available.** Incorporating science exposures helps constrain the static scene while projecting out the transient signal and its first-order spatial derivatives around the adopted position on each visit. Even under single-reference scarcity in simulated Roman WFI F106 observations, the joint construction achieves a flux bias within 0.1% with little signal-to-noise loss, compared with several-percent biases from PSF-matched drizzle baselines ([see Figure 3](overview.md#simulated-roman-wfi-validation)).

## What does bias-controlled mean? {#why-do-you-call-the-method-bias-controlled-rather-than-unbiased}

For the reference-only construction, let $A$ and $B$ denote the linear response operators mapping retained sky coefficients to the reference exposures and to a given science exposure, respectively. In the unregularized limit, static-scene subtraction is unbiased for every admissible static sky if and only if

$$
\operatorname{Null}(A) \subseteq \operatorname{Null}(B),
\tag{1}
$$

meaning that any sky mode invisible to the reference exposures also leaves no signal in the science exposure. In the joint construction, the analogous condition $\operatorname{Null}(H_J) \subseteq \operatorname{Null}(B)$ holds on the joint normal matrix $H_J$ formed after projecting out each visit's transient template triplet.

In practice, ridge regularization with iterative refinement suppresses noise amplification from weakly constrained sky modes while keeping well-observed modes close to this zero-bias limit, making the practical estimator **bias-controlled** and keeping flux biases within 0.1% across the multiple-reference and single-reference joint Roman tests.

## Does UNDULA resample exposures onto the shared plane?

**No.** The shared tangent plane supplies coordinates for the latent static scene rather than a pixel grid: no exposure is resampled or interpolated onto it. UNDULA models each native detector pixel directly through its transformed linear response on that plane, accommodating arbitrary pointings, roll angles, nonlinear field distortion, and spatially varying ePSFs.

## Can I skip whitening? {#do-i-always-need-local-whitening-or-can-i-skip-it}

**Yes, when only flux measurements are needed.** UNDULA applies sliding-window local-stationary whitening by default (`science_side_transformation="scene-independent-whitening"`) to remove background pixel correlations for visual inspection, transient detection, and standalone external use, while also saving the unwhitened native difference. Because invertible whitening leaves the theoretical photometric information unchanged, users requiring only forced photometry at a given position can set `science_side_transformation="identity"` to run covariance-aware photometry directly on the native difference at lower computational cost.

## How does UNDULA handle small errors in the transient position?

Augmenting the point-source template at the adopted sky position with its two first-order spatial derivatives forms a **template triplet** that absorbs small centering offsets to first order, protecting both the joint static-scene fit and subsequent covariance-aware photometry against leading-order localization errors.

Substantially larger position offsets may not be well captured by this first-order expansion and can go beyond the regime targeted by the current mathematical formulation. Because this first paper formulates difference imaging and photometry for a single science exposure given an externally supplied position, more optimal supernova localization for photometry, such as jointly determining the position across multiple science exposures, will be addressed in a companion paper.

## How does UNDULA interact with STPSF and other PSF models? {#does-undula-call-stpsf-automatically}

UNDULA isolates its core differencing and photometry framework from any specific PSF simulator: it does not directly depend on STPSF or rely on STPSF internals, taking precomputed effective PSF models as inputs instead. Because Roman WFI and JWST users commonly work with STPSF, UNDULA provides dedicated preparation helpers to build effective PSF inputs from STPSF, while remaining equally compatible with empirical PSFs or other externally supplied PSF models.

## How does UNDULA relate to SFFT?

Compared with GPU-accelerated differencing codes on registered images such as [SFFT](https://thomasvrussell.github.io/sfft-doc/), the current UNDULA implementation carries a higher computational cost per unit area because it models native pixels across exposures without resampling. For wide-field surveys requiring rapid turnaround, one practical option is to use a fast conventional differencing code such as SFFT for initial wide-area candidate discovery, and then apply UNDULA locally around high-priority or host-contaminated targets for low-artifact subtraction and high-precision photometry.

## Can I run UNDULA on a CPU without a GPU? {#can-i-use-undula-on-a-laptop-or-cpu-without-a-gpu}

**Yes.** While UNDULA is primarily designed for GPU execution, a multi-threaded [CPU backend](installation.md) powered by FINUFFT is included by default. The four [128 × 128 example notebooks](tutorials.md#cpu-timings) run on 8 CPU threads in **19–42 s** for the core stages (**39–75 s** end-to-end including loading and response compilation) using about 2–4 GB of RAM, and a larger 256 × 256 JWST reference-only tile completed on eight AMD EPYC 7763 cores in 73 s to the whitened difference and 194 s through photometry. See the [512 × 512 A100 GPU benchmark](overview.md#runtime-on-gpu) for full-tile timings.
