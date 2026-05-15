# sanghyo-plugin-landingpages

Hyo's playground for LottieFiles plugin landing pages. Static HTML/CSS/JS — no build step.

## Pages

- **VS Code** (`VS code/`) — LottieFiles for VS Code marketplace landing page

## Run locally

```bash
cd "VS code"
python3 -m http.server 8000
# open http://localhost:8000
```

Or use any static server: `npx serve`, Live Server (VS Code), etc.

## Structure

```
.
├── VS code/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── assets/
└── .gitignore
```
