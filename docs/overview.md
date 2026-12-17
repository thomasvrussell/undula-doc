# Overview

**UNDULA v0.7.8** measures transient flux on native detector pixels. It predicts how the static sky would look in the science exposure, subtracts that prediction, and propagates the noise into the flux uncertainty.

<div class="undula-paths" markdown="1">

[**Run the quickstart →** <span>Install UNDULA and measure a simulated Roman supernova.</span>](tutorials.md#cpu-quickstart)

[**Choose a workflow →** <span>Run directly on calibrated Level-2 exposures or call the modular Python API in memory.</span>](api.md)

</div>

## What UNDULA does

A compact galaxy observed with an undersampled camera can look different after a shift of just a fraction of a pixel. A single convolution kernel on registered images may then leave a residual at the galaxy core, precisely where a faint supernova needs to be measured.

**Undersampled Native-pixel Differencing Using a Linear Algorithm** ([Hu et al. 2026](citing.md); from Latin *undula*, "little wave") describes the static sky with Fourier modes on a shared tangent plane. Each exposure samples that same sky through its own world coordinate system (WCS), pixel mask, and spatially varying effective point-spread function (ePSF). The tangent plane provides coordinates. The detector data stay on their native grids.

<div class="undula-launch" markdown="1">

<span class="undula-kicker">How It Works · Chapter 1</span>
**The native-pixel forward model**

[Explore all 14 steps →](how-it-works.md)

</div>

<figure class="undula-fig" markdown="span">
  [![Figure 1 connects the native pixel integral, shared-plane response and Fourier sum.](assets/images/fig_forward_model.png)](assets/images/fig_forward_model.png)
<figcaption><strong>Figure 1 · The forward model.</strong> Read down each column to see the sky multiplied by one pixel's response. Transport to the shared plane preserves the integral. Band limiting and periodic extension then give a finite Fourier model. Select any figure to enlarge it.</figcaption>
</figure>

The expected value of reference pixel $i$ is the integral of the sky against that pixel's response. The first two lines describe the same measurement in different coordinates. The last line uses the finite Fourier model.

$$
\begin{aligned}
\mathbb{E}[R_i]
  &= \int_{\mathcal D_a} \kappa_i f_a \,\mathrm d^2\boldsymbol{u} \\
  &= \int_\Omega K_i f \,\mathrm d^2\boldsymbol{x} \\
  &\simeq \sum_{\alpha=1}^{M} A_{i\alpha} f^\alpha .
\end{aligned}
\tag{1}
$$

Each term pairs a sky coefficient $f^\alpha$ with the response $A_{i\alpha}$ of this particular pixel to that mode. In Steps 12–13 of [How It Works](how-it-works.md), select a mode to see its contribution.

## Reference-only and joint constructions

Choose the fit according to the available references and what you know about the transient position.

| Decision | Reference-only construction | Joint construction |
| --- | --- | --- |
| Which exposures constrain the scene? | Transient-free references | References and science visits |
| Is a position needed for the fit? | No. Search or localize after subtraction. | Yes. Adopt a coordinate before fitting. |
| How is the transient protected? | Science data stay out of the fit. | Project out the point-source template and its two spatial derivatives on each science visit. |
| When is it useful? | Good dither or roll coverage, or an unknown position | Scarce references and a known position |
| Modular Python API | `fit_reference` | `fit_joint` |
| Level-2 workflow | `run_reference_only` | `run_joint` |

The differencing operator depends on the responses and noise model, so it can be specified independently of the unknown scene. Let $A$ map sky coefficients to the fitted data and $B$ map them to the science pixels. In the exact unregularized limit, subtraction is unbiased for every admissible static sky if

$$
\operatorname{Null}(A) \subseteq \operatorname{Null}(B).
\tag{2}
$$

In other words, a sky pattern invisible to the fit must also be invisible in the science exposure. In practice, ridge regularization and iterative refinement limit the noise contribution from weakly constrained modes. This estimator is **bias-controlled**. See the [method Q & A](QA.md) for the role of whitening and position errors.

## Simulated Roman WFI validation

Figure 3 tests a Type Ia supernova near a compact host core in F106 at science epoch 13. The deterministic estimator uses the **noise-free twin** to isolate systematic flux bias. Both selected constructions keep that bias within 0.1% in these tests.

<div class="undula-metrics">
  <div><strong>−0.08%</strong>Reference-only flux bias<br>8 references · S/N 34.3</div>
  <div><strong>+0.04%</strong>Joint flux bias<br>1 reference + 6 science visits · S/N 27.7</div>
</div>

The two estimates are **23.42 ± 0.03** and **23.42 ± 0.04 AB mag**, respectively. With just one reference, the reference-only fit gives a +1.86% bias. Including the six science visits in the joint fit brings it down to +0.04%. The [notebook measurements](tutorials.md#expected-measurements-and-core-runtimes) also show what happens in a single noisy realization.

<figure class="undula-fig" markdown="span">
  [![Figure 3 compares drizzle, reference-only and joint differences at the Roman supernova position.](assets/images/fig_roman_comparison.png)](assets/images/fig_roman_comparison.png)
<figcaption><strong>Figure 3 · Roman WFI F106.</strong> The PSF-matched drizzle baseline gives flux biases of +3.68% with eight references and +5.03% with one. Compare the residual host structure in the noise-free column with the noisy difference images at left.</figcaption>
</figure>

## Real JWST/NIRCam observations

The JADES F090W examples start from native Level-2 exposures. The reference-only fit uses 13 references for AT 2022aewf. The joint fit uses one reference and 12 science exposures for SN 2023adto.

| Transient | Construction | AB mag (512 × 512) | S/N |
| --- | --- | ---: | ---: |
| AT 2022aewf | Reference-only | 28.088 ± 0.109 | 10.0 |
| SN 2023adto | Joint | 28.451 ± 0.185 | 5.9 |

For SN 2023adto, the change in variance medians from using spatial cutouts shifts the flux by less than 0.003 σ and the uncertainty by less than 0.2% relative to full-detector inputs.

<figure class="undula-fig" markdown="span">
  [![Figure 5 shows two JADES transients and residuals for five compact field sources.](assets/images/fig_jwst_application.png)](assets/images/fig_jwst_application.png)
<figcaption><strong>Figure 5 · JWST/NIRCam F090W.</strong> The top rows show the two transients before and after subtraction of the fitted point source. Below, five transient-free compact sources are ordered by decreasing half-light radius. No pixel in their residual maps exceeds 5σ.</figcaption>
</figure>

## Runtime on GPU

Figure 6 uses **one NVIDIA A100 40 GB**, double precision and **512 × 512** tiles with UNDULA **v0.7.5–0.7.8**. The matrix-free solver combines compressed pixel responses, nonuniform fast Fourier transforms and conjugate gradient solves.

<div class="undula-metrics">
  <div><strong>18–81 s</strong>Compile responses once and cache them</div>
  <div><strong>50–96 s</strong>Core run through photometry</div>
  <div><strong>20–41 s</strong>Difference ready within the core run</div>
  <div><strong>24–100 s</strong>Optional Monte Carlo diagnostics</div>
</div>

The core clock starts with warm initialization. Scene fitting and whitening produce the delivered difference image. Photometry completes the core run. **Ready** is an elapsed time on that same clock. Add compilation only for uncached responses and Monte Carlo (MC) only when requested.

| Figure 6 case | Ridge | Compile | Ready | Core | MC |
| --- | ---: | ---: | ---: | ---: | ---: |
| Roman F106 · 8 references | 0.004 | 60 s | 25 s | 52 s | 48 s |
| Roman F106 · 1 reference | 0.0063 | 18 s | 20 s | 50 s | 24 s |
| Roman F106 · joint, 1 + 6 | 0.0063 | 81 s | 30 s | 70 s | 73 s |
| JWST F090W · 13 references | 0.004 | 43 s | 31 s | 61 s | 62 s |
| JWST F090W · joint, 1 + 12 | 0.0063 | 70 s | 41 s | 96 s | 100 s |

The joint counts give references followed by science visits. MC includes a 24-draw variance map in each case and a 16-draw leverage estimate for joint fits. Times are rounded independently.

??? info "Inspect the A100 stages in seconds"

    The first three columns of timings end at the black tick in Figure 6. Photometry completes the core run. Only the joint fits include a leverage estimate.

    | Case | Init | Fit | Whitening | Photometry | Leverage | MC map |
    | --- | ---: | ---: | ---: | ---: | ---: | ---: |
    | Roman · 8 references | 5.9 | 5.3 | 13.7 | 27.5 | N/A | 48 |
    | Roman · 1 reference | 2.1 | 5.2 | 12.8 | 29.6 | N/A | 24 |
    | Roman · joint | 4.4 | 9.7 | 15.9 | 40.0 | 28 | 44 |
    | JWST · 13 references | 7.0 | 5.2 | 19.0 | 30.0 | N/A | 62 |
    | JWST · joint | 12.9 | 5.0 | 23.0 | 55.5 | 38 | 62 |

<figure class="undula-fig" markdown="span">
  [![Figure 6 compares response compilation, core stages and optional diagnostics on one A100.](assets/images/fig_runtime_benchmark.png)](assets/images/fig_runtime_benchmark.png)
<figcaption><strong>Figure 6 · A100 timings at 512 × 512.</strong> The black tick in panel (b) marks the delivered difference image. The dark blue segment adds covariance-aware photometry. Panels (a) and (c) show the separate compilation and diagnostic costs.</figcaption>
</figure>

## Running on a laptop or CPU {#running-on-a-laptop-or-cpu-no-gpu-required}

The four **v0.7.7–0.7.8** examples default to **128 × 128** tiles with all exposures, eight CPU threads and about **2–4 GB RAM**. Saved notebook results span **19–42 s** for the core and **39–75 s** including loading, ePSF preparation and response builds. Optional diagnostics are separate. See the [per-notebook timings](tutorials.md#cpu-timings).

Two separate checks on **eight AMD EPYC 7763 cores** provide context for setup and tile size.

| Measurement | Scope | Result |
| --- | --- | --- |
| v0.7.4 · 128 × 128 | PSF response builds only | 58–111 s and 3.2–4.1 GB peak RAM |
| JWST · 256 × 256 | Reference-only, 13 references | 73 s to the whitened difference and 194 s through photometry |

For the larger JWST tile, the measured magnitude was 28.089 ± 0.109 AB mag. The [Level-2 workflow](api.md#level-2-fits-workflow) defaults to `L=256`. For forced photometry alone, the [identity transform](api.md#local-whitening) skips whitening.

!!! tip "Working across a wide field"

    A fast registered-image method such as [SFFT](https://thomasvrussell.github.io/sfft-doc/) can identify candidates across the survey. Run UNDULA on local tiles to inspect host residuals, refine positions and measure fluxes with their propagated uncertainties.
