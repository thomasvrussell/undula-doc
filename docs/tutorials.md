---
hide:
  - navigation
---

# Tutorials

## Quickstart {#cpu-quickstart}

In an active Python 3.10+ environment, clone the v0.8.0 release, install the default CPU package, and run the Roman WFI F106 reference-only example (for virtual environments, CUDA 12 GPU extras, and cluster settings, see [Installation](installation.md)):

```bash
git clone --branch v0.8.0 https://github.com/thomasvrussell/undula.git
cd undula
python -m pip install -e .

export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 UNDULA_CPU_THREADS=8
mkdir -p examples/data
release=https://github.com/thomasvrussell/undula-data/releases/download/v1.0.0
curl -fL "$release/undula-example-roman_reference_only.tar.gz" | tar -xz -C examples/data
python examples/run_example.py roman_reference_only
```

Check for `fit converged True` and find the FITS products and `example_result.json` in `example_output/roman_reference_only_cpu_128/`. For reruns, pass `--out DIR` with a new or empty directory.

??? example "Show expected output · Roman F106 reference-only (CPU, 128 × 128)"

    **23.453 ± 0.033 AB mag** · measured-flux S/N **33.12** · retention **0.9461**

    The saved CPU run completed in **51 s** (**19 s** in the core). The terminal reports this single noisy realization, whereas evaluating the deterministic estimator on the noise-free twin gives **23.417 AB mag** (**23.42 AB mag** in [Figure 3](overview.md#simulated-roman-wfi-validation)).

    `run_example.py` writes the FITS products and `example_result.json`; the notebook renders the four-panel view below.

    [![Roman F106 reference-only fit showing the reference, science exposure, scene model and delivered difference.](assets/images/examples/roman_reference_only_field.png){ loading=lazy width=2918 height=896 }](assets/images/examples/roman_reference_only_field.png)

    [Zoomed stamps and photometry](assets/images/examples/roman_reference_only_strip.png) · [Full notebook on GitHub](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/roman_reference_only.ipynb)

## Four example notebooks

[Download the datasets](#downloading-all-four-example-datasets) before running an additional case (opening the `.ipynb` notebooks interactively also requires `pip install matplotlib jupyter`). Each notebook and command defaults to a 128 × 128 CPU tile using all exposures for that case; expand any block below to inspect the expected measurements and difference image.

### Roman WFI F106

The simulations use the [Modular Python API](api.md#core-array-interface) to measure a Type Ia supernova at epoch 13.

**Reference-only** · [`roman_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/roman_reference_only.ipynb) fits reference epochs 1–8. See the [quickstart command and expected output ↑](#cpu-quickstart).

<span id="roman-joint">**Joint**</span> · [`roman_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/roman_joint.ipynb) fits reference epoch 2 together with science epochs 12–17.

```bash
python examples/run_example.py roman_joint
```

??? example "Show expected output · Roman F106 joint (CPU, 128 × 128)"

    **23.430 ± 0.040 AB mag** · measured-flux S/N **27.30** · retention **0.7599**

    The saved run took **68 s** including **29 s** in the core. The noise-free twin gives **23.416 AB mag**.

    [![Roman F106 joint fit showing the reference, science exposure, scene model and delivered difference.](assets/images/examples/roman_joint_field.png){ loading=lazy width=2918 height=896 }](assets/images/examples/roman_joint_field.png)

    [Zoomed stamps and photometry](assets/images/examples/roman_joint_strip.png) · [Full notebook on GitHub](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/roman_joint.ipynb)

### JWST/NIRCam F090W

Both JADES cases use the [Level-2 workflow](api.md#level-2-fits-workflow) to read calibrated FITS cutouts.

**Reference-only** · [`jwst_reference_only.ipynb`](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/jwst_reference_only.ipynb) measures AT 2022aewf in one science exposure using 13 references.

```bash
python examples/run_example.py jwst_reference_only
```

??? example "Show expected output · JWST F090W reference-only (CPU, 128 × 128)"

    **28.089 ± 0.109 AB mag** · S/N **9.97** · retention **0.9498**

    The saved run took **39 s** including **19 s** in the core, excluding the optional Monte Carlo variance map.

    [![AT 2022aewf field showing the JADES reference, science exposure, scene model and delivered difference.](assets/images/examples/jwst_reference_only_field.png){ loading=lazy width=2918 height=896 }](assets/images/examples/jwst_reference_only_field.png)

    [Zoomed stamps and photometry](assets/images/examples/jwst_reference_only_strip.png) · [Full notebook on GitHub](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/jwst_reference_only.ipynb)

**Joint** · [`jwst_joint.ipynb`](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/jwst_joint.ipynb) measures SN 2023adto using one reference and 12 science exposures.

```bash
python examples/run_example.py jwst_joint
```

??? example "Show expected output · JWST F090W joint (CPU, 128 × 128)"

    **28.452 ± 0.185 AB mag** · S/N **5.87** · retention **0.8458**

    The saved run took **75 s** including **42 s** in the core, excluding leverage and the optional Monte Carlo variance map.

    [![SN 2023adto field showing the JADES reference, science exposure, scene model and delivered difference.](assets/images/examples/jwst_joint_field.png){ loading=lazy width=2918 height=896 }](assets/images/examples/jwst_joint_field.png)

    [Zoomed stamps and photometry](assets/images/examples/jwst_joint_strip.png) · [Full notebook on GitHub](https://github.com/thomasvrussell/undula/blob/v0.8.0/examples/jwst_joint.ipynb)

### Downloading all four example datasets

Unpack the [`undula-data` v1.0.0 archives](https://github.com/thomasvrussell/undula-data/releases/tag/v1.0.0) into `examples/data/`. Omit `roman_reference_only` from the loop if you already ran the quickstart.

```bash
mkdir -p examples/data
release=https://github.com/thomasvrussell/undula-data/releases/download/v1.0.0
for case in roman_reference_only roman_joint jwst_reference_only jwst_joint; do
  curl -fL "$release/undula-example-$case.tar.gz" | tar -xz -C examples/data
done
```

If authentication is required, use a signed-in browser to download the archives and unpack them into `examples/data/`.

### Larger tiles and GPU runs

Pass `--size` to adjust the tile side in pixels on either backend; for example, to run a 256 × 256 CPU tile:

```bash
python examples/run_example.py roman_reference_only --size 256
```

With [CUDA 12 and the GPU extra](installation.md#install-from-github), `--backend gpu` defaults to the paper's 512 × 512 tile. In the notebook, set `BACKEND = "gpu"` in **Settings**.

```bash
python examples/run_example.py roman_reference_only --backend gpu
```

### <span id="expected-measurements-and-core-runtimes">Measurements and CPU timings</span> {#cpu-timings}

??? info "Compare 128 × 128 CPU and 512 × 512 GPU measurements"

    Both runs use the same exposures and noise realization. The CPU and GPU columns give AB magnitudes. **S/N** is for the GPU run. **Shift** is the absolute flux difference in units of the GPU run's uncertainty, calculated before rounding.

    | Case | CPU | GPU | S/N | Shift |
    | --- | ---: | ---: | ---: | ---: |
    | Roman reference-only | 23.453 ± 0.033 | 23.454 ± 0.033 | 33.1 | 0.003 σ |
    | Roman joint | 23.430 ± 0.040 | 23.431 ± 0.040 | 27.3 | 0.010 σ |
    | JWST reference-only | 28.089 ± 0.109 | 28.088 ± 0.109 | 10.0 | 0.007 σ |
    | JWST joint | 28.452 ± 0.185 | 28.451 ± 0.185 | 5.9 | 0.008 σ |

    [Figure 3](overview.md#simulated-roman-wfi-validation) evaluates the Roman estimators on noise-free twins. It reports **23.42 ± 0.03 AB mag** for eight references and **23.42 ± 0.04 AB mag** for the joint fit.

??? info "Saved CPU stage timings"

    These saved CPU notebook runs (v0.7.7–0.8.0) used 128 × 128 tiles and `UNDULA_CPU_THREADS=8` with about 2–4 GB of RAM. Stage times are rounded independently.

    | Case | Prep | Build | Ready | Core | Total |
    | --- | ---: | ---: | ---: | ---: | ---: |
    | Roman reference-only | 5 s | 26 s | 6 s | 19 s | 51 s |
    | Roman joint | 7 s | 32 s | 8 s | 29 s | 68 s |
    | JWST reference-only | 4 s | 16 s | 4 s | 19 s | 39 s |
    | JWST joint | 5 s | 28 s | 8 s | 42 s | 75 s |

    **Ready** measures time from core initialization through whitening. **Core** includes photometry. **Total** adds **Prep** (loading and ePSF preparation) and **Build** (response compilation). The [A100 benchmark](overview.md#runtime-on-gpu) times compilation separately.

    The totals exclude optional diagnostics. In the JWST notebooks, the Monte Carlo variance maps took another 22 s for reference-only and 29 s for joint, with an additional 27 s for joint leverage.

## Two ways to call UNDULA

<div class="undula-paths" markdown="1">

[**Level-2 workflow →** <span>Run end-to-end subtraction and photometry directly from calibrated FITS exposures and ePSF grids.</span>](api.md#level-2-fits-workflow)

[**Modular Python API →** <span>Compose the scene fit, local whitening, and covariance-aware photometry directly on arrays in memory.</span>](api.md#core-array-interface)

</div>

## Practical tips

- [Save prepared ePSF grids](api.md#response-preparation) with `write_prepared_response` and reuse in-memory `transfer.expansion(...)` compilations across repeated fits sharing the same exposure and tile `geometry` object.
- For forced photometry at a known position, [skip whitening](api.md#local-whitening) with `science_side_transformation="identity"`. Keep the covariance and weights in the same frame.
- Replace masked `NaN` values in `photometric_weight.fits` with zero before calculating [retention or ensemble flux variance](api.md#detection-and-monte-carlo).
