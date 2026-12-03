# Overview

## About UNDULA

**UNDULA** (*Undersampled Native-pixel Differencing Using a Linear Algorithm*) is a scene-blind linear framework for **bias-controlled difference imaging** and **covariance-aware transient photometry** directly on native detector pixels, developed in [Hu et al. (2026)](citing.md).

Conventional difference-image analysis registers exposures onto a common pixel grid through image resampling and matches point-spread functions (PSFs) by discrete convolution. For undersampled space-based imagers such as the **Nancy Grace Roman Space Telescope (WFI)** and **JWST/NIRCam** at short wavelengths, aliasing and subpixel-phase variation break convolutional PSF matching, while resampling under roll rotations and field distortion causes the effective PSF to vary from pixel to pixel. The resulting host-galaxy residuals introduce photometric biases well above the $0.1\%$ level targeted by precision Type Ia supernova cosmology.

UNDULA avoids image resampling altogether. It represents the latent static sky in a finite Fourier basis on a shared tangent plane, transports each native pixel's effective response kernel through its exact WCS and spatially varying effective PSF (ePSF), linearly fits the static scene across exposures, and renders that scene back onto the native pixels of the science exposure for subtraction. Because the differencing operator depends only on pixel responses and noise models, the subtraction stays decoupled from the unknown sky and is therefore <span class="undula-accent">scene-blind</span>.

<figure class="undula-fig" markdown="span">
  [![Shared-plane forward model for one native pixel](assets/images/fig_forward_model.png)](assets/images/fig_forward_model.png)
  <figcaption>
    <strong>Figure 1 (Hu et al. 2026):</strong> Shared-plane forward model for one native reference pixel in a simulated Roman WFI F106 exposure. Each native pixel's response kernel is transported onto the shared tangent plane through the exact detector-to-sky mapping \(\Gamma_a\) and projected onto retained Fourier modes, without resampling any input pixels. <em>Click image to view full resolution.</em>
  </figcaption>
</figure>

## Reference-Only vs. Joint Construction

UNDULA implements two parallel linear constructions depending on whether exposures containing the transient participate in the static-scene fit:

| Feature | Reference-Only Construction | Joint Construction |
| --- | --- | --- |
| **Exposures in static-scene fit** | Transient-free reference exposures only | Reference exposure(s) + science exposures |
| **Prior transient position** | Not required (supports blind detection and localization) | Required (adopted sky position \(x_0\)) |
| **Transient protection** | Static scene never sees the transient | Projects out the point-source template and its two spatial derivatives (template triplet) on each science visit |
| **Best suited for** | Multi-reference fields, candidate discovery, clean host subtraction near compact cores | Single-reference or scarce-reference regimes, and maximum photometric precision at a known position |
| **Main entry points** | `undula.fit_reference` / `undula.workflow.run_reference_only` | `undula.fit_joint` / `undula.workflow.run_joint` |

In the unregularized exact limit, static-scene bias vanishes whenever every sky mode unseen by the fitted exposures also produces zero response on the science exposure ($\operatorname{Null}(A) \subseteq \operatorname{Null}(B)$). In practice, UNDULA uses ridge regularization with iterated-Tikhonov refinement to suppress noise amplification from weakly constrained modes while keeping well-observed modes close to the zero-bias limit.

## Validation on Simulated Roman WFI Observations

In Hu et al. (2026), UNDULA is benchmarked on severely undersampled Roman WFI F106 simulations featuring a Type Ia supernova placed near the core of a compact host galaxy:

- **Multiple references (8 pilot epochs):** The reference-only construction achieves **$-0.08\%$** flux bias while retaining **$95\%$** of the ideal science-only S/N limit, compared with **$+3.68\%$** bias for a PSF-matched drizzle baseline (`HOTPANTS`).
- **Single reference (1 reference + 6 science visits):** The joint construction achieves **$+0.04\%$** flux bias and retains **$76\%$** of the science-only S/N limit, compared with **$+5.03\%$** bias for the drizzle baseline.

<figure class="undula-fig" markdown="span">
  [![Roman WFI F106 difference imaging comparison](assets/images/fig_roman_comparison.png)](assets/images/fig_roman_comparison.png)
  <figcaption>
    <strong>Figure 3 (Hu et al. 2026):</strong> Difference-imaging comparison on simulated Roman WFI F106 observations at science epoch 13 for (a) eight pilot references and (b) a single reference. UNDULA delivers locally whitened background noise (adjacent-pixel correlation within \(\pm 0.004\)) and sub-0.1% photometric bias. <em>Click image to view full resolution.</em>
  </figcaption>
</figure>

## Application to Real JWST/NIRCam Observations

Applied directly to calibrated native JADES JWST/NIRCam F090W exposures (without drizzling or resampling), UNDULA cleanly subtracts host galaxies and compact field sources:

- **AT 2022aewf (reference-only, 13 references):** Measured at **$28.09 \pm 0.11$ AB mag** (S/N $10.0$), retaining **$95\%$** of the science-only S/N limit.
- **SN 2023adto (joint, 1 reference + 12 science exposures):** Measured at **$28.45 \pm 0.18$ AB mag** (S/N $5.9$), retaining **$84\%$** of the science-only S/N limit with no evidence of joint-fit overfitting.
- **Transient-free compact sources:** Across five compact field galaxies and point-source candidates ($r_{50} = 0.09''\text{–}0.15''$), no pixel exceeds $5\sigma$ in the Monte Carlo S/N maps.

<figure class="undula-fig" markdown="span">
  [![JWST NIRCam F090W application on JADES data](assets/images/fig_jwst_application.png)](assets/images/fig_jwst_application.png)
  <figcaption>
    <strong>Figure 5 (Hu et al. 2026):</strong> Application of UNDULA to native JADES JWST/NIRCam F090W exposures: (a) AT 2022aewf (reference-only) and SN 2023adto (joint); (b) five transient-free compact field sources showing clean host cancellation and noise-consistent S/N maps. <em>Click image to view full resolution.</em>
  </figcaption>
</figure>

## Computational Performance and Practical Role

UNDULA casts all scene-fitting, local whitening, covariance-aware photometry, and Monte Carlo diagnostic operators into matrix-free form using truncated-SVD compression of spatially varying pixel responses, nonuniform fast Fourier transforms (`FINUFFT` / `cuFINUFFT`), and preconditioned conjugate-gradient solves in double precision.

<figure class="undula-fig" markdown="span">
  [![UNDULA runtime benchmark on an NVIDIA A100 GPU](assets/images/fig_runtime_benchmark.png)](assets/images/fig_runtime_benchmark.png)
  <figcaption>
    <strong>Figure 6 (Hu et al. 2026):</strong> Double-precision runtime on a single 40 GB NVIDIA A100 GPU for \(512 \times 512\) tiles: (a) one-time response compilation (cached across runs), (b) core per-run execution (55–105 s total, with the delivered difference image ready in 22–47 s), and (c) optional Monte Carlo diagnostics. <em>Click image to view full resolution.</em>
  </figcaption>
</figure>

!!! tip "Combining SFFT and UNDULA in wide-field surveys"

    Compared with GPU-accelerated resampling-based codes such as [SFFT](https://thomasvrussell.github.io/sfft-doc/), UNDULA solves a richer native-pixel inverse problem and carries higher per-tile cost. In wide-field time-domain surveys, a practical workflow is to run a fast conventional code for initial survey-wide candidate discovery, then apply **UNDULA** locally around high-priority or host-contaminated transients for low-artifact subtraction, accurate localization, and bias-controlled covariance-aware photometry.
