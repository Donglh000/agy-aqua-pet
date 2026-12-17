import sys, os, base64
from collections import deque
from PIL import Image

src, out_dir = sys.argv[1], sys.argv[2]
prefix = sys.argv[3] if len(sys.argv) > 3 else "aqua"
max_dim = int(sys.argv[4]) if len(sys.argv) > 4 else 240
im = Image.open(src).convert("RGBA")
w, h = im.size
px = im.load()

def is_bg_green(r, g, b):
    # Green chroma-key detection
    return g > 140 and (g - max(r, b)) > 45

# Flood fill from all 4 borders so we never punch holes inside the character
visited = [[False]*w for _ in range(h)]
q = deque()
for x in range(w):
    for y in (0, h-1):
        r, g, b, a = px[x, y]
        if is_bg_green(r, g, b):
            visited[y][x] = True
            q.append((x, y))
for y in range(h):
    for x in (0, w-1):
        if not visited[y][x]:
            r, g, b, a = px[x, y]
            if is_bg_green(r, g, b):
                visited[y][x] = True
                q.append((x, y))

while q:
    cx, cy = q.popleft()
    px[cx, cy] = (0, 0, 0, 0)
    for nx, ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
        if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
            r, g, b, a = px[nx, ny]
            if g > 110 and (g - max(r, b)) > 28:
                visited[ny][nx] = True
                q.append((nx, ny))

# Soft edge feathering + green spill suppression on pixels touching transparent background
for y in range(h):
    for x in range(w):
        r, g, b, a = px[x, y]
        if a == 0:
            continue
        # Check if within 2px of transparent
        near_bg = False
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0:
                    near_bg = True
                    break
            if near_bg:
                break
        if near_bg:
            excess = g - max(r, b)
            if excess > 10:
                new_g = max(r, b)
                new_a = max(0, min(255, int(255 * (1.0 - min(1.0, excess / 95.0)))))
                px[x, y] = (r, new_g, b, new_a)

bbox = im.getbbox()
if bbox:
    im = im.crop(bbox)

# Resize cleanly preserving aspect ratio (max edge = max_dim)
if im.height >= im.width:
    target_h = max_dim
    target_w = max(1, round(im.width * (target_h / im.height)))
else:
    target_w = max_dim
    target_h = max(1, round(im.height * (target_w / im.width)))
im = im.resize((target_w, target_h), Image.Resampling.LANCZOS)

out_webp = os.path.join(out_dir, f"{prefix}.webp")
im.save(out_webp, "WEBP", quality=90, method=6)
data = open(out_webp, "rb").read()
b64 = base64.b64encode(data).decode("ascii")
out_b64 = os.path.join(out_dir, f"{prefix}.b64.txt")
open(out_b64, "w", encoding="ascii").write(b64)
print(f"OK_WEBP {prefix} {target_w}x{target_h} bytes={len(data)} b64={len(b64)}")
