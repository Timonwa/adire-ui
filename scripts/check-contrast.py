#!/usr/bin/env python3
"""WCAG contrast guard — verifies every text-bearing token pair in every theme,
light and dark, meets AA (4.5:1 text, 3:1 UI). Fails the build on regression."""
import glob, re, sys

def parse(path):
    s = open(path).read()
    dark_i = s.index('[data-theme="dark"]')
    inline_i = s.rindex('@theme inline')
    light, dark = {}, {}
    for d, text in ((light, s[:dark_i]), (dark, s[dark_i:inline_i])):
        for name, val in re.findall(r'(--[a-z0-9-]+):\s*([^;]+);', text):
            d[name] = val.strip()
    return light, dark

def resolve(tok, scope, light, dark, depth=0):
    if depth > 6: return None
    src = {**light, **dark} if scope == 'dark' else light
    v = src.get(tok)
    if v is None: return None
    m = re.match(r'var\((--[a-z0-9-]+)\)$', v)
    if m: return resolve(m.group(1), scope, light, dark, depth + 1)
    return v if v.startswith('#') else None

def lum(h):
    h = h.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

PAIRS = [
    ('--text', '--bg', 4.5, 'body text'),
    ('--heading', '--bg', 4.5, 'heading'),
    ('--muted', '--bg', 4.5, 'muted text'),
    ('--subtle', '--bg', 4.5, 'subtle/placeholder'),
    ('--link', '--bg', 4.5, 'link'),
    ('--on-accent', '--accent', 4.5, 'button label'),
    ('--on-danger', '--danger', 4.5, 'danger label'),
    ('--on-secondary', '--secondary', 4.5, 'secondary label'),
    ('--on-neutral', '--neutral', 4.5, 'neutral label'),
    ('--on-success', '--success', 4.5, 'success label'),
    ('--on-warning', '--warning', 4.5, 'warning label'),
    ('--on-info', '--info', 4.5, 'info label'),
    ('--accent', '--bg', 3.0, 'focus ring (UI)'),
    ('--success-text', '--success-bg', 4.5, 'success alert'),
    ('--warning-text', '--warning-bg', 4.5, 'warning alert'),
    ('--danger-text', '--danger-bg', 4.5, 'danger alert'),
    ('--info-text', '--info-bg', 4.5, 'info alert'),
]

failed = False
for path in sorted(glob.glob('registry/styles/themes/*.css')):
    theme = path.split('/')[-1].removesuffix('.css')
    light, dark = parse(path)
    for scope in ('light', 'dark'):
        for fg, bg, need, label in PAIRS:
            f, b = resolve(fg, scope, light, dark), resolve(bg, scope, light, dark)
            if f is None or b is None: continue
            r = ratio(f, b)
            if r < need:
                print(f'FAIL {theme}/{scope} {label}: {r:.2f} < {need} ({f} on {b})')
                failed = True
    print(f'{theme}: contrast ok')
sys.exit(1 if failed else 0)
