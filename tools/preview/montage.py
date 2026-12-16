# Contact sheet: picks views from several 8-view sheets into one image.
#   python tools/preview/montage.py out.png "0,4" a.png b.png ...   (view indices 0-7)
import sys
from PIL import Image, ImageDraw
out, views, files = sys.argv[1], [int(v) for v in sys.argv[2].split(',')], sys.argv[3:]
C = 300
cols = 4 * len(views) if len(files) >= 4 else len(files) * len(views)
per_row = max(1, cols // len(views))
rows = (len(files) + per_row - 1) // per_row
sheet = Image.new('RGB', (per_row * len(views) * C, rows * C), (226, 226, 228))
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f)
    for j, v in enumerate(views):
        cell = im.crop(((v % 4) * 400, (v // 4) * 400, (v % 4) * 400 + 400, (v // 4) * 400 + 400)).resize((C, C))
        x, y = ((i % per_row) * len(views) + j) * C, (i // per_row) * C
        sheet.paste(cell, (x, y))
        d.text((x + 6, y + C - 16), f.split('/')[-1].replace('.png', ''), fill=(40, 40, 40))
sheet.save(out)
