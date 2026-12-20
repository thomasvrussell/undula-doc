---
template: how_it_works.html
title: How It Works
description: Follow a simulated Roman WFI F106 pixel from its native detector response to the shared-plane Fourier model in UNDULA.
hide:
  - navigation
  - toc
---

<div class="undula-guide" markdown="1">

## How one native pixel measures the sky

Select any of the five simulated Roman WFI F106 pixels near `(590, 100)` to trace its linear response from the detector grid to the shared-plane Fourier representation.

<div class="undula-parts" markdown="1">

<section markdown="1">

<span class="undula-kicker">Part I · Steps 1–5</span>

### Native detector sampling

Each native pixel records the integral of the projected static sky weighted by its effective response kernel (combining the optical PSF, pixel integration, and charge diffusion), plus pixel noise.

<button type="button" data-step="1" hidden>Go to step 1 &uarr;</button>

</section>

<section markdown="1">

<span class="undula-kicker">Part II · Steps 6–9</span>

### Exact transport to the shared plane

Composing the exposure WCS with a gnomonic projection maps both the sky and the pixel response onto a common tangent plane by an exact change of coordinates, preserving the integrated signal without resampling.

<button type="button" data-step="6" hidden>Go to step 6 &uarr;</button>

</section>

<section markdown="1">

<span class="undula-kicker">Part III · Steps 10–16</span>

### Finite Fourier representation

Because telescope optics impose a spatial-frequency cutoff, restricting the band-limited scene to a padded periodic tile replaces the continuous pixel response with a finite response vector over the 10,845 retained Fourier modes.

<button type="button" data-step="10" hidden>Go to step 10 &uarr;</button>

</section>

</div>

<div class="undula-upcoming" markdown="span">
**Upcoming Chapters**
<span>Subsequent interactive chapters will cover the science exposure and template triplet, the reference-only and joint constructions, local-stationary whitening, and matrix-free computation.</span>
[Run the quickstart →](tutorials.md#cpu-quickstart)
</div>

</div>
