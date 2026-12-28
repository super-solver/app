#!/usr/bin/env python3
"""Cut a seamless loop out of a finished song for Settings > Sound > Music Track.

Usage (from the repo root; needs ffmpeg and numpy):
  python3 -I tools/music/loop.py song.m4a sounds/lofi1.m4a --start 16.18 --bpm 89 --bars 20 --tail 2.3 --preview seam.m4a

The loop is an exact number of bars. What still rings after the last bar (--tail seconds) is mixed into the first bar,
so the end never cuts off. The file also carries a little of the loop's end before it and of its start after it:
any stretch of the loop's length then repeats cleanly, whatever silence a browser's AAC decoder adds at the front.
Put the printed length into TRACKS in js/Main.js. --preview writes the last 12 s followed by the first 12 s.
"""
import argparse, subprocess
import numpy as np

SR = 48000
PRE, POST = 4096, 9600

ap = argparse.ArgumentParser()
ap.add_argument('src')
ap.add_argument('out')
ap.add_argument('--start', type=float, required=True, help='seconds, just before the first downbeat')
ap.add_argument('--bpm', type=float, required=True)
ap.add_argument('--bars', type=int, required=True, help='bars of 4 beats')
ap.add_argument('--tail', type=float, default=2.0)
ap.add_argument('--preview')
a = ap.parse_args()

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.src, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], check=True, capture_output=True).stdout
x = np.frombuffer(raw, 'f4').reshape(-1, 2)
s = round(a.start * SR)
n = round(a.bars * 4 * 60 / a.bpm * SR)
if s + n > len(x):
    raise SystemExit('the song ends before the last bar')
loop = x[s:s + n].copy()
tail = x[s + n:s + n + round(a.tail * SR)].copy()
fade = len(tail) // 2
if fade:
    tail[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade, dtype='f4'))[:, None] ** 2
loop[:len(tail)] += tail


def save(y, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'aac', '-b:a', '160k', path], input=y.tobytes(), check=True)


save(np.concatenate([loop[-PRE:], loop, loop[:POST]]), a.out)
if a.preview:
    save(np.concatenate([loop[-12 * SR:], loop[:12 * SR]]), a.preview)
print('len: %d*4*60/%g = %.4f s, peak %.2f' % (a.bars, a.bpm, n / SR, abs(loop).max()))
