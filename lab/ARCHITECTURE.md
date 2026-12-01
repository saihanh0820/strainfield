# From measurement to a reviewable experiment

The instrument measures a frame pair. The experiment ledger answers a different question: which inputs, settings, measurement and review decision belong together? Both use the same DIC solver. The workflow separates submission, asynchronous computation, evidence inspection and human review.

| Responsibility | GitHub Pages / offline browser | Optional local station |
| --- | --- | --- |
| Operator and reviewer UI | lab.html | Same page, served at the station root |
| Input validation, identity and review rules | Shared domain module | Same domain module |
| Queue and storage | IndexedDB transactions; a Web Lock elects one scheduler across open tabs | SQLite in WAL mode with a unique input key and persisted state |
| Execution | Dedicated Web Worker | Separate Node worker thread; the HTTP process remains responsive |
| Handoff | Export and verify a JSON evidence packet | Same packet and verification method |

## Run identity and review lifecycle
A SHA-256 key includes the ordered hashes of the native gray rasters, dimensions, search radius, subset, grid pitch and engine version. A specimen label is descriptive, not part of the measurement identity. Runs in a single store with the same identity share one computation and decision. The site map, failure reasons, field checksum and input fingerprints remain attached to the resulting run.

    queued → running → review → approved | rejected
                  ↘ failed → queued (explicit retry)

A computation interrupted by closing its host becomes failed on scheduler recovery. A failed run can be retried with the same identity. Revising the search radius creates a different identity. Missing or zero-coverage measurements cannot be approved. Both approval and rejection require a reviewer label and rationale. A revision check prevents a stale tab from overwriting another decision. Export includes the complete field and transition history; verification recomputes hashes without uploading the packet. The export does not include the two source rasters. Keep the original pair for a numerical rerun.

## Use a persistent local station
Node.js 22.13 or later is required for the station's built-in SQLite adapter:

    node lab/station.cjs

Open http://127.0.0.1:8068/ on that computer. The station stores rasters and records in the user's .strainfield-lab directory by default. Override with STRAINFIELD_DATA and choose another port with STRAINFIELD_PORT. Only one station process may use a data directory at a time. The station is a local instrument, not an authenticated network service. Browser and station ledgers are independent. Browser storage belongs to the browser profile and origin; clearing site data removes it. Reviewer labels document a decision; they are not authenticated signatures. Hashes detect changes relative to the exported digest; they cannot establish authorship.

## Verification
Run the solver benchmark and the station integration test from the project root:

    node tests/evaluate.cjs
    node tests/lab-station.cjs

The integration test submits duplicates concurrently, checks review and zero-coverage gates, restarts the station, detects an edited field, and exercises interrupted-run recovery. The example packet at validation/example-evidence.json contains the published OpenCorr frame-pair results with a clearly labeled demonstration review. Import it under **Verify an exported report**.
