# UNDULA Documentation

Source repository for the official documentation site of **UNDULA** (*Undersampled Native-pixel Differencing Using a Linear Algorithm*), published with GitHub Pages at:

- **Documentation:** <https://thomasvrussell.github.io/undula-doc/>
- **Software Repository:** <https://github.com/thomasvrussell/undula>

## Preview locally

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
mkdocs serve
```

Then open <http://127.0.0.1:8000/> in your browser.

## Build strictly

```bash
mkdocs build --strict
```

## Deploy to GitHub Pages

Pushes to `main` (or `master`) trigger `.github/workflows/ci.yml`, which verifies the build with `mkdocs build --strict` and publishes the static site to the `gh-pages` branch using `mkdocs gh-deploy --force`.

To enable hosting the first time on GitHub:

1. Create a public repository `thomasvrussell/undula-doc` and push this repository to `main`.
2. Wait for the `Deploy Documentation` GitHub Action to create the `gh-pages` branch.
3. Under **Settings -> Pages -> Build and deployment**, choose **Deploy from a branch**, select `gh-pages` / `/ (root)`, and save.
