# QA report (Stage 8)

Tested in headless Chromium against a real bundle of this source (React 19 runtime, Recharts stubbed, no Tailwind CSS), with module slots shortened to 6 s so a whole Daily Rotation runs in 36 s. Same code paths as the shipped 180 s slots; only the constant differs.

## Verified by running the app
- Daily Rotation: six modules in order, automatic transitions every slot, total active time 36.0 s, session completes, summary renders, active-session snapshot cleared.
- Trial logging for every module (stimulus, correct answer, response, timestamps, validity, error class, input device); invalid trials excluded from accuracy/RT; the unfinished trial at each boundary is stored as interrupted.
- Refresh mid-session: "Resume session" restores the same session id, time continues, gap recorded as an interruption, earlier trials kept.
- Hidden tab: clock pauses, interruption duration recorded, overlapping trials flagged invalid.
- Adaptive engine through the UI: Logic, Rotation, Raven (3 correct -> level up), Go/No-Go (rolling window -> level up), profile saved with peak / highest completed / adjustment log.
- Logic grid error counting (a deliberate wrong check counts once; cycling past a mark does not).
- Double taps, simultaneous key presses, late presses are ignored; false starts and commission errors are classified.
- Assessment: fixed levels, no profile writes, separate analytics group.
- Data tab: JSON + 3 CSV exports (row counts match), import preview, add-only import, duplicate skip, corrupted/foreign/truncated file rejection, re-selecting the same file, permanent reset behind DELETE.
- Offline: service worker precaches the shell; reload and a running session work with the network off.
- 24 unit tests and the TypeScript compile pass.

## Defects found and fixed in this stage
1. Logic grid counted an error every time a correct cell was marked (cycle passes through X). Wrong marks now count only if held >1.2 s or still present at completion.
2. Re-selecting the same backup file did nothing on some browsers (change event not fired). Input is reset after each selection.
3. `logic.ts` / `Logic.tsx` shared a name differing only by case. Component renamed `LogicGrid.tsx`.
4. Responses under 100 ms in choice tasks are now stored as invalid anticipatory responses, not as reaction times.

## Visual polish round
Screenshots of dashboard, summary, analytics, training setup and a running task were reviewed at phone (412 px) and desktop (1280 px) size using Tailwind 4 in the test environment; the shipped build uses Tailwind 3, so small spacing differences are possible. Defects found and fixed: logic solve times shown in ms instead of seconds, the 70-80% target band hidden under the accuracy fill, "better than 100%" wording, flat Go/No-Go response button.

## Not verified (needs a real phone)
- Real-device touch target comfort, portrait/landscape rotation, and exact Tailwind 3 rendering.
- Spoken letters in Dual N-Back (speech synthesis); Android Chrome's install prompt; real touch latency and timing precision.
- A trial in flight at the moment of a page refresh is not recorded.
- A module's own staircase can still be nudged once by a trial the runner later invalidates (hidden tab).
- Raven: Boolean AND/XOR/subtraction overlay rules and size scaling are not implemented; Logic grid shows the first category against each other category only.
