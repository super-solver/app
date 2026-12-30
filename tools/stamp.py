#!/usr/bin/env python3
"""Write sw.js (the offline file list) and js/version.js before each release.

Usage (from the repo root):  python3 -I tools/stamp.py 0.1.0
The version goes in Settings' footer; the build fingerprint is a hash of the app's files (the same one names the offline cache).
A changed sw.js is what tells installed iPads that an update is ready.
"""
import datetime, hashlib, os, subprocess, sys

ver = sys.argv[1] if len(sys.argv) > 1 else '0.1.0'
from zoneinfo import ZoneInfo
# Release date in Pacific time, DD-MMM-YYYY (Peck & Say eb8eefb)
day = datetime.datetime.now(ZoneInfo('America/Los_Angeles')).strftime('%d-%b-%Y')

SKIP = {'sw.js', 'README.md', 'LICENSE', 'CHANGELOG.md', 'tokens.json', 'STATUS-BAR.md'}
files = []
for top in ['index.html', 'manifest.webmanifest', 'css', 'js', 'graykit', 'icons', 'art', 'data', 'sounds']:
    if os.path.isfile(top):
        files.append(top)
        continue
    for d, _, fs in os.walk(top):
        for f in fs:
            p = os.path.join(d, f).replace(os.sep, '/')
            if f not in SKIP and not f.endswith(('.LICENSE', '.txt')):
                files.append(p)
# Extra packs download on their own (js/extras.js); only their little face is part of the app, for Settings and the locked card.
if os.path.isdir('packs'):
    files += ['packs/%s/face.jpg' % k for k in os.listdir('packs') if os.path.isfile('packs/%s/face.jpg' % k)]
files.sort()
h = hashlib.sha256()
for p in files:
    if p != 'js/version.js':
        h.update(p.encode()); h.update(open(p, 'rb').read())
h.update(ver.encode())
stamp = h.hexdigest()[:10]
build = stamp[:6]
open('js/version.js', 'w').write("// Written by tools/stamp.py.\nexport const VERSION = '%s';\nexport const BUILD = '%s';\nexport const RELEASED = '%s';\n" % (ver, build, day))
sw = open('tools/sw.template.js').read().replace('__VERSION__', stamp).replace('__FILES__', ',\n'.join(' "%s"' % p for p in files))
open('sw.js', 'w').write(sw)
print('version', ver, 'build', build, 'files', len(files), 'cache', stamp)
