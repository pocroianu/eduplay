"""Build before|after side-by-side PNGs.
usage: python compare.py <beforeDir> <afterDir> <outDir> [name ...]
Without names, pairs every PNG present in both dirs.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

before, after, out = sys.argv[1:4]
names = sys.argv[4:] or sorted(set(os.listdir(before)) & set(os.listdir(after)))
os.makedirs(out, exist_ok=True)
MAX_H = 2400  # crop very long full-page shots so pairs stay readable
try:
    font = ImageFont.truetype("arialbd.ttf", 28)
except OSError:
    font = ImageFont.load_default()

for n in names:
    if not n.endswith('.png'):
        continue
    a, b = Image.open(os.path.join(before, n)).convert('RGB'), Image.open(os.path.join(after, n)).convert('RGB')
    w = max(a.width, b.width)
    h = min(max(a.height, b.height), MAX_H)
    gap, head = 24, 56
    canvas = Image.new('RGB', (w * 2 + gap, h + head), (230, 232, 236))
    d = ImageDraw.Draw(canvas)
    for i, (img, label) in enumerate(((a, 'BEFORE'), (b, 'AFTER'))):
        x = i * (w + gap)
        canvas.paste(img.crop((0, 0, img.width, min(img.height, h))), (x, head))
        d.text((x + 16, 12), label, fill=(74, 58, 212) if i else (90, 106, 116), font=font)
    scale = min(1.0, 2400 / canvas.width)
    if scale < 1:
        canvas = canvas.resize((int(canvas.width * scale), int(canvas.height * scale)), Image.LANCZOS)
    canvas.save(os.path.join(out, n.replace('.png', '_compare.png')), optimize=True)
    print('wrote', n)
