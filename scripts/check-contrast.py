#!/usr/bin/env python3
"""WCAG contrast guard — verifies every text-bearing token pair in every theme,
light and dark, meets AA (4.5:1 text, 3:1 UI). Fails the build on regression.

Resolves hex, rgb()/rgba() and color-mix(in srgb, …), and composites any
translucent color over the page background before measuring — the `soft` tones
are all color-mix against transparent, so without that they cannot be checked at
all. A pair naming a token that does not resolve is a FAILURE, not a skip:
a guard that quietly measures nothing is worse than no guard."""
import glob, re, sys

def norm(v):
    return re.sub(r'\s+', ' ', v).strip()

def parse(path):
    s = open(path).read()
    # Comments first: prose that happens to mention a selector or a token must not
    # be mistaken for the real thing.
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    dark_i = s.index('[data-mode="dark"]')
    inline_i = s.rindex('@theme inline')
    # Dark is written twice — once for the attribute, once under prefers-color-scheme.
    # Read the attribute block alone; the copy holds the same values, and a test says so.
    media_i = s.find('@media (prefers-color-scheme')
    if media_i > dark_i:
        inline_i = media_i
    light, dark = {}, {}
    for d, text in ((light, s[:dark_i]), (dark, s[dark_i:inline_i])):
        for name, val in re.findall(r'(--[a-z0-9-]+):\s*([^;]+);', text):
            d[name] = norm(val)
    return light, dark

def resolve(tok, scope, light, dark, depth=0):
    src = {**light, **dark} if scope == 'dark' else light
    v = src.get(tok)
    return None if v is None else to_rgba(v, scope, light, dark, depth)

def to_rgba(v, scope, light, dark, depth=0):
    """Returns (r, g, b, alpha) with channels 0-255, or None if unparseable."""
    if depth > 8:
        return None
    v = norm(v)
    if v == 'transparent':
        return (0.0, 0.0, 0.0, 0.0)

    m = re.match(r'var\((--[a-z0-9-]+)\)$', v)
    if m:
        return resolve(m.group(1), scope, light, dark, depth + 1)

    if v.startswith('#'):
        h = v[1:]
        if len(h) == 3:
            h = ''.join(c * 2 for c in h)
        if len(h) == 6:
            return (*(int(h[i:i + 2], 16) for i in (0, 2, 4)), 1.0)
        if len(h) == 8:
            return (*(int(h[i:i + 2], 16) for i in (0, 2, 4)), int(h[6:8], 16) / 255)
        return None

    m = re.match(r'rgba?\((.+)\)$', v)
    if m:
        nums = [p for p in re.split(r'[,\s/]+', m.group(1)) if p]
        if len(nums) < 3:
            return None
        try:
            r, g, b = (float(x) for x in nums[:3])
            a = float(nums[3]) if len(nums) > 3 else 1.0
        except ValueError:
            return None
        return (r, g, b, a)

    m = re.match(r'color-mix\(\s*in srgb,\s*(.+?)\s+([\d.]+)%,\s*(.+?)\s*\)$', v)
    if m:
        first = to_rgba(m.group(1), scope, light, dark, depth + 1)
        second = to_rgba(m.group(3), scope, light, dark, depth + 1)
        if first is None or second is None:
            return None
        p = float(m.group(2)) / 100
        a = p * first[3] + (1 - p) * second[3]
        if a == 0:
            return (0.0, 0.0, 0.0, 0.0)
        # Premultiplied, per the color-mix spec.
        ch = tuple(
            (p * first[3] * first[i] + (1 - p) * second[3] * second[i]) / a
            for i in range(3)
        )
        return (*ch, a)

    return None

def over(fg, bg):
    """Composite fg onto opaque bg."""
    a = fg[3]
    return tuple(fg[i] * a + bg[i] * (1 - a) for i in range(3))

def lum(c):
    f = lambda x: (x / 255) / 12.92 if (x / 255) <= 0.04045 else (((x / 255) + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])

def ratio(fg, bg, base):
    """base is the opaque page background any translucency resolves against."""
    solid_bg = over(bg, base)
    solid_fg = over(fg, solid_bg)
    la, lb = sorted((lum(solid_fg), lum(solid_bg)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

PAIRS = [
    # Page text
    ('--text', '--bg', 4.5, 'body text'),
    ('--heading', '--bg', 4.5, 'heading'),
    ('--muted', '--bg', 4.5, 'muted text'),
    ('--subtle', '--bg', 4.5, 'subtle/placeholder'),
    ('--link', '--bg', 4.5, 'link'),
    ('--link-hover', '--bg', 4.5, 'link hover'),
    ('--nav-item', '--bg', 4.5, 'set item at rest'),
    ('--nav-item-hover', '--bg', 4.5, 'set item hovered'),
    ('--nav-item-current', '--bg', 4.5, 'set item current'),
    ('--nav-item', '--neutral-soft', 4.5, 'set item on a track'),
    ('--nav-item-hover', '--neutral-soft-hover', 4.5, 'set item hovered on a track'),
    # Text on the other surfaces components paint on
    ('--text', '--bg-subtle', 4.5, 'text on bg-subtle'),
    ('--muted', '--bg-subtle', 4.5, 'muted on bg-subtle'),
    ('--text', '--bg-inset', 4.5, 'text on bg-inset'),
    ('--muted', '--bg-inset', 4.5, 'muted on bg-inset'),
    ('--heading', '--bg-inset', 4.5, 'heading on bg-inset'),
    ('--text', '--surface-raised', 4.5, 'text on surface-raised'),
    ('--muted', '--surface-raised', 4.5, 'muted on surface-raised'),
    ('--text', '--card-bg', 4.5, 'text on card-bg'),
    ('--muted', '--card-bg', 4.5, 'muted on card-bg'),
    ('--text', '--glass-bg', 4.5, 'text on glass-bg'),
    ('--muted', '--glass-bg', 4.5, 'muted on glass-bg'),
    # Solid tone labels, at rest and hovered
    ('--on-accent', '--accent', 4.5, 'accent solid label'),
    ('--on-accent', '--accent-strong', 4.5, 'accent solid label hovered'),
    ('--on-secondary', '--secondary', 4.5, 'secondary solid label'),
    ('--on-secondary', '--secondary-strong', 4.5, 'secondary solid label hovered'),
    ('--on-neutral', '--neutral', 4.5, 'neutral solid label'),
    ('--on-neutral', '--neutral-strong', 4.5, 'neutral solid label hovered'),
    ('--on-success', '--success', 4.5, 'success solid label'),
    ('--on-success', '--success-strong', 4.5, 'success solid label hovered'),
    ('--on-warning', '--warning', 4.5, 'warning solid label'),
    ('--on-warning', '--warning-strong', 4.5, 'warning solid label hovered'),
    ('--on-danger', '--danger', 4.5, 'danger solid label'),
    ('--on-danger', '--danger-strong', 4.5, 'danger solid label hovered'),
    ('--on-info', '--info', 4.5, 'info solid label'),
    ('--on-info', '--info-strong', 4.5, 'info solid label hovered'),
    # Soft surfaces, at rest and hovered
    ('--text', '--accent-soft', 4.5, 'accent soft text'),
    ('--text', '--accent-soft-hover', 4.5, 'accent soft text hovered'),
    ('--text', '--secondary-soft', 4.5, 'secondary soft text'),
    ('--text', '--secondary-soft-hover', 4.5, 'secondary soft text hovered'),
    ('--text', '--neutral-soft', 4.5, 'neutral soft text'),
    ('--text', '--neutral-soft-hover', 4.5, 'neutral soft text hovered'),
    ('--success-text', '--success-soft', 4.5, 'success soft text'),
    ('--success-text', '--success-soft-hover', 4.5, 'success soft text hovered'),
    ('--warning-text', '--warning-soft', 4.5, 'warning soft text'),
    ('--warning-text', '--warning-soft-hover', 4.5, 'warning soft text hovered'),
    ('--danger-text', '--danger-soft', 4.5, 'danger soft text'),
    ('--danger-text', '--danger-soft-hover', 4.5, 'danger soft text hovered'),
    ('--info-text', '--info-soft', 4.5, 'info soft text'),
    ('--info-text', '--info-soft-hover', 4.5, 'info soft text hovered'),
    ('--accent-strong', '--accent-soft', 4.5, 'soft primary label'),
    ('--secondary-strong', '--secondary-soft', 4.5, 'soft secondary label'),
    # Alert surfaces
    ('--success-text', '--success-bg', 4.5, 'success alert'),
    ('--warning-text', '--warning-bg', 4.5, 'warning alert'),
    ('--danger-text', '--danger-bg', 4.5, 'danger alert'),
    ('--info-text', '--info-bg', 4.5, 'info alert'),
    # Outline variants put tone text straight on the page
    ('--accent-strong', '--bg', 4.5, 'outline primary label'),
    ('--secondary-strong', '--bg', 4.5, 'outline secondary label'),
    ('--success-text', '--bg', 4.5, 'outline success label'),
    ('--warning-text', '--bg', 4.5, 'outline warning label'),
    ('--danger-text', '--bg', 4.5, 'outline danger label'),
    ('--info-text', '--bg', 4.5, 'outline info label'),
    # Non-text UI needs 3:1
    ('--accent', '--bg', 3.0, 'focus ring'),
    ('--border-focus', '--bg', 3.0, 'focus border'),
    ('--border-strong', '--bg', 3.0, 'strong border'),
]

"""Paths given on the command line are checked instead of the shipped themes, so a
consumer can run this against a theme of their own."""
targets = sys.argv[1:] or (sorted(glob.glob('registry/styles/themes/*.css'))
                           + ['registry/styles/template.css'])

failed = False
for path in targets:
    theme = path.split('/')[-1].removesuffix('.css')
    light, dark = parse(path)
    theme_failed = False
    for scope in ('light', 'dark'):
        base = resolve('--bg', scope, light, dark)
        if base is None or base[3] < 1:
            print(f'FAIL {theme}/{scope}: --bg must resolve to an opaque color')
            failed = theme_failed = True
            continue
        for fg, bg, need, label in PAIRS:
            f, b = resolve(fg, scope, light, dark), resolve(bg, scope, light, dark)
            if f is None or b is None:
                missing = fg if f is None else bg
                print(f'FAIL {theme}/{scope} {label}: {missing} does not resolve')
                failed = theme_failed = True
                continue
            r = ratio(f, b, base)
            if r < need:
                print(f'FAIL {theme}/{scope} {label}: {r:.2f} < {need}')
                failed = theme_failed = True
    if not theme_failed:
        print(f'{theme}: contrast ok')
sys.exit(1 if failed else 0)
