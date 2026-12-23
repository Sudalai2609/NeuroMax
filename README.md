# Cognitive Lab
Private, local-first cognitive training PWA. Data stays in IndexedDB on your device.

## Status
Stages 1-8 plus the polish release complete (see CHANGELOG.md and QA.md). Remaining: checks on a real phone.

## Develop
`npm install && npm run dev` · tests: `npm test` · build: `npm run build`

## Deploy (GitHub Pages)
1. Create a repo, push this folder to `main`.
2. Settings → Pages → Source: **GitHub Actions**.
3. The *Deploy* workflow runs on push (or run it manually from the Actions tab); it sets the base path to `/<repo>/`.
4. Open `https://<user>.github.io/<repo>/` in Chrome on Android → ⋮ → **Install app / Add to Home screen**.

## Phone-only upload
Create `.github/workflows/deploy.yml` in the repo (copy from this project), then upload the project `.zip` to the repo root (Add file → Upload files). The workflow extracts it, commits the files, builds and deploys.

## Offline / install check (Android Chrome)
1. Open the site once while online and wait ~10 seconds. 2. Menu ⋮ → Install app (or Add to Home screen). 3. Turn on airplane mode and open the installed app: the dashboard and all six modules should load and run. Your data stays on the device; use Data → Full backup regularly.
