import sys, os
from PIL import Image
# usage: sheet.py out.png cellw cols file...
out, w, cols, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = []
for f in files:
    if not os.path.exists(f): print('missing', f); continue
    i = Image.open(f).convert('RGB'); ims.append(i.resize((w, round(i.height * w / i.width)), Image.LANCZOS))
h = max(i.height for i in ims); rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (cols * (w + 8) + 8, rows * (h + 8) + 8), '#6b6b6b')
for k, i in enumerate(ims): s.paste(i, (8 + (k % cols) * (w + 8), 8 + (k // cols) * (h + 8)))
s.save(out); print(out, s.size)
