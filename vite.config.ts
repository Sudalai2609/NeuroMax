// @ts-ignore
import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Set VITE_BASE=/<repo>/ for GitHub Pages (the workflow does this automatically).
// new cache name on every build, so updates are detected and old files cleared
const swVersion = { name: 'sw-version', apply: 'build' as const, closeBundle() {
  const f = 'dist/sw.js';
  writeFileSync(f, readFileSync(f, 'utf8').replace(/coglab-shell-[\w-]+/, `coglab-shell-${Date.now()}`));
} };
// absolute URLs are only known on GitHub Actions
const sitemap = { name: 'sitemap', apply: 'build' as const, closeBundle() {
  // @ts-ignore
  const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
  if (!repo) return;
  const root = `https://${owner.toLowerCase()}.github.io/${repo.toLowerCase() === `${owner.toLowerCase()}.github.io` ? '' : `${repo}/`}`;
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'about.html'].map(p => `<url><loc>${root}${p}</loc></url>`).join('')}</urlset>`);
  writeFileSync('dist/robots.txt', readFileSync('dist/robots.txt', 'utf8') + `Sitemap: ${root}sitemap.xml\n`);
} };
export default defineConfig({ base: process.env.VITE_BASE ?? './', plugins: [react(), swVersion, sitemap] });
