# MTH00050 – Graph Theory Review

Study materials for the MTH00050 final exam (graph theory part): an interactive
review site and a practice notebook.

**Live site:** https://kietttrinh.github.io/mth00050-review/

## Repository layout

```
.
├── docs/                        # mdBook project
│   ├── book.toml                # Book configuration
│   ├── theme/                   # Extra <head> lines (KaTeX) and the favicon; the theme itself is stock
│   └── src/
│       ├── SUMMARY.md           # Table of contents
│       ├── index.md, intro/, graph/, tree/, network/, review/, appendix/
│       └── assets/
│           ├── css/site.css     # Styles of the demos, quizzes and tools
│           ├── js/              # Python snippets, quizzes, step viewers, in-page editor
│           └── tools/           # Scripts that generate and check the demos
├── notebooks/
│   └── graph-theory.ipynb       # Practice notebook (auto-checked exercises)
├── .gitignore
└── README.md
```

## Run locally

Install [mdBook](https://rust-lang.github.io/mdBook/) (`brew install mdbook`), then:

```bash
mdbook serve docs --open
```

`mdbook build docs` writes the static site to `docs/book/`, which is not committed.

After changing a Python snippet in `docs/src/assets/js/content.js`, regenerate and check the demos:

```bash
PYTHONHASHSEED=0 python3 docs/src/assets/tools/gen_traces.py
python3 docs/src/assets/tools/check_demos.py
python3 docs/src/assets/tools/check_live.py
```

## Notebook

[Open in Colab](https://colab.research.google.com/github/kietttrinh/mth00050-review/blob/main/notebooks/graph-theory.ipynb)
or open the `.ipynb` file in Jupyter, VS Code or Kaggle.

## Deployment

`.github/workflows/pages.yml` builds the book with mdBook and publishes it to GitHub Pages
on every push to `main` that changes `docs/`.
