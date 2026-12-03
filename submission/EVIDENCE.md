# Submission evidence

| Item | Where to inspect it |
| --- | --- |
| Completed film | [1080p H.264 video with stereo AAC, 90.62 seconds](media/demo.mp4) |
| Production sources | [HyperFrames timeline, screen captures, audio and Python scripts](video-source/) |
| Kiro artifacts | [Acceptance criteria](../.kiro/specs/optical-extensometer/requirements.md), [product steering](../.kiro/steering/product.md), [save-hook configuration](../.kiro/hooks/on-save-check.json) |
| Solver validation | [Four synthetic trials, rejection guards and the pinned OpenCorr comparison](../validation/results.json) |
| OpenCorr measurement grid | [795-site CSV](../validation/specimen-field.csv) |
| Human review example | [Exported packet](../validation/example-evidence.json); import it in the [experiment ledger](https://saihanh0820.github.io/strainfield/lab.html) to verify it |
| Submission form | [Field values and testing instructions](ENTRY.md), [project story](DEVPOST.md) |

The external benchmark compares two implementations at 422 matching sites. It does not establish physical measurement accuracy. To reproduce it, follow the [instructions and pinned dataset reference](../README.md). The film is ready for YouTube upload; this repository does not supply a public YouTube watch URL.
