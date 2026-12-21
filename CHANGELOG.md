# Changelog
## Stage 2 – shell, dashboard, session runner
Responsive navigation (sidebar / bottom bar); dashboard with today's status, six module cards (level, last accuracy, median RT, recent accuracy with sample-size warning), total training time; Train screen (Daily / Focused 5|10 min / Assessment); session runner (module timer, progress bar, automatic slot transitions, pause on tab hide, autosave + resume after refresh, End session); session summary; persistence of sessions, trials, levels; localStorage prefs; module registry + `ModuleViewProps` contract; stats tests. Deploy workflow now unpacks an uploaded zip.
## Stage 1 – architecture
Vite/React/TS/Tailwind setup, design tokens, `performance.now()` timing helpers, 3-up/2-down staircase, 18-min scheduler, IndexedDB layer, PWA manifest + service worker, CI workflow, tests.
