"""prep_kai.py IMG MODEL OUTDIR: image 1080x1920 + depth map (Depth Anything V2, ONNX) + scarf/blade masks"""
import sys, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
img_p, model_p, out = sys.argv[1:4]
im = Image.open(img_p).convert("RGB").resize((1080, 1920), Image.LANCZOS)
im.save(f"{out}/frame.png")
# depth
W, H = 518, 924  # multiples of 14, near the 9:16 ratio
x = np.asarray(im.resize((W, H), Image.BICUBIC), np.float32) / 255
x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
x = x.transpose(2, 0, 1)[None].astype(np.float32)
sess = ort.InferenceSession(model_p, providers=["CPUExecutionProvider"])
d = sess.run(None, {sess.get_inputs()[0].name: x})[0].squeeze()
d = (d - d.min()) / (d.max() - d.min())          # 1 = near
dim = Image.fromarray((d * 255).astype(np.uint8)).resize((1080, 1920), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
dim.save(f"{out}/depth.png")
# masks from color (HSV)
hsv = np.asarray(im.convert("HSV"), np.float32)
h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
yy, xx = np.mgrid[0:1920, 0:1080]
red = (((h < 14) | (h > 345)) & (s > 0.55) & (v > 0.25) & (yy > 480) & (yy < 900) & (xx > 380)).astype(np.float32)
cyan = ((h > 160) & (h < 200) & (s > 0.35) & (v > 0.45) & (yy > 1050) & (xx > 560)).astype(np.float32)
dd = np.asarray(dim, np.float32) / 255
sky = ((1 - dd) > 0.9).astype(np.float32) * (yy < 900)
def save(m, name, blur):
    Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(blur)).save(f"{out}/{name}.png")
save(red, "scarf", 6); save(cyan, "blade", 2); save(sky, "sky", 8)
print("ok", d.shape)
