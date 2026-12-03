#!/usr/bin/env python3
"""Render the 90 s composition in 5 s chunks.
Each chunk is a within-call job (< 45 s wall). Frame-exact chunks via
--start/--end; audio is rebuilt afterwards from the wav + sfx mix.
Usage: python3 segments.py            # renders all chunks into assets_seg/
       python3 segments.py 0 1 2 ... # only given indices
"""
import subprocess, sys, os, glob

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'assets_seg')
os.makedirs(OUT, exist_ok=True)

# Set HYPERFRAMES_CLI to a local HyperFrames CLI module.
HF = os.environ.get('HYPERFRAMES_CLI')
if not HF:
    raise SystemExit('Set HYPERFRAMES_CLI to the path of hyperframes.mjs')
ENV = os.environ.copy()

SEG = 5.0
DUR = 90.0
import math
n = math.ceil(DUR / SEG)

def render(i):
    a, b = i * SEG, min((i + 1) * SEG, DUR)
    out = os.path.join(OUT, f'seg{i:02d}.mp4')
    if os.path.exists(out) and os.path.getsize(out) > 10000:
        print(f'seg{i:02d} exists'); return
    cmd = ['node', HF, 'render', '.', '-o', out, '--fps', '24', '--quality', 'high',
           '--start', f'{a:.2f}', '--end', f'{b:.2f}', '--workers', '1']
    print(f'render seg{i:02d} {a}-{b}')
    r = subprocess.run(cmd, cwd=ROOT, env=ENV, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr[-800:]); raise SystemExit(1)
    print(f'seg{i:02d} ok', os.path.getsize(out))

if __name__ == '__main__':
    picks = [int(x) for x in sys.argv[1:]] or range(n)
    for i in picks:
        render(i)
