#!/usr/bin/env python3
"""Original Kiroween-themed score for the Strainfield film.
Pure synthesis, no samples -> no copyright issues (Kiroween rules forbid
licensed music). 120 BPM so scene cuts stay on the beat grid.

Mood: haunted lab + energy. Tiers:
  - detuned "haunted organ" pad (Purple mood bed)
  - ghost-bell arpeggio (bell partials, long decay)
  - theremin-like lead (sine + vibrato) for the hook and the Kiro build
  - 120 BPM drums (kick / clap / hat), bass pulses
  - breakdown for the checks scene, risers into drops
Output: assets/music_kiroween.wav (90 s, 48 kHz stereo).
"""
import numpy as np, soundfile as sf

SR = 48000
BPM = 120.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
DUR = 90.0
N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N)

def t_axis(d): return np.arange(int(d * SR)) / SR

def add(sig, at, gain=1.0, pan=0.0):
    i0 = int(at * SR)
    if i0 >= N: return
    n = min(len(sig), N - i0)
    gl = gain * np.sqrt((1 - pan) / 2) * np.sqrt(2)
    gr = gain * np.sqrt((1 + pan) / 2) * np.sqrt(2)
    L[i0:i0+n] += sig[:n] * gl
    R[i0:i0+n] += sig[:n] * gr

def env_ad(t, a, decay, curve=4.0):
    e = np.ones_like(t)
    ia = max(int(a * SR), 1)
    e[:ia] = np.linspace(0, 1, ia)
    nd = len(t) - ia
    if nd > 0: e[ia:] = np.exp(-np.linspace(0, curve, nd))
    return e

# ---------------- instruments ----------------
def kick():
    t = t_axis(0.30)
    f = 46 + 105 * np.exp(-t * 24)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 8)
    s += 0.30 * np.sin(2 * ph) * np.exp(-t * 15)
    return np.tanh(s * 1.7) * 0.9

def clap():
    t = t_axis(0.22)
    rng = np.random.default_rng(7)
    n = np.diff(np.concatenate([[0], rng.standard_normal(len(t))]))
    e = np.zeros_like(t)
    for k, off in enumerate([0.0, 0.008, 0.016]):
        i = int(off * SR)
        e[i:] += np.exp(-np.maximum(0, t[:len(t)-i]) * (55 + 18 * k))
    s = n * e
    return s / np.max(np.abs(s)) * 0.58

def hat(open_=False):
    dur = 0.09 if not open_ else 0.24
    t = t_axis(dur)
    rng = np.random.default_rng(3)
    n = np.diff(np.concatenate([[0], rng.standard_normal(len(t))]))
    s = n * np.exp(-t * (95 if not open_ else 30))
    return s / np.max(np.abs(s)) * 0.5

def bass(freq, dur):
    t = t_axis(dur)
    ph = 2 * np.pi * freq * t
    s = np.sin(ph) + 0.42 * np.sin(2 * ph) + 0.16 * np.sin(3 * ph)
    s *= env_ad(t, 0.004, dur, curve=3.2)
    return np.tanh(s * 1.5) * 0.5

def organ(root, dur, gain=0.15, detune_cents=7):
    """Haunted-organ pad: several detuned partials, slow breathing amplitude."""
    t = t_axis(dur)
    s = np.zeros_like(t)
    rng = np.random.default_rng(int(root) % 1000)
    for i, (ratio, w) in enumerate([(0.5, 0.5), (1.0, 1.0), (2.0, 0.55),
                                    (3.0, 0.18), (4.0, 0.10), (5.0, 0.05)]):
        dt = 2 ** ((rng.uniform(-detune_cents, detune_cents)) / 1200) - 1
        ph = 2 * np.pi * root * ratio * (1 + dt) * t + rng.uniform(0, 6.28)
        s += w * np.sin(ph) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.23 * t + i))
    a = int(0.8 * SR); d = int(1.0 * SR)
    e = np.ones_like(t); e[:a] = np.linspace(0, 1, a)
    if d < len(t): e[-d:] = np.linspace(1, 0, d)
    return s * e * gain

def ghost_bell(freq, dur=1.1):
    """Bell with inharmonic partials, long eerie decay."""
    t = t_axis(dur)
    s = np.zeros_like(t)
    for ratio, amp, dec in [(1.0, 1.0, 6.5), (2.76, 0.36, 5.2), (5.40, 0.18, 4.4), (8.93, 0.08, 3.6)]:
        s += amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t * dec)
    s += 0.05 * np.sin(2 * np.pi * freq * 2.02 * t) * np.exp(-t * 2.2)  # slow beat
    return s * 0.40

def theremin(freq, dur, vib_rate=5.6, vib_depth=0.012):
    """Theremin-like lead: sine, slow vibrato, slide-in."""
    t = t_axis(dur)
    f = freq * (1 + vib_depth * np.sin(2 * np.pi * vib_rate * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.12 * np.sin(2 * ph)
    e = env_ad(t, 0.06, dur, curve=2.4)
    return s * e * 0.42

def drone(freq, dur, gain=0.10):
    """Low string hum, unsettling."""
    t = t_axis(dur)
    s = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 1.001 * t)
    s += 0.15 * np.sin(2 * np.pi * freq * 3.01 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t))
    e = env_ad(t, 1.2, dur, curve=1.5)
    return s * e * gain

def riser(dur):
    t = t_axis(dur)
    rng = np.random.default_rng(11)
    n = np.diff(np.concatenate([[0], rng.standard_normal(len(t))]))
    e = np.linspace(0, 1, len(t)) ** 2.2
    f = 180 + 2400 * (t / dur) ** 1.6
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.22
    s = (n * 0.8 + tone) * e
    return s / np.max(np.abs(s))

def sub_hit(dur=1.2):
    t = t_axis(dur)
    s = np.sin(2 * np.pi * (40 + 28 * np.exp(-t * 9)) * t) * np.exp(-t * 3.6)
    return np.tanh(s * 2.0) * 0.65

def wind(dur, gain=0.05):
    """Band-limited noise with slow amplitude drift — haunted air."""
    t = t_axis(dur)
    rng = np.random.default_rng(42)
    n = rng.standard_normal(len(t))
    # simple 3-tap smoothing = crude low-pass
    for _ in range(3):
        n = (n + np.roll(n, 1) + np.roll(n, 2)) / 3
    mod = 0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t + 1.3) * np.sin(2 * np.pi * 0.043 * t)
    s = n * mod
    a = int(2.0 * SR)
    s[:a] *= np.linspace(0, 1, a)
    return s / np.max(np.abs(s)) * gain

NOTE = {n: 440 * 2 ** ((i - 9) / 12) for i, n in enumerate(
    ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
def f(name, octv): return NOTE[name] * 2 ** (octv - 4)

S = {"intro": (0.0, 10.0), "s2": (10.0, 20.0), "s3": (20.0, 33.0),
     "s4": (33.0, 47.0), "s5": (47.0, 59.0), "s6": (59.0, 71.0),
     "s7": (71.0, 83.0), "s8": (83.0, 90.0)}
# A minor, haunted. roots per scene
roots = {"s2": f("A", 2), "s3": f("F", 2), "s4": f("C", 3),
         "s5": f("G", 2), "s6": f("A", 2), "s7": f("F", 2), "s8": f("A", 2)}

# ---------- bed: wind + drone through the whole film ----------
add(wind(DUR, 0.055), 0, 1.0)

# ---------- intro 0–10: organ bed + ghost bells + theremin hook ----------
add(organ(f("A", 2), 10.0, 0.14), 0)
add(organ(f("F", 2), 10.0, 0.10), 0)
add(drone(f("A", 1), 10.0, 0.10), 0)
bell_mel = [(0.5, "A", 5), (1.0, "C", 5), (1.5, "E", 5), (2.5, "D", 5),
            (3.0, "C", 5), (3.5, "A", 4), (4.0, "A", 5), (5.0, "E", 5),
            (6.0, "G", 5), (6.5, "A", 5), (7.0, "C", 6), (7.5, "B", 5)]
for at, n, o in bell_mel:
    add(ghost_bell(f(n, o), 1.1), at, 0.42, pan=0.22 if o % 2 else -0.22)
# theremin hook phrase (the movie's "theme")
for at, n, o, d in [(0.9, "E", 5, 0.7), (1.7, "A", 5, 0.6), (2.45, "G", 5, 0.5), (3.0, "E", 5, 0.8),
                    (5.6, "C", 5, 0.7), (6.4, "D", 5, 0.6), (7.0, "E", 5, 1.2)]:
    add(theremin(f(n, o), d), at, 0.26, pan=-0.12)
# soft heartbeat kick from 4 s
for k in range(8, 20):
    add(kick(), k * BEAT, 0.26)
add(riser(2.0), 8.0, 0.40)

# ---------- groove sections ----------
def groove(start, end, rootf, energy=1.0, bells=True):
    nbar = int(round((end - start) / BAR))
    for b in range(nbar):
        t0 = start + b * BAR
        for k in range(4):
            add(kick(), t0 + k * BEAT, 0.60 * energy)
        add(kick(), t0 + 2.25 * BEAT, 0.28 * energy)
        add(clap(), t0 + BEAT, 0.32 * energy)
        add(clap(), t0 + 3 * BEAT, 0.32 * energy)
        for k in range(8):
            add(hat(open_=(k % 4 == 3)), t0 + k * BEAT / 2, (0.15 if k % 2 else 0.08) * energy,
                pan=0.25 if k % 2 else -0.25)
        pattern = [0, 0, 12, 0, 0, 12, 7, 12]
        for k, off in enumerate(pattern):
            add(bass(rootf * 2 ** (off / 12), BEAT / 2 * 0.92), t0 + k * BEAT / 2, 0.40 * energy)
        add(organ(rootf * 2, BAR * 0.99, 0.11), t0)
        add(organ(rootf * 2 * 1.5, BAR * 0.99, 0.07), t0)
        if bells:
            for k, n, o in [(0, rootf * 4, 0), (2.0, rootf * 4 * 1.25, 0)]:
                add(ghost_bell(n, 0.8), t0 + k * BEAT / 4, 0.10)
    for i in range(4):
        add(clap(), end - BEAT + i * BEAT / 4 - BEAT / 2, 0.15 + 0.05 * i)

groove(*S["s2"], roots["s2"], 0.85)
groove(*S["s3"], roots["s3"], 1.0)
groove(*S["s4"], roots["s4"], 1.0)

# ---------- s5 checks: breakdown — drums out, music box + theremin ----------
seg_a, seg_b = S["s5"]
nbar = int(round((seg_b - seg_a) / BAR))
for b in range(nbar):
    t0 = seg_a + b * BAR
    add(organ(roots["s5"] * 2, BAR * 0.99, 0.13), t0)
    for k in range(4):
        freq = roots["s5"] * [1, 1.5, 2, 1.5][k]
        add(bass(freq, BEAT * 0.8), t0 + k * BEAT, 0.28)
    # music-box sparkle, higher octave, quieter
    for k in range(8):
        freq = roots["s5"] * 4 * [1, 1.25, 1.5, 2, 1.5, 1.25, 1.5, 2][k]
        add(ghost_bell(freq, 0.35), t0 + k * BEAT / 2, 0.09, pan=0.3 if k % 2 else -0.3)
    if b >= 2:
        for k in range(8):
            add(hat(), t0 + k * BEAT / 2, 0.07)
add(riser(2.0), seg_b - 2.0, 0.36)

groove(*S["s6"], roots["s6"], 1.0)
groove(*S["s7"], roots["s7"], 1.05)

# ---------- s8 finale ----------
seg_a, seg_b = S["s8"]
groove(seg_a, seg_b, roots["s8"], 1.1, bells=False)
add(sub_hit(1.4), seg_a, 0.55)
add(riser(2.0), seg_a - 2.0, 0.40)
# theme returns, wide and slow
for at, n, o, d in [(0.2, "A", 5, 1.2), (1.4, "E", 5, 1.4), (2.6, "C", 6, 2.2)]:
    add(theremin(f(n, o), d, vib_rate=4.8), seg_a + at, 0.30, pan=0.0)
add(ghost_bell(f("A", 5), 2.4), seg_a + 0.1, 0.30)
add(ghost_bell(f("E", 6), 2.0), seg_a + 2.6, 0.22)

for at in [10.0, 20.0, 33.0, 47.0, 59.0, 71.0]:
    add(sub_hit(0.9), at - 0.02, 0.28)
add(sub_hit(2.2), DUR - 3.0, 0.5)
add(organ(f("A", 2), 3.0, 0.15), DUR - 3.0)

# ---------- mix ----------
alpha = 1 - np.exp(-2 * np.pi * 12000 / SR)
for arr in (L, R):
    arr[1:] = arr[1:] * (1 - alpha) + arr[:-1] * alpha
peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
L *= 0.89 / peak; R *= 0.89 / peak
st = np.stack([L, R], axis=1).astype(np.float32)
sf.write("assets/music_kiroween.wav", st, SR)
print("wrote assets/music_kiroween.wav", st.shape, f"{DUR}s")
