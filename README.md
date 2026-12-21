# Cognitive Lab
Private, local-first cognitive training PWA. Data stays in IndexedDB on your device.

## Status
Stages 1-2 and 3a complete (see CHANGELOG.md). Implemented modules: Go/No-Go+PVT, Dual N-Back, Mental Rotation. Pending: Stroop+Flanker, Deductive Logic, Raven (3b), adaptive polish (4), analytics (5), PWA checks (6), export/import (7).

## Develop
`npm install && npm run dev` · tests: `npm test` · build: `npm run build`

## Deploy (GitHub Pages)
1. Create a repo, push this folder to `main`.
2. Settings → Pages → Source: **GitHub Actions**.
3. The *Deploy* workflow runs on push (or run it manually from the Actions tab); it sets the base path to `/<repo>/`.
4. Open `https://<user>.github.io/<repo>/` in Chrome on Android → ⋮ → **Install app / Add to Home screen**.

## Phone-only upload
Create `.github/workflows/deploy.yml` in the repo (copy from this project), then upload the project `.zip` to the repo root (Add file → Upload files). The workflow extracts it, commits the files, builds and deploys.
