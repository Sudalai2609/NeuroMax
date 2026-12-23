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
export default defineConfig({ base: process.env.VITE_BASE ?? './', plugins: [react(), swVersion] });
