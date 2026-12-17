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

Choose one of five Roman WFI F106 pixels near (590, 100). Follow its response across the three parts, then switch pixels to see which features of the sky contribute to each measurement.

<div class="undula-parts" markdown="1">

<section markdown="1">

<span class="undula-kicker">Part I · Steps 1–5</span>

### The native detector pixel

Multiply the projected sky by the pixel response. The volume under this product gives the expected pixel value. Noise accounts for the difference between that expectation and the measured value.

<button type="button" data-step="1" hidden>Go to step 1 &uarr;</button>

</section>

<section markdown="1">

<span class="undula-kicker">Part II · Steps 6–9</span>

### The shared tangent plane

Watch the sky and the response move to a common plane. The shapes change, but the integrated signal stays the same. This change of coordinates is exact and leaves the detector samples in place.

<button type="button" data-step="6" hidden>Go to step 6 &uarr;</button>

</section>

<section markdown="1">

<span class="undula-kicker">Part III · Steps 10–14</span>

### The finite Fourier sum

Apply the optical band limit and extend the tile periodically. Select a mode in the frequency disk to see how its sky coefficient and pixel response contribute to the sum over 10,845 retained modes.

<button type="button" data-step="10" hidden>Go to step 10 &uarr;</button>

</section>

</div>

<div class="undula-upcoming" markdown="span">
**More Chapters**
<span>Upcoming interactive chapters will cover the science exposure, reference-only and joint constructions, local whitening, and matrix-free solves.</span>
[Read the overview →](overview.md#what-undula-does)
</div>

</div>
