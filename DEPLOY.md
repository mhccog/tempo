# Deploying Tempo (not done yet)

**Status:** built locally only, on 16 Dec 2026. Nothing has been published. No GitHub repo has been created and nothing has been pushed. Publishing waits on Cyrus's approval.

## Proposal
- **Repo:** `mhccog/tempo` (public, so GitHub Pages can serve it)
- **Pages URL once published:** https://mhccog.github.io/tempo/
- **Source folder:** `/workspace/tempo-site/` (plain HTML/CSS/JS, no build step)
- **Pages settings:** deploy from branch `main`, folder `/ (root)`. `.nojekyll` is included so Pages serves every file as-is.

## Before every deploy
1. **Bump the service worker cache name** in `sw.js`: `const CACHE = "tempo-v1";` becomes `tempo-v2`, then `tempo-v3`, and so on. If you skip this, phones that saved the site may keep showing old files.
2. If you add or rename a file, add it to the `ASSETS` list in `sw.js` too, so it works offline.
3. If you change the content, the pages are generated from `content/` (copies of `/workspace/tempo/`) by `/workspace/tempo-site-build/build.py`. That script is optional: the site itself is plain static files.

## Deploy steps (only after Cyrus approves)
```bash
cd /workspace/tempo-site
# bump CACHE in sw.js first
git add -A && git commit -m "Tempo site: deploy"
gh repo create mhccog/tempo --public --source . --push   # needs Cyrus's approval and his GitHub login
# then turn on Pages: Settings → Pages → main / root
```

## Check after deploy
- Open https://mhccog.github.io/tempo/ on a phone. It should be light, with the bottom nav.
- Take the baseline test once, save it, and check that it shows on the Progress page.
- Turn on aeroplane mode and reload. The pages should still open (offline support).
