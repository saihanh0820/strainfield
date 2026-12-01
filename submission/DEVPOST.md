# Strainfield — a blink comparator for a materials bench
**Category:** Resurrection. **Optional bonus:** Best Kiro Crew App.

**Tagline:** Bring the optical blink comparator back to the lab. See a specimen move, then measure by how much.

## What it does
Early blink comparators alternated two photographs so an observer could spot movement. Strainfield revives that interaction for planar material tests and turns the visible shift into an exportable measurement. A student can compare a specimen before and after loading, select a region, calibrate against a ruler in the specimen plane and place a virtual extensometer between two sites. Both images and computations stay on the device.

## How it works
The browser searches for locally normalized correlation peaks, refines translations to subpixel coordinates, and repeats the match in reverse. It preserves rejected measurements with a reason. A local displacement gradient yields small strain only where a complete 3 × 3 grid neighborhood is valid. The CSV reports raw coordinates, displacements, correlation, round-trip error, strain and calibrated movement when a scale is present.

## What we checked
A synthetic 0.800% vertical strain with translation and brightness changes was recovered as 0.8006% median axial strain. On the OpenCorr open-hole carbon-fiber example, 422 sites were accepted by both our solver and the high-correlation reference subset. The 95th-percentile difference in displacement vectors was 0.0409 px. This measures agreement between implementations; the specimen's true motion was not independently measured.

## Kiro Crew
The app started with the Kiro Crew 0.14.0 native UI scaffold. Its manifest registers a Crew page and declares no backend. The build embeds the same standalone instrument in that page, so the benchmark and offline demonstration use the identical solver. Requirements and acceptance thresholds are tracked under .kiro/specs/optical-extensometer. Demo files and exports need no model calls.

## Try it
Open the app, choose **Blink comparator · A/B**, then **Axial strain**. Use **Inspect site** to see local evidence. Click **OpenCorr specimen** to compare against published images, or load your own pair. Choose **Set scale**, enter a known span in millimeters and click its two endpoints. Then select **Two-point gauge** and click two accepted sites. **Export CSV** preserves the complete grid including rejected sites.

## Credits
The optional specimen and public comparison result come from [OpenCorr](https://github.com/vincentjzy/OpenCorr/tree/01d8a2f629aa8734df9dd2cc79f073875d5989ac/examples/2d_dic). Our synthetic generator, browser solver and interface are new work. Neither physical measurement certification nor clinical use is claimed.

## Experiment handoff
Use the [experiment ledger](https://saihanh0820.github.io/strainfield/lab.html) when the result needs review. Submit two frames, inspect coverage and rejection reasons, then record a decision with a rationale. Duplicate input and solver settings reuse the existing run. The export contains all measurement sites, the input and field hashes and the review trace. A second person can verify its consistency without uploading the experiment. The optional local SQLite station continues computing while its browser window is closed.
