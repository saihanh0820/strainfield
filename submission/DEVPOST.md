# Strainfield — a resurrection the lab can audit
**Category:** Resurrection · **Bonus:** Best Kiro Crew App · **Demo:** [90 s film](media/demo.mp4)

## Inspiration

A blink comparator makes small changes visible by alternating two photographs. Strainfield brings that interaction to the materials bench: blink between images taken before and after loading, then inspect the displacement and strain at individual grid sites.

## The four claims (all checkable)

1. **The measurement is real.** A synthetic pair with an imposed 0.800 % axial strain is recovered at 0.801 % — every one of 209 sites accepted, zero silent failures.
2. **The measurement is reproducible.** 422 sites overlap with the OpenCorr reference implementation; the p95 displacement disagreement is 0.0409 px.
3. **The method is honest.** Rejections are never zero-filled: weak texture, ambiguous matches, one-axis texture, poor convergence, search limits and round-trip mismatches each keep a recorded reason.
4. **The work is auditable.** The experiment ledger queues, dedupes by SHA-256 content key, requires a human reviewer with a written rationale, and exports evidence packets that a second person can verify without uploading the experiment.

## The honest limit (stated, not hidden)

OpenCorr agreement is an **implementation comparison, not a traceable physical standard**. The solver measures camera-plane native pixels; a single view cannot separate out-of-plane motion, lens distortion or camera drift, and millimetres require a two-point scale calibration in the specimen plane. The film and the application both label the comparison.

## How Kiro was used

The app began with the Kiro Crew 0.14 native UI scaffold. Its Crew page and browser edition embed the same solver. The [.kiro specification](../.kiro/specs/optical-extensometer/requirements.md) records acceptance thresholds for synthetic trials and the external comparison. The [steering file](../.kiro/steering/product.md) documents how to report uncalibrated measurements and rejected sites. This submission also includes a [save-hook configuration](../.kiro/hooks/on-save-check.json) for rebuilding and running the deterministic checks. The validation results can be reproduced independently; see the [evidence guide](EVIDENCE.md).

## Try it (60 seconds)

Open the [working app](https://saihanh0820.github.io/strainfield/). The included pair carries 0.800 % imposed strain and reads ≈ 0.801 %. Switch the layer to **Blink comparator · A/B**, then **Axial strain**; click a site to see ZNCC, round-trip error and εyy. Choose **Export CSV** to inspect valid and rejected measurements. For the review workflow, open the [ledger](https://saihanh0820.github.io/strainfield/lab.html), queue the demo twice (one run, deduped), approve with a rationale, export the evidence packet and verify it.

## Credits

The optional specimen pair and reference field belong to [OpenCorr](https://github.com/vincentjzy/OpenCorr/tree/01d8a2f629aa8734df9dd2cc79f073875d5989ac/examples/2d_dic) (pinned revision); the solver, tests, ledger and interface are new work under the MIT license. Neither physical measurement certification nor clinical use is claimed.
