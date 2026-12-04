"""Bir Ben uygulama ikonlarını üretir."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import os

OUT = os.path.join(os.path.dirname(__file__), "icons")
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def make(size, maskable=False):
    s = 1024
    img = Image.new("RGB", (s, s), (11, 11, 20))
    # diyagonal mor -> camgöbeği gradyan
    grad = Image.new("RGB", (s, s))
    px = grad.load()
    for y in range(s):
        for x in range(s):
            t = (x + y) / (2 * s)
            r = int(76 + (14 - 76) * t)
            g = int(29 + (116 - 29) * t)
            b = int(149 + (144 - 149) * t)
            px[x, y] = (r, g, b)
    img.paste(grad)
    # iç koyu daire
    pad = 150 if maskable else 110
    glow = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((pad - 20, pad - 20, s - pad + 20, s - pad + 20), fill=(139, 92, 246, 180))
    glow = glow.filter(ImageFilter.GaussianBlur(40))
    img.paste(glow, (0, 0), glow)
    d = ImageDraw.Draw(img)
    d.ellipse((pad, pad, s - pad, s - pad), fill=(13, 13, 26), outline=(34, 211, 238), width=18)
    # "1"
    font = ImageFont.truetype(FONT, 520 if not maskable else 440)
    text = "1"
    bbox = d.textbbox((0, 0), text, font=font)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text(((s - w) / 2 - bbox[0], (s - h) / 2 - bbox[1] - 10), text, font=font, fill=(236, 235, 255))
    # küçük yıldız (level)
    cx, cy, r = s / 2 + 175, s / 2 - 205, 46
    import math
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    if not maskable:
        d.polygon(pts, fill=(251, 191, 36))
    return img.resize((size, size), Image.LANCZOS)


make(180).save(os.path.join(OUT, "apple-touch-icon.png"))
make(192).save(os.path.join(OUT, "icon-192.png"))
make(512).save(os.path.join(OUT, "icon-512.png"))
make(512, maskable=True).save(os.path.join(OUT, "icon-maskable-512.png"))
print("ok")
