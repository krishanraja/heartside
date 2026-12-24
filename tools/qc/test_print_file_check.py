"""Tests for print_file_check.py: a sound file for each gift passes, and each seeded fault is held
for its own reason.

  python3 tools/qc/test_print_file_check.py           mug and portrait at full size, blanket by its size
  python3 tools/qc/test_print_file_check.py --full    adds a full 15900 x 18900 blanket (about 3 GB of memory)

The good files are cut from a licensed photo in the test fixtures. No customer's file is used.
"""
import os, sys, tempfile
from PIL import Image, ImageCms, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import print_file_check as q  # noqa: E402

PHOTO = Image.open(os.path.join(ROOT, 'tools', 'preview', 'fixtures', 'real-buyer', 'photos', 'large-camera-original.jpg')).convert('RGB')
TMP = tempfile.TemporaryDirectory()
MUG, PORTRAIT, BLANKET = (2700, 1050), (3600, 5400), (15900, 18900)
fails = 0


def art(size):
    s = max(size[0] / PHOTO.width, size[1] / PHOTO.height)
    w, h = size[0] / s, size[1] / s
    x, y = (PHOTO.width - w) / 2, (PHOTO.height - h) / 2
    return PHOTO.resize(size, Image.BILINEAR, box=(x, y, x + w, y + h))


def save(im, name='file.png', **kw):
    path = os.path.join(TMP.name, name)
    im.save(path, compress_level=1, **kw)
    return path


def run(name, path, product, held=None):
    """held: the one check that must fail, or None for a pass"""
    global fails
    got = [n for n, ok, _ in q.check(path, product) if not ok]
    code = q.main(['--product', product, path]) if held or product != 'blanket' else 0
    ok = got == ([held] if held else []) and code == (1 if held else 0)
    print(('ok    ' if ok else 'FAIL  ') + f'{name}: ' + (f'held for {got}' if got else 'pass') + '\n')
    fails += not ok


def clear_edges(im, top=0, bottom=0, left=0, right=0):
    im = im.convert('RGBA')
    for box in ((0, 0, im.width, top), (0, im.height - bottom, im.width, im.height), (0, 0, left, im.height), (im.width - right, 0, im.width, im.height)):
        if box[2] > box[0] and box[3] > box[1]:
            im.paste((0, 0, 0, 0), box)
    return im


mug, portrait = art(MUG), art(PORTRAIT)

# what must pass, with the edges real Teeinblue files have had
run('mug, sound', save(mug), 'mug')
run('portrait, sound, sRGB profile', save(portrait, icc_profile=ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()), 'portrait')
run('mug, six clear rows on top and five below', save(clear_edges(mug, top=6, bottom=5)), 'mug')
run('portrait, seven clear columns each side', save(clear_edges(portrait, left=7, right=7)), 'portrait')
# the fine ink style can paint a dog in front of a bare wall, as the store's own example does (hs-ex-style-ink.webp)
ink = Image.new('RGB', PORTRAIT, (251, 241, 224))
ink.paste(art((3600, 3000)), (0, 2400))
ink.paste(art((1200, 1400)), (1200, 1000))
run('portrait, a dog in front of a bare wall', save(ink), 'portrait')

# the wrong size
run('the 960 px screen preview', save(art((960, 960))), 'mug', 'size')
run('a portrait file on a mug order', save(portrait), 'mug', 'size')
run('a portrait on its side', save(art((5400, 3600))), 'portrait', 'size')
run('the blanket artwork before it is enlarged for print', save(art((5300, 6300))), 'blanket', 'size')

# the right size, and still not printable
whole = save(portrait, 'whole.png')
with open(whole, 'rb') as f, open(os.path.join(TMP.name, 'cut.png'), 'wb') as g:
    g.write(f.read(os.path.getsize(whole) * 2 // 3))
run('a download cut off part way', os.path.join(TMP.name, 'cut.png'), 'portrait', 'opens')
with open(os.path.join(TMP.name, 'page.png'), 'w') as g:
    g.write('<html>Access denied</html>')
run('an error page saved as the print file', os.path.join(TMP.name, 'page.png'), 'mug', 'opens')
cmyk = os.path.join(TMP.name, 'cmyk.jpg')
mug.convert('CMYK').save(cmyk)
run('CMYK colour', cmyk, 'mug', 'colour')
run('a colour profile that is not sRGB', save(mug, icc_profile=ImageCms.ImageCmsProfile(ImageCms.createProfile('XYZ')).tobytes()), 'mug', 'colour')
run('a dog cut out on nothing', save(clear_edges(mug, left=900, right=900)), 'mug', 'no holes')
hole = mug.convert('RGBA')
ImageDraw.Draw(hole).ellipse((1300, 500, 1340, 540), fill=(0, 0, 0, 0))
run('one small hole in the middle', save(hole), 'mug', 'no holes')
run('blank', save(Image.new('RGB', MUG, (255, 255, 255))), 'mug', 'full picture')
paper = portrait.copy()
paper.paste((250, 246, 240), (0, 5400 - 740, 3600, 5400))
run('the paper strip the portrait carried until 31 October', save(paper), 'portrait', 'full picture')
pen = ImageDraw.Draw(paper)
for y in (4905, 5115):
    for x in range(2000, 3400, 60):
        pen.line((x, y + 40, x + 30, y - 40), fill=(40, 50, 90), width=8)
run('the same strip with the note written on it', save(paper), 'portrait', 'full picture')
square = Image.new('RGB', PORTRAIT, (255, 255, 255))
square.paste(art((3600, 3600)), (0, 900))
run('a square painting with white bars', save(square), 'portrait', 'full picture')
small = Image.new('RGB', PORTRAIT, (255, 255, 255))
small.paste(art((1800, 2700)), (900, 1350))
run('a small painting in the middle of a white sheet', save(small), 'portrait', 'full picture')

if '--full' in sys.argv[1:]:
    blanket = clear_edges(art(BLANKET), top=6, bottom=5)
    path = save(blanket)
    del blanket
    run('blanket at full size, with the clear rows of the real one', path, 'blanket')

TMP.cleanup()
print(f'{fails} failed' if fails else 'all passed')
sys.exit(1 if fails else 0)
