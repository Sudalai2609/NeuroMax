# AI testing
**Architecture:** React + IndexedDB. `App` → `Runner` → six module views. `src/testing/` adds the sandbox and API.

**Sandbox:** open `/?aitest=1&seed=42`. It uses its own IndexedDB and `sandbox:` localStorage keys, and seeds `Math.random`. Without the flag, mutating methods throw.

| `window.CognitiveLab` | Returns |
|---|---|
| `getCapabilities()` | `{sandbox,seed,modules}` |
| `getState()` | `{active,module,mode,level,progress,text,stimuli,responses[{id,label,disabled}]}` |
| `startSession(module,{minutes,mode})` | void |
| `submit(id)` | `{accepted,error?}` (accepted ≠ correct) |
| `endSession()` | void |
| `getReport()` (async) | `{sandbox,seed,sessions}` |
| `reset()` (async) | clears sandbox, reloads |

**Modules:** read `getState()`, then `submit` a listed id, or press the keys shown on screen. Trials advance by the app's own timing or its "Next" button.

**Run:** `npm run build && npm run preview`, then `python3 e2e/smoke.py` (writes `e2e/report.json`).

**Limits:** seeds fix content, not timing. Export/import, duplicate detection, offline, recovery, promotion/demotion and tablet layouts are not covered by the browser test. Navigation and settings controls outside tasks were not fully audited.
