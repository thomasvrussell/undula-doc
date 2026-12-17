# Q & A

## When should I use the reference-only construction vs. the joint construction?

!!! answer "Choosing between the two constructions"

    - Choose the **reference-only construction** (`fit_reference` / `run_reference_only`) when you have multiple transient-free references with good dither or roll coverage, or whenever you want to detect and localize transients without an input sky coordinate.
    - Choose the **joint construction** (`fit_joint` / `run_joint`) when transient-free references are scarce (such as a single reference visit) or when you want the highest photometric accuracy at a known transient position. Science exposures join the static-scene fit while the transient template triplet is projected out on each visit.

    In the single-reference Roman WFI test of Hu et al. (2026, Figure 3b), moving from reference-only to joint lowers the flux bias from `+1.86%` to `+0.04%`.

## Why do you call the method "bias-controlled" rather than "unbiased"?

!!! answer "Exact limit vs. regularized estimator"

    In the unregularized limit, static-scene bias vanishes strictly for every admissible sky whenever $\operatorname{Null}(A) \subseteq \operatorname{Null}(B)$, meaning every sky mode unseen by the fitted exposures also produces zero response on the science exposure.

    On noisy undersampled data, leaving weakly constrained modes unregularized would amplify noise. UNDULA therefore applies ridge regularization with iterative refinement to control that noise while keeping well-observed modes very close to the zero-bias limit (within `0.1%` in our Roman tests). We call this practical regime **bias-controlled**, and reserve "unbiased" for the exact unregularized limit.

## Does UNDULA resample exposures onto the shared plane?

!!! answer "Native pixels throughout"

    No. The shared tangent plane $\Omega$ only supplies continuous coordinates for the Fourier representation of the static sky; it is not an image and has no pixels. Every native detector pixel is modeled directly at its own detector location through its WCS map $\Gamma_e$ and effective PSF, so no input image is ever interpolated or resampled.

## Do I always need local whitening, or can I skip it?

!!! answer "Whitened delivered difference vs. `V = I`"

    By default (`science_side_transformation="scene-independent-whitening"`), UNDULA builds sliding-window whitening filters from exact columns of the propagated covariance and outputs a locally whitened **delivered difference image** with uncorrelated background noise, ready for detection and visual inspection.

    Because an invertible whitening transformation leaves the photometric information unchanged, users who only need forced photometry at a known coordinate can set `science_side_transformation="identity"` ($V = I$). This skips local whitening and runs covariance-aware photometry directly on the native difference in less time.

## How does UNDULA handle small errors in the transient position?

!!! answer "Template triplet"

    Both the joint fit and the linear flux estimator augment the point-source template at the adopted sky coordinate $x_0$ with its two first-order spatial derivatives. Profiling out this three-component **template triplet** in the joint fit and calibrating against it in photometry absorbs small centering offsets to leading order without biasing the flux.

## Does UNDULA call `stpsf` on its own?

!!! answer "Precomputed ePSF inputs"

    No. UNDULA takes effective-PSF grids (or single constant stamps) as inputs rather than calling a PSF simulator internally, keeping the core solver lightweight and instrument-agnostic. Convenience helpers in `undula.io.stpsf` prepare ePSF grids from raw STPSF outputs for Roman WFI and JWST/NIRCam.

## How does UNDULA relate to SFFT?

!!! answer "Two tools for different stages"

    [SFFT](https://thomasvrussell.github.io/sfft-doc/) performs fast GPU-accelerated subtraction in Fourier space on registered images, making it well suited for rapid, wide-area transient searches. **UNDULA** solves the native-pixel forward problem without resampling to keep photometric biases within `0.1%` on undersampled space-based data such as Roman WFI and JWST/NIRCam. In wide-field surveys, the two work naturally together: run a fast code like SFFT for initial survey-wide discovery, then run UNDULA locally around priority or host-contaminated candidates for clean subtraction and precision photometry.

## Can I use UNDULA on a laptop or CPU without a GPU?

!!! answer "Full CPU backend for `128 × 128` and `256 × 256` tiles"

    Yes. Installing `pip install -e '.[fast]'` gives you the complete double-precision CPU backend (`FINUFFT`), which runs the exact same solver and produces the same scientific results as the GPU path.

    In practice, you simply keep the tile size around `128 × 128` or `256 × 256` rather than running a wide `512 × 512` field:

    - **`128 × 128` on 8 CPU cores:** across all four Roman and JWST paper examples, the whitened difference image is ready in **`14–28 s`** and the full core run (with covariance-aware photometry) finishes in **`46–91 s`** (`3.2–4.1 GB` peak RAM since `v0.7.4`), agreeing with `512 × 512` photometry within `0.01 σ`.
    - **`256 × 256` on 8 CPU cores (`WorkflowConfig` default):** on the 13-reference JWST/NIRCam example, the scene fit takes `19 s`, the whitened difference image is ready in **`73 s`** (~1.2 min), and the full core run with photometry finishes in **`194 s`** (~3.2 min).

    An NVIDIA GPU (`CUDA 12`) is only needed when you want wide `512 × 512` tiles (`55–105 s` core time on one A100) or high-throughput batch processing.
