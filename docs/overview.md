# Overview

## What UNDULA Does

**UNDULA** (*Undersampled Native-pixel Differencing Using a Linear Algorithm*) implements the scene-blind linear framework of [Hu et al. (2026)](citing.md) for **bias-controlled difference imaging** and **covariance-aware transient photometry** directly on native detector pixels.

Conventional difference-image analysis registers exposures onto a common grid by resampling and matches their point-spread functions (PSFs) by convolution. For undersampled space-based cameras such as **Roman WFI** and short-wavelength **JWST/NIRCam**, subpixel-phase effects and aliasing go beyond this paradigm. Even on aligned grids, aliasing makes the discrete matching kernel depend on each compact source's subpixel centroid and profile, while resampling across roll rotations and field distortion causes the effective PSF to vary rapidly from pixel to pixel. Together, these effects leave systematic residuals around compact host structure and bias supernova fluxes well beyond the $0.1\%$ level required by cosmology.

Our framework avoids image resampling altogether. It represents the static sky in a finite Fourier basis on a shared tangent plane, models each native pixel directly through its exact WCS and spatially varying effective PSF (ePSF), fits the static scene across exposures, and renders that scene back onto the science exposure for subtraction. Because the differencing operator uses only pixel responses and noise models, subtraction stays decoupled from the unknown sky and remains <span class="undula-accent">scene-blind</span>.

<figure class="undula-fig" markdown="span">
  [![Shared-plane forward model for one native pixel](assets/images/fig_forward_model.png)](assets/images/fig_forward_model.png)
  <figcaption>
    <strong>Figure 1 of Hu et al. (2026):</strong> Shared-plane forward model for one native reference pixel in a simulated Roman WFI F106 exposure. The pixel's effective response kernel is transported onto the shared tangent plane through the exact detector-to-plane map \(\Gamma_a\) and evaluated on the retained Fourier modes without resampling any input pixels. <em>Click any figure to open at full size.</em>
  </figcaption>
</figure>

## Reference-Only and Joint Constructions

Depending on whether exposures containing transient light enter the static-scene fit, UNDULA provides two parallel constructions:

| Feature | Reference-Only Construction | Joint Construction |
| --- | --- | --- |
| **Exposures in scene fit** | Transient-free reference exposures only | Reference exposure(s) plus science exposures |
| **Prior transient position** | Not required (supports detection and localization) | Required (adopted sky coordinate \(x_0\)) |
| **Transient protection** | Static scene is fitted without science visits | Projects out the point-source template and its two spatial derivatives (template triplet) on each science visit |
| **Typical use cases** | Multi-reference fields, candidate localization, clean subtraction near galaxy cores | Single-reference or scarce-reference fields, and precision photometry at a known coordinate |
| **Main entry points** | `undula.fit_reference` / `undula.workflow.run_reference_only` | `undula.fit_joint` / `undula.workflow.run_joint` |

In the unregularized limit, static-scene bias vanishes whenever every sky mode unseen by the fitted exposures also produces zero response on the science exposure ($\operatorname{Null}(A) \subseteq \operatorname{Null}(B)$). In practice, UNDULA uses ridge regularization with iterative refinement to keep noise from weakly constrained modes under control while holding well-observed modes close to this zero-bias limit.

## Simulated Roman WFI Validation

We validate UNDULA on controlled simulations of severely undersampled Roman WFI F106 observations featuring a Type Ia supernova near the core of a compact host galaxy:

- **Multiple references (8 pilot visits):** The reference-only construction keeps the flux bias at **$-0.08\%$** with minimal S/N loss (retaining **$95\%$** of the ideal science-only S/N limit), whereas a PSF-matched drizzle baseline (`HOTPANTS`) shows a **$+3.68\%$** bias.
- **Single reference (1 reference + 6 science visits):** Under severe reference scarcity, the joint construction keeps the flux bias at **$+0.04\%$** and retains **$76\%$** of the science-only S/N limit, compared with **$+5.03\%$** bias for the drizzle baseline.

<figure class="undula-fig" markdown="span">
  [![Roman WFI F106 difference imaging comparison](assets/images/fig_roman_comparison.png)](assets/images/fig_roman_comparison.png)
  <figcaption>
    <strong>Figure 3 of Hu et al. (2026):</strong> Difference-imaging comparison on simulated Roman WFI F106 data at science epoch 13 for (a) eight pilot references and (b) a single reference. UNDULA delivers locally whitened background noise (adjacent-pixel correlation within \(\pm 0.004\)) and keeps photometric biases within 0.1%.
  </figcaption>
</figure>

## Real JWST/NIRCam Observations

Applied directly to calibrated native JADES JWST/NIRCam F090W exposures without drizzling, both constructions cleanly subtract compact host structure on real space-based data:

- **AT 2022aewf (reference-only, 13 references):** Measured at **$28.09 \pm 0.11$ AB mag** (S/N $10.0$), retaining **$95\%$** of the science-only S/N limit.
- **SN 2023adto (joint, 1 reference + 12 science exposures):** Measured at **$28.45 \pm 0.18$ AB mag** (S/N $5.9$), retaining **$84\%$** of the science-only S/N limit with no sign of joint-fit overfitting.
- **Compact field sources:** Across five transient-free JADES galaxies and point-source candidates ($r_{50} = 0.09''\text{–}0.15''$), residuals stay consistent with background noise and no pixel exceeds $5\sigma$.

<figure class="undula-fig" markdown="span">
  [![JWST NIRCam F090W application on JADES data](assets/images/fig_jwst_application.png)](assets/images/fig_jwst_application.png)
  <figcaption>
    <strong>Figure 5 of Hu et al. (2026):</strong> UNDULA on native JADES JWST/NIRCam F090W exposures for (a) AT 2022aewf (reference-only) and SN 2023adto (joint), and (b) five transient-free compact field sources ordered by decreasing half-light radius.
  </figcaption>
</figure>

## Runtime on GPU

The framework admits a matrix-free formulation implemented in UNDULA, combining SVD-compressed pixel responses with nonuniform fast Fourier transforms (`FINUFFT` and `cuFINUFFT`) and conjugate-gradient solves in double precision. On a single 40 GB NVIDIA A100 GPU, once an exposure set's responses are compiled (`54–160 s`, reusable across runs), a wide `512 × 512` core run completes in **`55–105 s`**, with the delivered whitened difference image ready in **`22–47 s`**.

<figure class="undula-fig" markdown="span">
  [![UNDULA runtime benchmark on an NVIDIA A100 GPU](assets/images/fig_runtime_benchmark.png)](assets/images/fig_runtime_benchmark.png)
  <figcaption>
    <strong>Figure 6 of Hu et al. (2026):</strong> Double-precision runtime on one NVIDIA A100 GPU for \(512 \times 512\) tiles, separated into (a) one-time response compilation, (b) cached per-run execution, and (c) optional Monte Carlo diagnostics.
  </figcaption>
</figure>

## Running on a Laptop or CPU (No GPU Required)

You do **not** need a GPU to use UNDULA. Installing `pip install -e '.[fast]'` enables the full double-precision CPU backend powered by `FINUFFT`, which runs the exact same scene fit, local whitening, and covariance-aware photometry and produces identical results.

On a laptop or multi-core desktop CPU, the only practical rule is to keep the tile centered locally around your target rather than running a wide `512 × 512` field. Tiles of **`128 × 128`** or **`256 × 256`** (`256` is the default `L` in `WorkflowConfig`) span `14"–28"` across on Roman WFI and `4"–8"` on short-wavelength JWST/NIRCam, easily covering a transient and its host galaxy while agreeing with `512 × 512` photometry within `0.01 σ` (since `v0.7.4`, in-library threaded response builds reduce 8-core `128 × 128` setup to `58–111 s` and `3.2–4.1 GB` peak RAM; `v0.7.0` baseline timings are listed below):

| Tile Size & Example (8 CPU Cores) | Whitened Difference Ready | Full Core Run (with Photometry) | One-Time PSF Response Setup |
| --- | --- | --- | --- |
| **`128 × 128`** Roman ref-only (8 refs) | **`17 s`** | `46 s` (~6.0 GB RAM) | `178 s` |
| **`128 × 128`** Roman joint (1 ref + 6 sci) | **`25 s`** | `68 s` (~5.6 GB RAM) | `181 s` |
| **`128 × 128`** JWST ref-only (13 refs) | **`14 s`** | `49 s` (~4.2 GB RAM) | `67 s` |
| **`128 × 128`** JWST joint (1 ref + 12 sci) | **`28 s`** | `91 s` (~4.7 GB RAM) | `135 s` |
| **`256 × 256`** JWST ref-only (13 refs) | **`73 s`** | `194 s` (~3.2 min) | `93 s` |

If you only need calibrated forced photometry at a known coordinate and do not need a whitened image for visual inspection or detection, setting `science_side_transformation="identity"` (`V = I`) skips the whitening stage altogether (saving `55 s` on the `256 × 256` CPU run above).

!!! tip "Pairing SFFT and UNDULA in wide-field surveys"

    Compared with GPU-accelerated resampling-based differencing codes such as [SFFT](https://thomasvrussell.github.io/sfft-doc/), the current UNDULA implementation carries a higher per-tile cost that limits its speed for blind survey-wide transient searches. In wide-field surveys, a natural two-stage workflow is to run a fast conventional code across the full field for initial candidate discovery, then apply **UNDULA** locally around priority or strongly host-contaminated targets (on either GPU or CPU cutouts) for clean subtraction, accurate localization, and covariance-aware photometry.
