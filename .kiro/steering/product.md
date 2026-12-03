---
inclusion: auto
---

# Strainfield steering

## What this is
A two-frame optical extensometer and blink comparator for planar materials
experiments, packaged as a Kiro Crew 0.14 app (`app.json` registers
`/apps/strainfield`). The browser page (`index.html`) and the Crew page embed the
same bundled solver (`src/solver.js`); the experiment ledger (`lab.html`) adds a
queue, human review and verifiable evidence packets.

## Non-negotiables
- A low-confidence solution is never reported as a physical zero; every rejected
  site keeps an explicit reason.
- Strain requires a full 3×3 grid neighborhood; missing neighbors stay missing.
- Never infer millimetres without a two-point scale calibration on the specimen
  plane.
- Personal images stay in the browser; the only network fetch is the optional
  pinned OpenCorr example.
- Agreement with OpenCorr is an implementation comparison, not a physical
  standard. Keep that wording.

## Voice
Direct, instrument-manual tone. Numbers first. No marketing verbs.
