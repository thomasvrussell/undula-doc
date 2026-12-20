---
hide:
  - navigation
  - toc
---

# Overview

## What UNDULA does

Bias-controlled difference imaging for high-precision transient photometry, as required by supernova cosmology, is challenging in undersampled space-based observations such as **Roman WFI** and **JWST/NIRCam**. In this regime, subpixel-phase effects and aliasing break the assumptions of conventional difference-image analysis using convolutional PSF matching and image resampling, introducing systematic photometric biases.

**UNDULA** (*Undersampled Native-pixel Differencing Using a Linear Algorithm*; from Latin *undula*, "little wave") implements a scene-blind linear framework for bias-controlled difference imaging directly on native detector pixels without resampling ([Hu et al. 2026](citing.md)). A latent static scene is represented in a finite Fourier basis on a shared plane, fitted across exposures, and rendered onto each native science exposure for subtraction. Operating directly on native exposures, the formulation accommodates arbitrary pointings and roll angles, nonlinear field distortion, pixel masks, spatially and temporally varying effective PSFs, and transient-position uncertainty. It produces locally whitened difference images and transient flux measurements via covariance-aware linear photometry, all computed through an efficient matrix-free formulation.

<div class="undula-launch" markdown="1">

<span class="undula-kicker">How It Works · Chapter 1</span>
**Follow one native Roman pixel through the forward model**

[Explore the 14 steps →](how-it-works.md)

</div>

## <span id="simulated-roman-wfi-validation"><span id="real-jwstnircam-observations">Visual highlights</span></span> {#visual-highlights}

=== "Roman WFI · Simulated"

    [![Figure 3 compares host residuals from PSF-matched drizzle and the two UNDULA constructions in simulated Roman WFI F106 observations.](assets/images/fig_roman_comparison.png){ width=1773 height=1473 }](assets/images/fig_roman_comparison.png)
    <span><span class="undula-kicker">Figure 3 · Simulated Roman WFI F106</span>
    Tested on a challenging supernova-host configuration in simulated, severely undersampled Roman WFI F106 observations, both the reference-only construction with multiple references and the joint construction with one reference achieve flux biases **within 0.1%** with little signal-to-noise loss, whereas PSF-matched drizzle baselines show several-percent biases. [Run the Roman examples →](tutorials.md#roman-wfi-f106)</span>
    { .undula-fig }

=== "JWST/NIRCam · Real"

    [![Figure 5 shows real JWST/NIRCam F090W difference imaging for AT 2022aewf, SN 2023adto, and five compact field sources.](assets/images/fig_jwst_application.png){ width=1512 height=1844 }](assets/images/fig_jwst_application.png)
    <span><span class="undula-kicker">Figure 5 · Real JWST/NIRCam F090W</span>
    Applied to real, severely undersampled JWST/NIRCam F090W exposures, UNDULA cleanly subtracts the host galaxies of AT 2022aewf (reference-only) and SN 2023adto (joint) on native detector pixels, while reference-only residuals across five compact transient-free field sources contain **no pixel exceeding 5σ**. [Run the JWST examples →](tutorials.md#jwstnircam-f090w)</span>
    { .undula-fig }

=== "Roman WFI · Real (Soon)"

    <div class="undula-soon-panel" markdown="1">
    <span class="undula-kicker">Upcoming validation</span>
    **Real Roman WFI observations**

    Validation and application on real Roman WFI observations are underway and will be added here once the data become publicly available.
    </div>

## <span id="reference-only-and-joint-constructions">Choosing a construction</span> {#choosing-a-construction}

<div class="undula-choices" markdown="1">

[**Reference-only →**](tutorials.md#cpu-quickstart)
Fits the static scene solely from transient-free reference exposures without requiring a prior transient position, supporting both detection and photometry when dither or roll coverage constrains the static sky.
<span>[`fit_reference`](api.md#fit-and-subtract) · [`run_reference_only`](api.md#run-a-construction)</span>

[**Joint →**](tutorials.md#roman-joint)
Incorporates science exposures alongside scarce references by projecting out the transient signal and its first-order spatial derivatives around an adopted sky position, constraining the static scene even from a single reference exposure.
<span>[`fit_joint`](api.md#fit-and-subtract) · [`run_joint`](api.md#run-a-construction)</span>

</div>

See the [Q & A](QA.md) for the exact zero-bias condition in the unregularized limit and when local whitening can be bypassed for forced photometry.

## <span id="running-on-a-laptop-or-cpu-no-gpu-required">Runtime & practical usage</span> {#runtime-on-gpu}

[![Figure 6 separates one-time compilation, core processing, and optional Monte Carlo diagnostics on a single NVIDIA A100 GPU.](assets/images/fig_runtime_benchmark.png){ loading=lazy width=1776 height=1034 }](assets/images/fig_runtime_benchmark.png)
<span><span class="undula-kicker">Figure 6 · Matrix-free GPU & CPU performance</span>
On a single **NVIDIA A100 GPU**, 512 × 512 tiles compile compressed pixel responses once in **18–81 s** and complete a cached core run through covariance-aware photometry in **50–96 s**, with the whitened difference image ready in **20–41 s**. A multi-threaded [CPU backend](installation.md) is also available out of the box, running the four [128 × 128 example tiles](tutorials.md#cpu-timings) in **19–42 s** for the core (**39–75 s** with setup) on 8 CPU threads using about 2–4 GB of RAM.
<span>In wide-field surveys requiring rapid turnaround, fast GPU-accelerated differencing on registered images such as [SFFT](https://thomasvrussell.github.io/sfft-doc/) can handle initial wide-area candidate discovery, while UNDULA is applied locally around selected or host-contaminated targets for low-artifact subtraction and high-precision photometry.</span></span>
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
