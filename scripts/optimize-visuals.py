#!/usr/bin/env python3
"""
Builds everything the app ships in public/art/ from the masters in app-visuals/.

  sc/  painted scenes, five sizes each (landscape 1440/960/480, portrait 941/600)
  sq/  square illustrations and cut-outs, 640 and 320 px
  ic/  icons, plus a mint variant of each for dark surfaces
  src/ui/art-data.ts  tiny blurred previews and plate colours, inlined in the app

Run from the project root:  python3 scripts/optimize-visuals.py
"""
import base64, colorsys, glob, io, os, sys
from PIL import Image

SRC = 'app-visuals'
PWA = f'{SRC}/pwa'
OUT = 'public/art'

# id in the app  ->  file stem in app-visuals/pwa/{journey,panels}
SCENES = {
    'welcome': 'journey/welcome', 'profile': 'journey/profile', 'review': 'journey/advisor-review',
    'matches': 'journey/matches-unlocked', 'apply': 'journey/application', 'visa': 'journey/visa',
    'prepare': 'journey/getting-ready', 'arrive': 'journey/arrival', 'ready': 'journey/fully-ready',
    'q-name': 'panels/q-name', 'q-field': 'panels/q-field', 'q-edu': 'panels/q-qualification',
    'q-german': 'panels/q-german', 'q-english': 'panels/q-english', 'q-exp': 'panels/q-experience',
    'q-when': 'panels/q-when', 'q-funds': 'panels/q-funds', 'p-home': 'panels/page-home',
    'p-docs': 'panels/page-documents', 'p-journey': 'panels/page-journey', 'p-guide': 'panels/page-guide',
    'p-advisor': 'panels/page-advisor',
}

# Cut-outs with real transparency, straight from the pipeline.
CUT_GROUPS = ['fields', 'qualifications', 'languages', 'funds', 'seasons', 'documents', 'guide', 'states']

# Older square masters with an opaque mist ground.
PLATES = {
    'route-study': 'routes/study-v2', 'route-ausbildung': 'routes/ausbildung-v2', 'route-job': 'routes/skilled-job',
    'route-seasonal': 'routes/short-term-work-v2', 'state-locked': 'states/matches-locked',
    'state-offline': 'states/no-internet', 'state-passed': 'states/all-passed',
}


def webp(img, path, quality, **kw):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, 'WEBP', quality=quality, method=6, **kw)
    return os.path.getsize(path)


def fit_width(img, width):
    if img.width <= width:
        return img
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def blur_b64(img):
    """A 20 px wide preview. Scaled up by the browser it reads as a soft blur."""
    small = img.convert('RGB').resize((20, round(20 * img.height / img.width)), Image.LANCZOS)
    buf = io.BytesIO()
    small.save(buf, 'WEBP', quality=45, method=6)
    return base64.b64encode(buf.getvalue()).decode()


def mint(icon):
    """Deep green glyph -> pale mint, gold accents kept. For dark surfaces."""
    src = icon.convert('RGBA')
    out = Image.new('RGBA', src.size)
    s_px, o_px = src.load(), out.load()
    clamp = lambda x: 0.0 if x < 0 else 1.0 if x > 1 else x
    for y in range(src.height):
        for x in range(src.width):
            r, g, b, a = s_px[x, y]
            if a == 0:
                continue
            R, G, B = r / 255, g / 255, b / 255
            h, s, v = colorsys.rgb_to_hsv(R, G, B)
            deg = h * 360
            warm = 1.0 if (deg < 75 or deg > 325) else 0.0
            gold = clamp((s - 0.25) / 0.25) * clamp((v - 0.35) / 0.25) * warm
            r2, g2, b2 = colorsys.hsv_to_rgb(158 / 360, s * 0.30, min(0.96, 0.62 + v * 0.95))
            o_px[x, y] = (round((r2 * (1 - gold) + R * gold) * 255), round((g2 * (1 - gold) + G * gold) * 255),
                          round((b2 * (1 - gold) + B * gold) * 255), a)
    return out


def main():
    total = 0
    blur, plate = {}, {}

    for sid, stem in SCENES.items():
        land = Image.open(f'{PWA}/{stem}-landscape.webp').convert('RGB')
        port = Image.open(f'{PWA}/{stem}-portrait.webp').convert('RGB')
        total += webp(fit_width(land, 1440), f'{OUT}/sc/{sid}-l1440.webp', 66)
        total += webp(fit_width(land, 960), f'{OUT}/sc/{sid}-l960.webp', 64)
        total += webp(fit_width(land, 480), f'{OUT}/sc/{sid}-l480.webp', 62)
        total += webp(fit_width(port, 941), f'{OUT}/sc/{sid}-p941.webp', 66)
        total += webp(fit_width(port, 600), f'{OUT}/sc/{sid}-p600.webp', 64)
        blur[sid] = blur_b64(land)

    for group in CUT_GROUPS:
        for f in sorted(glob.glob(f'{PWA}/transparent/{group}/*.webp')):
            name = os.path.basename(f)[:-5]
            img = Image.open(f).convert('RGBA')
            total += webp(img, f'{OUT}/sq/{name}-640.webp', 80, alpha_quality=90)
            total += webp(img.resize((320, 320), Image.LANCZOS), f'{OUT}/sq/{name}-320.webp', 78, alpha_quality=90)

    for name, stem in PLATES.items():
        img = Image.open(f'{SRC}/{stem}.png').convert('RGB')
        r, g, b = img.resize((1, 1), Image.BOX, box=(0, 0, 24, 24)).getpixel((0, 0))
        plate[name] = f'#{r:02x}{g:02x}{b:02x}'
        total += webp(img.resize((640, 640), Image.LANCZOS), f'{OUT}/sq/{name}-640.webp', 76)
        total += webp(img.resize((320, 320), Image.LANCZOS), f'{OUT}/sq/{name}-320.webp', 74)

    for f in sorted(glob.glob(f'{PWA}/transparent/icons/*.webp')):
        name = os.path.basename(f)[:-5]
        img = Image.open(f).convert('RGBA')
        total += webp(img, f'{OUT}/ic/{name}.webp', 86, alpha_quality=95)
        total += webp(mint(img), f'{OUT}/ic/{name}-d.webp', 86, alpha_quality=95)

    icon = Image.open(f'{SRC}/icon/app-icon.png').convert('RGB')
    for s in (64, 192, 512):
        icon.resize((s, s), Image.LANCZOS).save(f'public/icon-{s}.png', optimize=True)

    with open('src/ui/art-data.ts', 'w') as out:
        out.write('// Generated by scripts/optimize-visuals.py. Do not edit by hand.\n\n')
        out.write('/** 20 px previews of each painted scene, shown instantly while the real file loads. */\n')
        out.write('export const BLUR: Record<string, string> = {\n')
        for k, v in blur.items():
            out.write(f"  '{k}': '{v}',\n")
        out.write('}\n\n/** Ground colour of the older square illustrations, so their tile matches exactly. */\n')
        out.write('export const PLATE: Record<string, string> = {\n')
        for k, v in plate.items():
            out.write(f"  '{k}': '{v}',\n")
        out.write('}\n')

    n = sum(len(fs) for _, _, fs in os.walk(OUT))
    print(f'{n} files, {total / 1024 / 1024:.1f} MB in {OUT}')


if __name__ == '__main__':
    sys.exit(main())
