# Optical extensometer: acceptance record
A teaching or materials lab should be able to inspect a small in-plane extension without a proprietary camera format. The original brief came from local physics and robotics project areas; no personal images or measurements are bundled.

- After loading a native-resolution pair, alternate the two frames like a blink comparator. Calculate displacement on a grid, including a reason for every rejected site.
- Fit local subpixel translations; a low-confidence solution is not a physical zero. Reject weak contrast, one-directional texture, ambiguous matches, poor convergence, boundary hits and forward/backward mismatch.
- Provide an in-plane two-point scale calibration, a virtual two-point extensometer, and a CSV in sensor pixel coordinates. Never infer millimeters without calibration.
- A small-strain gradient requires all nine surrounding grid sites. Missing neighbors produce missing strain, not a smoothed replacement.
- Acceptance: on deterministic independent trials, P95 vector error below 0.20 px at ≥85% coverage. On OpenCorr overlap with reference ZNCC ≥0.95, require at least 100 pairs, ≥75% coverage, and P95 disagreement below 0.25 px. Numerical acceptance is not a camera calibration.
- Scaffolding: Kiro Crew 0.14 app init. Native page and standalone distribution use the same bundled HTML.


## Experiment ledger acceptance
Submitting the same ordered rasters and solver settings concurrently must create one job. A decision requires a human rationale, a matching revision and (for approval) at least one accepted site. Verify export integrity, durable recovery and explicit retry after interruption. Browser and SQLite stations share these rules.
