# UNDULA documentation

This repository contains the [UNDULA v0.8.0 documentation](https://thomasvrussell.github.io/undula-doc/). The [software](https://github.com/thomasvrussell/undula/tree/v0.8.0) and [example data](https://github.com/thomasvrussell/undula-data/releases/tag/v1.0.0) live in separate repositories.

## Site map

| Tab | Source |
| --- | --- |
| Home | [Landing page](docs/index.md) and [hero template](overrides/home.html) |
| Overview | [Method, paper figures and benchmarks](docs/overview.md) |
| How It Works | [Chapter guide](docs/how-it-works.md), [theater template](overrides/how_it_works.html) and [self-contained interactive walkthrough](docs/interactive/figure1_animated.html) |
| Installation | [Environments, extras and checks](docs/installation.md) |
| Tutorials | [Quickstart and four paper notebooks](docs/tutorials.md) |
| API Reference | [Level-2 workflow, modular Python API, and diagnostics](docs/api.md) |
| Support | [Q & A](docs/QA.md) and [Troubleshooting](docs/issue.md) |
| Citing | [Paper and software citation](docs/citing.md) |
| Project | [What's New](docs/new.md), [Roadmap](docs/todo.md), [Acknowledgements](docs/acknowledgements.md) and [Contact](docs/contact.md) |

Navigation and extensions are configured in [`mkdocs.yml`](mkdocs.yml). The [shared stylesheet](docs/stylesheets/extra.css) defines the light and dark palettes, landing page, reading pages and theater.

## Preview and verify

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
mkdocs serve
```

Open the [local preview](http://127.0.0.1:8000/). Check both color schemes and the How It Works controls on desktop and mobile.

```bash
mkdocs build --strict
MKDOCS_OFFLINE=true mkdocs build --strict --site-dir .cache/offline
```

The second command activates Material's `offline` plugin to build a file-based preview with inlined search support. Open `.cache/offline/index.html` and test both the embedded and standalone figure. The figure contains its own assets. The surrounding site loads web fonts and MathJax from the network. When packaging offline files, include the entire file-based build and any locally bundled dependencies.

## Publishing

The [deployment workflow](.github/workflows/ci.yml) verifies the site on pushes to `main` or `master` and publishes the result to the `gh-pages` branch. GitHub Pages serves the site at [`/undula-doc/`](https://thomasvrussell.github.io/undula-doc/).
