# Kiroween 2026 entry sheet

**Project:** Strainfield  
**Primary category:** Resurrection  
**Bonus category:** Best Kiro Crew App

| Devpost field | Value |
| --- | --- |
| Project title | Strainfield |
| Elevator pitch | A blink comparator for the materials bench: see a specimen move, then measure displacement and strain from the same two images. |
| Working application | https://saihanh0820.github.io/strainfield/ |
| Public GitHub repository | https://github.com/saihanh0820/strainfield |
| Kiro Crew app repository | https://github.com/saihanh0820/strainfield |
| Built with | JavaScript, Canvas 2D, Web Workers, Kiro Crew; Node.js for builds and validation |
| Project story and Kiro write-up | [English submission text](DEVPOST.md) |
| Project image | [Specimen field screenshot](media/specimen-field.png) |
| Video file | [90-second English demonstration film](media/demo.mp4) |
| Public YouTube URL | Upload the included MP4 as **Public**, then paste its watch URL. Devpost requires YouTube. |
| Testing credentials | None. The calibration pair starts automatically. |

## Judge's quick test
1. Open the working application. The included pair has 0.800% imposed axial strain. The display should read about 0.801%.
2. Change the field layer to **Blink comparator · A/B**, then **Axial strain**. Choose a site to inspect its correlation and round-trip mismatch.
3. Select **OpenCorr specimen**. On the full frame with the default search, expect 758 / 795 accepted sites. An internet connection is needed for this optional example.
4. Choose **Export CSV** to inspect valid and rejected measurements. The [reference output](../validation/specimen-field.csv) is included for comparison.

## YouTube upload copy
**Title:** Strainfield | A resurrection the lab can audit | Kiroween 2026  
**Description:** A 90-second film of the Strainfield Kiro Crew app with a synthesized score. Follow a calibrated synthetic extension, then inspect an open-hole carbon-fiber specimen and export the displacement and strain field. Try it at https://saihanh0820.github.io/strainfield/ . The public specimen comes from the [OpenCorr example](https://github.com/vincentjzy/OpenCorr/tree/01d8a2f629aa8734df9dd2cc79f073875d5989ac/examples/2d_dic). No login is needed.

[Official rules](https://kiroween.devpost.com/rules)
## Lab workflow for judges
Open the [experiment ledger](https://saihanh0820.github.io/strainfield/lab.html), choose **Queue demo** twice, and inspect the single 209-site run. Enter a reviewer label and decision rationale, approve the field, export the JSON and verify it under **Verify an exported report**. For a published carbon-fiber example, verify the included [evidence packet](../validation/example-evidence.json). [Lab screenshot](media/experiment-ledger.png) · [Station architecture](../lab/ARCHITECTURE.md).
