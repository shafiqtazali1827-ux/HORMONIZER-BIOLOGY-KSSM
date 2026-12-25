# KSSM Hormone Lab (Harmonizer)
Static study app. No build step.

## Deploy on GitHub Pages
1. Create a repository and upload `index.html`, `styles.css`, `app.js` and `README.md` to its root.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. Open `https://USERNAME.github.io/REPOSITORY/`.

## Live AI (optional)
1. Create a Cloudflare Worker and paste in `worker.js`.
2. Add the secret `ANTHROPIC_API_KEY` and the variable `ALLOW_ORIGIN` (`https://USERNAME.github.io`, no path).
3. Deploy, then paste the Worker URL into the AI assistant drawer.

Never put an API key in this repository. The origin check does not stop scripted abuse, so add rate limiting and a spending limit. Each browser saves the URL separately.

## Limits
Accounts and progress are stored only in the visitor's browser. The PIN is a demo lock, not security, and the Teacher role grants no extra access.
