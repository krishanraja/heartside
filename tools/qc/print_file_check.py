"""Print-file check for the gifts on sale: is this order's file one Printful can print?

  python3 tools/qc/print_file_check.py --product mug|portrait|blanket print.png

Deterministic and offline: it reads one saved file and nothing else. Exit 0 is pass, 1 is hold (a
person looks before the order is confirmed), 2 is a mistake in the command.

  opens         the whole file decodes; a cut-off download is held
  size          exactly the supplier's canvas for that gift at 300 DPI
  colour        RGB or RGBA, and an embedded colour profile is sRGB
  no holes      nothing see-through beyond EDGE px of the edge. Real Teeinblue files have had up to
                7 clear rows or columns there (docs/evidence/2026-10-26-blanket-owner-test.md and
                docs/evidence/2026-10-31-portrait-artwork-only/REPORT.md)
  full picture  the file is not blank, no edge carries a strip of plain colour deeper than STRIP px that
                ends in a straight line (paper, a white bar), and the picture is not floating on a plain
                sheet. A plain wall or sky the dog rises into is part of a painting and passes

It cannot see the dog. Likeness, a cropped ear, stray letters, a small picture stretched to print
size and how the ink looks on the gift all still need a person: it prints that list every time.
"""
import argparse, io, os, sys
import numpy as np
from PIL import Image, ImageCms

Image.MAX_IMAGE_PIXELS = None  # the blanket is 300 million pixels; the size is checked before decoding

# docs/evidence/2026-10-26-note-label-and-supplier-checks.md (mug, and the portrait framed or not) and
# docs/evidence/2026-10-26-blanket-owner-test.md (the 50 x 60 blanket prints at 53 x 63 in)
CANVAS = {'mug': (2700, 1050), 'portrait': (3600, 5400), 'blanket': (15900, 18900)}
EDGE = 10    # px that may be see-through at an edge
STRIP = 150  # px of plain colour at an edge: half an inch, what the portrait's frame covers
FLAT = 1.5   # a picture this even (standard deviation, 0 to 255) is blank
NEAR = 8     # a pixel within this much of the edge's own colour counts as that colour
LOOK = ('the same dog as in the photo', 'whole ears, muzzle and paws, nothing cut off by the edge',
        'no letters, numbers or signature', 'sharp at full size, not a small picture stretched')


def plain_strip(lines):
    """(how many lines from the edge are the edge's own plain colour, whether they end in a straight line)
    Paper with a handwritten note on it still counts as plain: four fifths of each line must match."""
    ground = np.median(lines[0], axis=0)
    match = [(np.abs(line - ground).max(axis=1) <= NEAR).mean() for line in lines]
    if match[0] < 0.95:
        return 0, False
    n = next((i for i, m in enumerate(match) if m < 0.8), len(match))
    return n, n < len(match) and min(match[n:n + 3]) < 0.25


def check(path, product):
    """[(name, ok, what was found)]; stops at the first fault that makes the rest meaningless"""
    want, res = CANVAS[product], []
    try:
        im = Image.open(path)
    except Exception as e:  # noqa: BLE001  any file it cannot read is a file nobody should print
        return [('opens', False, f'not a picture that can be read ({type(e).__name__})')]
    res.append(('size', im.size == want, f'{im.width} x {im.height}, a {product} needs {want[0]} x {want[1]}'))
    if im.size != want:
        return res
    try:
        im.load()
    except Exception as e:  # noqa: BLE001
        return [('opens', False, f'the file is damaged or cut short ({type(e).__name__})')] + res
    res.insert(0, ('opens', True, f'{im.format}, all of it'))
    icc, profile = im.info.get('icc_profile'), 'none embedded'
    if icc:
        try:
            profile = ImageCms.getProfileDescription(ImageCms.ImageCmsProfile(io.BytesIO(icc))).strip()
        except Exception:  # noqa: BLE001
            profile = 'unreadable'
    res.append(('colour', im.mode in ('RGB', 'RGBA') and (not icc or 'srgb' in profile.lower()), f'{im.mode}, profile: {profile}'))
    if im.mode not in ('RGB', 'RGBA'):
        return res
    clear = im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 255
    inside = clear and im.getchannel('A').crop((EDGE, EDGE, im.width - EDGE, im.height - EDGE)).getextrema()[0] < 255
    res.append(('no holes', not inside, f'see-through more than {EDGE} px in from the edge' if inside
                else f'see-through only within {EDGE} px of the edge' if clear else 'solid to every edge'))
    if inside:
        return res
    a = np.asarray(im.reduce(10).convert('RGB'), np.float32)
    # the outermost reduced row can mix in the few clear pixels allowed above, so it is not read
    a = a[1:-1, 1:-1]
    if a.std(axis=(0, 1)).max() <= FLAT:
        return res + [('full picture', False, 'blank: one plain colour')]
    side = a.transpose(1, 0, 2)
    strips = {'top': plain_strip(a), 'bottom': plain_strip(a[::-1]), 'left': plain_strip(side), 'right': plain_strip(side[::-1])}
    depth = {k: (n + 1) * 10 for k, (n, _) in strips.items()}
    deep = [k for k, d in depth.items() if d > STRIP]
    cut = [k for k in deep if strips[k][1]]
    res.append(('full picture', not cut and len(deep) < 4,
                ', '.join(f'a plain strip about {depth[k]} px deep at the {k}' for k in cut)
                or ('the picture floats on a plain sheet' if len(deep) == 4 else 'no strip, bar or border at an edge')))
    return res


def main(argv=None):
    p = argparse.ArgumentParser(description='Is this print file one Printful can print? 0 pass, 1 hold.')
    p.add_argument('--product', required=True, choices=sorted(CANVAS))
    p.add_argument('file')
    a = p.parse_args(argv)
    if not os.path.isfile(a.file):
        p.error(f'no such file: {a.file}')
    res = check(a.file, a.product)
    for name, ok, found in res:
        print(f"{'ok  ' if ok else 'HOLD'}  {name}: {found}")
    hold = [r for r in res if not r[1]]
    print('hold: do not confirm this order until a person has looked' if hold else 'pass: right size, colour and edges')
    print('A person still looks for: ' + '; '.join(LOOK) + '.')
    return 1 if hold else 0


if __name__ == '__main__':
    sys.exit(main())
