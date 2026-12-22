# MTH00050 – Graph Theory Review

Study materials for the MTH00050 final exam (graph theory part): an interactive
review site and a practice notebook.

**Live site:** https://kietttrinh.github.io/mth00050-review/

## Repository layout

```
.
├── docs/                        # Static site published by GitHub Pages
│   ├── index.html
│   ├── .nojekyll                # Skip Jekyll processing, serve files as-is
│   └── assets/
│       ├── css/styles.css       # Site styles
│       └── js/
│           ├── content.js       # Python snippets, exercise list, study plan
│           └── app.js           # Step-by-step visualizers and page logic
├── notebooks/
│   └── graph-theory-review-mth00050.ipynb   # Practice notebook (auto-checked exercises)
├── .gitignore
└── README.md
```

## Run locally

The site has no build step. Serve `docs/` with any static server:

```bash
python3 -m http.server 8000 --directory docs
```

Then open http://localhost:8000.

## Notebook

[Open in Colab](https://colab.research.google.com/github/kietttrinh/mth00050-review/blob/main/notebooks/graph-theory-review-mth00050.ipynb)
or open the `.ipynb` file in Jupyter, VS Code or Kaggle.

## Deployment

GitHub Pages is configured to publish from the `main` branch, `/docs` folder
(Settings → Pages → Build and deployment → Deploy from a branch).
