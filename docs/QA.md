# Q & A

## When should I use the reference-only construction vs. the joint construction?

!!! answer "Choosing a construction"

    - Use the **reference-only construction** (`fit_reference` / `run_reference_only`) when you have multiple transient-free reference exposures with sufficient dither and roll diversity, or whenever you need blind transient detection and localization without a prior sky coordinate.
    - Use the **joint construction** (`fit_joint` / `run_joint`) when transient-free references are scarce (for example, only a single reference exposure) or when you want the highest photometric precision at an already known transient coordinate. Science visits join the static-scene fit while the transient template triplet is projected out exactly on each science visit.

    On a single-reference Roman WFI simulation (Hu et al. 2026, Figure 3b), switching from reference-only to joint reduces the flux bias from `+1.86%` to `+0.04%`.

## Why is UNDULA described as "bias-controlled" rather than "unbiased"?

!!! answer "Exact limit vs. regularized fit"

    In the unregularized exact limit, static-scene bias vanishes strictly for every admissible sky whenever $\operatorname{Null}(A) \subseteq \operatorname{Null}(B)$ (every sky mode unseen by the fitted exposures also produces zero response on the science exposure).

    In real undersampled observations, weakly constrained high-frequency modes would amplify pixel noise without regularization. UNDULA therefore applies ridge regularization with iterated-Tikhonov refinement, trading a tiny, tunable bias against noise suppression. Because the practical regularized estimator keeps static-scene bias controlled by the ridge parameter $\lambda$ and refinement count $k$ (well below `0.1%` in our Roman benchmarks), we describe the practical workflow as **bias-controlled**, reserving "unbiased" for the exact unregularized limit.

## Does UNDULA resample input exposures onto the shared plane?

!!! answer "No pixel resampling"

    No. The shared tangent plane $\Omega$ is a continuous coordinate frame for the latent Fourier representation of the static sky — it is not a pixel grid. Each native pixel is modeled directly at its own detector position through the exact detector-to-plane map $\Gamma_e$ and its transported effective PSF kernel. No input exposure is ever interpolated or resampled.

## Do I always need local whitening, or can I skip it?

!!! answer "Delivered whitened difference vs. `V = I`"

    By default (`science_side_transformation="scene-independent-whitening"`), UNDULA builds sliding-window local-stationary whitening kernels deterministically from exact columns of the propagated difference covariance and outputs a locally whitened **delivered difference image** with uncorrelated background noise. This is ideal for detection, visualization, and external downstream tools.

    Because an invertible linear whitening transform preserves the theoretical photometric information, if you only require covariance-aware forced photometry at a known position, you can set `science_side_transformation="identity"` ($V = I$). This skips local whitening and runs photometry directly on the native difference at lower runtime cost.

## How does UNDULA handle uncertainty in the transient position?

!!! answer "Template triplet protection"

    Both the joint static-scene fit and the covariance-aware flux estimator augment the point-source template at the adopted sky coordinate $x_0$ with its two first-order spatial derivatives, forming a **template triplet**. Profiling out (in the joint fit) and calibrating against (in photometry) this triplet absorbs leading-order centering offsets without biasing the measured flux.

## Does UNDULA call `stpsf` automatically?

!!! answer "External ePSF inputs"

    No. UNDULA never invokes a PSF simulator internally; effective-PSF grids (or single constant ePSF stamps) are supplied as inputs so the solver stays decoupled from mission-specific simulators. Helper utilities in `undula.io.stpsf` convert raw STPSF grids for Roman WFI and JWST/NIRCam into UNDULA's ePSF format.

## How does UNDULA relate to SFFT?

!!! answer "Complementary tools"

    [SFFT](https://thomasvrussell.github.io/sfft-doc/) performs fast GPU-accelerated image subtraction in Fourier space on registered images and is well suited for survey-wide real-time transient discovery. **UNDULA** targets the severely undersampled space-based regime (Roman WFI, JWST/NIRCam) where resampling and convolutional PSF matching leave host-galaxy residuals above the `0.1%` cosmology budget. In wide-field surveys, the two complement each other naturally: discover candidates across the full field with a fast code like SFFT, then run UNDULA locally around high-priority or host-contaminated transients for precision subtraction and photometry.

## Can I run UNDULA without a GPU?

!!! answer "CPU vs. GPU"

    Yes. Installing `.[fast]` provides the CPU `FINUFFT` backend, which runs all unit tests, small tiles, and the `128 × 128` quickstart demonstrations (4–6 GB RAM on 8 cores, `46–91 s` core time). For full `512 × 512` production tiles in double precision, an NVIDIA GPU with CUDA 12 (`cupy-cuda12x` + `cufinufft`) is strongly recommended (`55–105 s` core time on one A100).
