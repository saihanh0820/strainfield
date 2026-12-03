# Demo video source (HyperFrames)

Editable source of `submission/media/demo.mp4` — the 90 s Kiroween film
(1920×1080, 24 fps). Purple-violet palette sampled from the Kiroween 2026
brand (#8e48ff / #723acc / #c6a0ff on #0a0616), white SVG ghost mascot,
fog + dot-grid backgrounds, eight scenes cut on a 120 BPM beat grid.

## The cut

| Time | Scene | Audio |
| --- | --- | --- |
| 0–10 s | Hook: "IT MOVED. Now haunt it with numbers." | haunted-organ intro, ghost bells, theremin theme |
| 10–20 s | Resurrection: 1870s blink comparator → 2026 | groove enters on the drop |
| 20–33 s | Live numbers: 209/209 sites, 0.801 % | groove, F root |
| 33–47 s | Method: the honest-rejection protocol | groove, C root |
| 47–59 s | Receipt wall: trials, OpenCorr, guards, spec, code, hook | breakdown, arpeggio + riser |
| 59–71 s | Evidence ledger | groove returns |
| 71–83 s | Kiro Crew: spec / steering / hooks file tree | groove, final lift |
| 83–90 s | End card | impact + theme return |

## Music

`make_music_kiroween.py` synthesises the whole score from oscillators only
(detuned "haunted organ" pad, inharmonic ghost bells, theremin-like lead,
120 BPM drums, wind bed). The music generator uses no sampled instruments.

## Render sources

The editable composition is in `index.html`; its media are in `assets/`. Set `HYPERFRAMES_CLI` to your installed HyperFrames CLI module, then run `python segments.py` in this directory to render up to eighteen five-second segments. The script stops after segment rendering. The final concatenation and audio mastering are separate steps; the delivered MP4 is provided ready to upload.

To regenerate the music source, install NumPy and SoundFile and run `python make_music_kiroween.py` from this directory. It produces a stereo WAV. The composition also includes its encoded music track and separate sound effects.

## Credits

The application footage and specimen screenshots depict Strainfield. OpenCorr supplies the public specimen pair used in validation. The bundled GSAP 3.13 library retains its original header and is subject to the [GSAP Standard License](https://gsap.com/standard-license/); the project MIT license does not relicense third-party material.
