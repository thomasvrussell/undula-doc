---
template: how_it_works.html
title: How It Works
description: How UNDULA interprets a native detector pixel on the detector plane, on the shared plane, and in a finite Fourier representation.
quick_summary:
  - How to interpret a native pixel. The integral of the scene times the pixel response gives the expected signal. Adding noise gives the recorded value.
  - The same pixel on the shared plane. The mapping conserves flux in corresponding area elements and preserves the response at corresponding points.
  - A finite Fourier representation. An unconjugated dot product predicts one pixel. Stacking the rows gives the matrix equation for one exposure.
hide:
  - navigation
  - toc
---

<div class="undula-guide" markdown="1">

## Chapter 1 &middot; How to interpret a native pixel

<div class="undula-parts" markdown="1">

<section markdown="1">

<span class="undula-kicker">Part I · Steps 1–5</span>

### On the native detector plane

A recorded pixel value is interpreted as the spatial integral of the projected sky weighted by that pixel's effective response kernel, plus noise. Both profiles remain defined in that single exposure's native detector coordinates.

<button type="button" data-step="1" hidden>Go to step 1 &uarr;</button>

</section>

<section markdown="1">

<span class="undula-kicker">Part II · Steps 6–9</span>

### On the shared plane

An exact change of coordinates maps both the sky and the pixel's response kernel onto a pixel-free shared tangent plane without resampling. This reinterprets the native pixel in the same integral form, with one exposure-independent static scene weighted by the transported response kernel.

<button type="button" data-step="6" hidden>Go to step 6 &uarr;</button>

</section>

<section markdown="1">

<span class="undula-kicker">Part III · Steps 10–18</span>

### In a finite Fourier representation

On the shared plane, sky modes beyond the optical cutoff are redundant, and the transported response kernel is spatially localized. Low-pass filtering and periodic extension therefore cause no loss of information, so the native pixel can be written as a finite linear sum over retained Fourier modes, plus noise.

<button type="button" data-step="10" hidden>Go to step 10 &uarr;</button>

</section>

</div>

<div class="undula-upcoming" markdown="span">
**Series in Progress**
<span>Additional interactive chapters walking through the rest of the UNDULA framework are currently in preparation.</span>
[Run the quickstart →](tutorials.md#cpu-quickstart)
</div>

</div>
