---
hide:
  - navigation
---

# Overview

## What UNDULA does

In undersampled space-based observations such as **Roman WFI** and **JWST/NIRCam**, subpixel-phase effects and aliasing break the assumptions of image resampling and convolutional PSF matching, leaving host residuals and systematic photometric biases. **UNDULA** (*Undersampled Native-pixel Differencing Using a Linear Algorithm*; from Latin *undula*, "little wave") represents the static sky in a finite Fourier basis on a shared tangent plane, modeling each exposure directly on its native detector pixels through its own WCS, field distortion, pixel mask, and spatially varying effective PSF without resampling ([Hu et al. 2026](citing.md)).

Rendering the fitted scene onto native science pixels produces locally whitened difference images together with transient flux measurements via covariance-aware linear photometry. In wide-field surveys, fast GPU-accelerated differencing on registered images such as [SFFT](https://thomasvrussell.github.io/sfft-doc/) can handle initial candidate discovery across the field, while UNDULA provides bias-controlled subtraction and precision photometry on local tiles around selected targets.

<div class="undula-launch" markdown="1">

<span class="undula-kicker">How It Works · Chapter 1</span>
**Follow one native Roman pixel through the forward model**

[Explore the 14 steps →](how-it-works.md)

</div>

## <span id="simulated-roman-wfi-validation"><span id="real-jwstnircam-observations">Visual highlights</span></span> {#visual-highlights}

=== "Roman WFI · Simulated SN"

    [![Figure 3 compares host residuals from PSF-matched drizzle and the two UNDULA fits in Roman F106.](assets/images/fig_roman_comparison.png){ width=1773 height=1473 }](assets/images/fig_roman_comparison.png)
    <span><span class="undula-kicker">Figure 3 · Roman F106</span>
    Tested on a challenging Type Ia supernova near a compact host core in severely undersampled Roman WFI F106 simulations, both the reference-only construction with multiple references and the joint construction with one reference keep systematic flux bias **within 0.1%** with little signal-to-noise loss, whereas PSF-matched drizzle baselines show several-percent biases.
    [Run the Roman examples →](tutorials.md#roman-wfi-f106)</span>
    { .undula-fig }

=== "JWST/NIRCam · Real JADES"

    [![Figure 5 shows AT 2022aewf, SN 2023adto and residual maps for five compact JADES field sources.](assets/images/fig_jwst_application.png){ width=1512 height=1844 }](assets/images/fig_jwst_application.png)
    <span><span class="undula-kicker">Figure 5 · JWST F090W</span>
    Applied directly to calibrated, severely undersampled JADES F090W Level-2 exposures, UNDULA cleanly subtracts the host light and measures transient fluxes for AT 2022aewf (reference-only, 13 references) and SN 2023adto (joint, 1 reference plus 12 science visits). Across five compact transient-free field sources, **no residual pixel exceeds 5σ**.
    [Run the JWST examples →](tutorials.md#jwstnircam-f090w)</span>
    { .undula-fig }

## <span id="reference-only-and-joint-constructions">Choosing a construction</span> {#choosing-a-construction}

<div class="undula-choices" markdown="1">

[**Reference-only →**](tutorials.md#cpu-quickstart)
Fits the static scene solely from transient-free reference exposures without requiring a prior transient position, supporting both detection and photometry when reference dither or roll coverage constrains the sky.
<span>[`fit_reference`](api.md#fit-and-subtract) · [`run_reference_only`](api.md#run-a-construction)</span>

[**Joint →**](tutorials.md#roman-joint)
Incorporates science exposures alongside scarce references by projecting out the point-source template and its first-order spatial derivatives around an adopted position, constraining the static sky even with a single reference visit.
<span>[`fit_joint`](api.md#fit-and-subtract) · [`run_joint`](api.md#run-a-construction)</span>

</div>

See the [Q & A](QA.md) for the exact zero-bias condition in the unregularized limit and when local whitening can be bypassed for forced photometry.

## <span id="running-on-a-laptop-or-cpu-no-gpu-required">Runtime & hardware</span> {#runtime-on-gpu}

[![Figure 6 separates one-time compilation, core processing and optional diagnostics for five A100 runs.](assets/images/fig_runtime_benchmark.png){ loading=lazy width=1776 height=1034 }](assets/images/fig_runtime_benchmark.png)
<span><span class="undula-kicker">Figure 6 · GPU & CPU performance</span>
Through a matrix-free NUFFT and conjugate-gradient formulation on **one NVIDIA A100**, 512 × 512 tiles compile pixel responses once in **18–81 s** and complete a core run through covariance-aware photometry in **50–96 s**, with the whitened difference ready in **20–41 s**.
<span>A multi-threaded [CPU backend](installation.md) is also included by default: the four [128 × 128 example tiles](tutorials.md#cpu-timings) complete the core run in **19–42 s** (**39–75 s** end-to-end with setup) on 8 CPU threads using about 2–4 GB of RAM.</span></span>
{ .undula-fig }

<script>
  (() => {
    const tabs = document.querySelectorAll("#visual-highlights + .tabbed-set > input");
    function showLinkedFigure() {
      if (location.hash === "#simulated-roman-wfi-validation") tabs[0]?.click();
      if (location.hash === "#real-jwstnircam-observations") tabs[1]?.click();
    }
    window.addEventListener("DOMContentLoaded", showLinkedFigure);
    window.addEventListener("hashchange", showLinkedFigure);
  })();
</script>
