import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Set VITE_BASE=/<repo>/ for GitHub Pages (the workflow does this automatically).
export default defineConfig({ base: process.env.VITE_BASE ?? './', plugins: [react()] });
