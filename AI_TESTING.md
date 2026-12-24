# AI testing
**Architecture:** React + IndexedDB. `App` → `Runner` → six module views. `src/testing/` adds the sandbox and API.

**Sandbox:** open `/?aitest=1&seed=42`. It uses its own IndexedDB and `sandbox:` localStorage keys, and seeds `Math.random`. Without the flag, mutating methods throw.

| `window.CognitiveLab` | Returns |
|---|---|
| `getCapabilities()` | `{sandbox,seed,modules}` |
| `getState()` | `{active,module,mode,level,progress,text,instructions,feedback,status,stimuli,responses[{id,label,disabled}]}` |
| `startSession(module,{minutes,mode})` | void |
| `submit(id)` | `{accepted,error?}` (accepted ≠ correct) |
| `endSession()` | void |
| `getReport()` (async) | `{sandbox,seed,sessions,trials}` (only between sessions) |
| `reset()` (async) | clears sandbox, reloads |

**Modules:** read `getState()`, then `submit` a listed id, or press the keys shown on screen. Trials advance by the app's own timing or its "Next" button.

**Run:** `npm run build && npm run preview`, then `python3 e2e/smoke.py` (writes `e2e/report.json`).

**Also:** `python3 e2e/full.py` runs timed sessions, input and offline checks.

**Limits:** seeds fix content, not timing. Adaptive rules and export/import are covered by unit tests only, not in the browser. No automated Logic solver. Labels and announcements outside the tasks are not fully audited.

**Console (for agents that cannot run JavaScript):** a person opens `/ai-test.html`, presses Run tests, downloads the JSON and uploads it to the AI.

## Playing through the screen (ChatGPT cloud browser or similar)
Give the agent `https://YOUR-SITE/?aitest=1&pace=8`. It plays with normal clicks in separate sandbox data. Reaction times are in slowed app time and are not comparable with human results.

## Text mode for URL-fetching agents
Deploy `worker/` to Cloudflare Workers (`npx wrangler deploy`, or connect the repo in Workers Builds). Start: `/?aitest=1&task=stroop&seed=42` or `task=logic`. Stroop and Logic only; untimed; stateless. Seed and code are public, so this is not cheat-proof.
