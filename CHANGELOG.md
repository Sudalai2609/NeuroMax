# Changelog
## Stage 3a – first three modules
Go/No-Go + PVT (80/20, ISI 1-6 s, false-start flagging <100 ms, staircase over valid outcomes only, deadline 1100→700 ms); Dual N-Back (seeded blocks of 20+N, 30/30/10 target mix, separate visual/audio accuracy, block-based N adaptation, speech synthesis letters); Mental Rotation (seeded asymmetric connected polyominoes, matrix transforms, unique distractors, 3-up/2-down). Registry wired; module logic unit-tested. main.tsx fixed. Stroop, Logic, Raven still pending (3b).
## Stage 2 – shell, dashboard, session runner
Responsive navigation (sidebar / bottom bar); dashboard with today's status, six module cards (level, last accuracy, median RT, recent accuracy with sample-size warning), total training time; Train screen (Daily / Focused 5|10 min / Assessment); session runner (module timer, progress bar, automatic slot transitions, pause on tab hide, autosave + resume after refresh, End session); session summary; persistence of sessions, trials, levels; localStorage prefs; module registry + `ModuleViewProps` contract; stats tests. Deploy workflow now unpacks an uploaded zip.
## Stage 1 – architecture
Vite/React/TS/Tailwind setup, design tokens, `performance.now()` timing helpers, 3-up/2-down staircase, 18-min scheduler, IndexedDB layer, PWA manifest + service worker, CI workflow, tests.
