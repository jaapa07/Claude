# Radiance .hdr (RGBE, new-style RLE) -> tone-mapped sRGB JPEG panorama.  usage: hdr2jpg.py in.hdr out.jpg exposure [sun_clip]
import sys, numpy as np
from PIL import Image
def read_hdr(path):
    f = open(path, 'rb'); data = f.read(); f.close()
    i = data.index(b'\n\n') + 2
    j = data.index(b'\n', i); dims = data[i:j].split(); h, w = int(dims[1]), int(dims[3]); p = j + 1
    img = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        if data[p] == 2 and data[p+1] == 2:
            p += 4
            for c in range(4):
                x = 0
                while x < w:
                    n = data[p]; p += 1
                    if n > 128:
                        n -= 128; img[y, x:x+n, c] = data[p]; p += 1
                    else:
                        img[y, x:x+n, c] = np.frombuffer(data[p:p+n], np.uint8); p += n
                    x += n
        else:
            img[y] = np.frombuffer(data[p:p+w*4], np.uint8).reshape(w, 4); p += w*4
    e = img[..., 3].astype(np.float32)
    f = np.where(e > 0, np.ldexp(1.0, (e - 136).astype(np.int32)), 0).astype(np.float32)
    return img[..., :3].astype(np.float32) * f[..., None]
def aces(x):
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    return np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1)
src, dst, ev = sys.argv[1], sys.argv[2], float(sys.argv[3])
clip = float(sys.argv[4]) if len(sys.argv) > 4 else 1e9
tint = np.array([float(x) for x in sys.argv[5].split(',')]) if len(sys.argv) > 5 else np.ones(3)
sat = float(sys.argv[6]) if len(sys.argv) > 6 else 1.0
rgb = read_hdr(src) * (2 ** ev)
lum = rgb.mean(-1, keepdims=True)
rgb = np.where(lum > clip, rgb * (clip / np.maximum(lum, 1e-6)) ** 0.85, rgb)  # tame the sun disc
rgb = rgb * tint
l2 = rgb.mean(-1, keepdims=True); rgb = np.maximum(0, l2 + (rgb - l2) * sat)
out = aces(rgb)
out = np.where(out <= 0.0031308, out * 12.92, 1.055 * np.power(out, 1 / 2.4) - 0.055)
im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((2048, 1024), Image.LANCZOS)
im.save(dst, quality=86)
print(dst, rgb.shape)
