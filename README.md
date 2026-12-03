# Strainfield

[Launch Strainfield](https://saihanh0820.github.io/strainfield/) · [Watch the 90-second demo](submission/media/demo.mp4) · [Kiroween entry](submission/ENTRY.md)

**Kiroween 2026:** Resurrection · Best Kiro Crew App


A two-frame optical extensometer and blink comparator for planar materials experiments. Open **index.html** in Chrome or Edge. The generated calibration pair runs offline, without an account. The optional OpenCorr specimen button retrieves the public example from GitHub. Personal images never leave the browser.

## Measure a specimen
1. Fix the camera perpendicular to the textured specimen. Include a ruler or fiducials in the same plane. Lock focus and camera position; do not independently crop or resize the two images. Keep the anticipated movement under 8 px per axis, or select the 14 px search.
2. Open the unloaded reference and the loaded image. Choose a region using two corners if needed, then analyze. The grid uses native pixels. Switch between blink, displacement, strain and round-trip mismatch. Select a site and zoom to inspect it.
3. For physical units enter a known length in mm, then click its endpoints using **Set scale**. Longer calibration spans reduce sensitivity to clicking error. **Two-point gauge** measures the change in Euclidean distance between two accepted sites, not the motion of one endpoint. Its engineering strain is the change divided by initial gauge length.
4. Export the CSV. Empty strains mark missing neighborhoods; rejected displacements are empty, never silently replaced by zero. Axes are image coordinates (right, down), and tensor components refer to those axes. Units for CSV strain are dimensionless, while the UI shows percent.

## Solver and limits
A 25 × 25 px subset on a 16 px pitch is searched using sampled zero-mean normalized cross correlation, followed by iterative brightness-normalized subpixel translation fitting using cubic interpolation. Reverse-direction registration must close within 0.4 px. Peak uniqueness, normalized texture conditioning, convergence and final correlation are also checked. A local plane fit over nine valid grid samples gives small strain. No motion subtraction, out-of-plane compensation, optics calibration, stress inference or instrument certification is implied. Strain near a boundary is spatially averaged over the measurement footprint. A larger displacement, poorly focused surface or repeating texture can defeat matching.

## Rebuild and reproduce
With Node 20+:
    node build.mjs
    node tests/evaluate.cjs

For the external comparison, download oht_cfrp_0.bmp, oht_cfrp_4.bmp and oht_cfrp_4_fftcc_icgn1_r16.csv from the [pinned OpenCorr example](https://github.com/vincentjzy/OpenCorr/tree/01d8a2f629aa8734df9dd2cc79f073875d5989ac/examples/2d_dic). Point the same command at their directory:
    node tests/evaluate.cjs <download-directory>

See validation/results.json for counts, file hashes, error metrics and rejection tests. validation/specimen-field.csv is the complete independently computed field. Agreement with OpenCorr is an implementation comparison, not validation against a traceable physical standard. Four synthetic trials additionally test known displacements/strain.

## Kiro Crew
The new project was scaffolded using Kiro Crew 0.14.0, with an isolated UI page registered at /apps/strainfield. To install locally:
    kirocrew app install <absolute-path-to-this-project>
Enable it through the app library if local policy requires app-specific trust. Submit the public project URL when applying for the Kiro Crew app bonus. The same source powers the browser and embedded page. No backend or scheduled job is requested.

## Credits
The optional image pair and external reference field belong to the OpenCorr project and its contributors; the app fetches the images by their pinned revision. The solver, synthetic trials, and UI here are separate implementations. See the MIT license for this project's code.
## Experiment ledger (v0.2)
[Open the lab](https://saihanh0820.github.io/strainfield/lab.html) to queue a specimen, inspect rejected regions and record a human review. A repeated submission reopens its existing run. On GitHub Pages the scheduler and records stay in your browser; the optional SQLite station runs on your own computer. [Architecture, recovery, tests and installation](lab/ARCHITECTURE.md).

## Film and submission materials

[Download the final MP4](https://github.com/saihanh0820/strainfield/releases/download/kiroween-2026-submission-v1.0/strainfield-demo-90s.mp4) · [Editable film timeline and score](submission/video-source/) · [Submission evidence](submission/EVIDENCE.md)
