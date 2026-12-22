"""Split the neural-upscaled logo into two crisp steel layers (FIGHT / TO FILM)
for the hero collision, plus combined navbar/footer logo.webp and social og.jpg.

Run from the project root: python tools/split_logo.py   (needs Pillow)
Polygons are in 1410x585 crop units; output shared hero canvas is 2820x1170 (K=2.0).
"""
import math
from PIL import Image, ImageDraw, ImageFilter, ImageChops

EDGE_SRC = 'tools/logo-master-edge.png'
TEX_SRC = 'tools/logo-master-tex.png'
K, S = 2.0, (2820, 1170)

sc = lambda P: [(x * K, y * K) for x, y in P]
ramp = lambda a, b: (lambda v: max(0, min(255, int((v - a) * 255 / (b - a)))))

def poly(P, blur=0.6):
    m = Image.new('L', S, 0)
    ImageDraw.Draw(m).polygon(sc(P), fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur > 0 else m

# Tight masks in 1410x585 crop units excluding stray background shards and red-slash residue
FIGHT = [
    (138, 128), (345, 114), (460, 105), (640, 100), (668, 112), (760, 96),
    (1010, 76), (1380, 30), (1400, 92), (1100, 140), (1030, 150), (1012, 316),
    (900, 326), (850, 336), (670, 370), (600, 388), (470, 402), (345, 418),
    (250, 458), (138, 515)
]
# Top edge of FILM stays cleanly below the faint slash-core highlight above "FI"
FILM = [
    (505, 428), (700, 408), (855, 384), (1035, 358), (1215, 338),
    (1250, 395), (1245, 520), (650, 565), (500, 545)
]

# 1. Load 1880x780 neural-upscaled masters and scale cleanly to 2820x1170
edge_l = Image.open(EDGE_SRC).convert('L').resize(S, Image.LANCZOS)
tex_l = Image.open(TEX_SRC).convert('L').resize(S, Image.LANCZOS)

# 2. Crisp anti-aliased alpha mask directly from realesrgan-x4plus-anime (NO GaussianBlur(2)!)
#    Use tight ramp for razor-sharp edges; also preserve dark distressed cracks cleanly.
edge = edge_l.point(ramp(34, 62))

# 3. Crisp metallic cold-steel surface: blend photo-SR weathered texture with anime-SR clarity
base_tex = Image.blend(tex_l, edge_l, 0.28)
sharp_tex = base_tex.filter(ImageFilter.UnsharpMask(radius=1.4, percent=95, threshold=2))

# Subtle fine horizontal brushed-steel micro-grain (high-frequency, not coarse blobs)
grain = Image.effect_noise((S[0] // 2, S[1]), 22).resize(S, Image.BILINEAR)
tex = Image.blend(sharp_tex, ImageChops.overlay(sharp_tex, grain), 0.14)

# Lift dark edge RGB floor so semi-transparent pixels never create dark halos over .wall
tex_rgb_l = tex.point(lambda v: min(255, int(46 + v * 0.85)))
edge_lift = tex.point(lambda v: min(255, max(120, int(60 + v * 0.85))))
# Use lifted brightness near anti-aliased fringe (where alpha < 230) to prevent dark fringing
core_mask = edge.point(lambda a: 255 if a >= 230 else 0)
final_l = Image.composite(tex_rgb_l, edge_lift, core_mask)

# Cold-steel blue-silver tint matching --ink / --fog
steel = Image.merge('RGB', (
    final_l.point(lambda v: int(v * 0.95)),
    final_l.point(lambda v: int(v * 0.98)),
    final_l
))

layers = {}
for P, name in ((FIGHT, 'logo-fight'), (FILM, 'logo-tofilm')):
    alpha = ImageChops.multiply(edge, poly(P, 0.5))
    im = steel.convert('RGBA')
    im.putalpha(alpha)
    out = f'public/img/{name}.webp'
    # Try lossless first; if compact (<300KB), keep lossless for zero compression ringing
    im.save(out, lossless=True, quality=100, method=6)
    import os
    if os.path.getsize(out) > 300_000:
        im.save(out, quality=96, alpha_quality=100, method=6)
    layers[name] = im
    print(f'Saved {out}: {im.size}, {os.path.getsize(out)} bytes, bbox={alpha.getbbox()}')

# 4. Build crisp combined navbar/footer logo.webp (1200x498 RGBA) with glowing ember slash
W, H = S
combined = Image.new('RGBA', S, (0, 0, 0, 0))

# Render clean glowing ember-red slash along (68%, 58.5%) at -10.3 deg
slash_glow = Image.new('RGBA', S, (0, 0, 0, 0))
cx, cy = W * 0.68, H * 0.585
ang = math.radians(-10.3)
dx, dy = math.cos(ang), math.sin(ang)
nx, ny = -dy, dx

def draw_tapered_slash(img, half_len_l, half_len_r, half_w, color, blur_r):
    tmp = Image.new('RGBA', S, (0, 0, 0, 0))
    pts = [
        (cx - dx * half_len_l, cy - dy * half_len_l),
        (cx + nx * half_w, cy + ny * half_w),
        (cx + dx * half_len_r, cy + dy * half_len_r),
        (cx - nx * half_w, cy - ny * half_w),
    ]
    ImageDraw.Draw(tmp).polygon(pts, fill=color)
    if blur_r > 0:
        tmp = tmp.filter(ImageFilter.GaussianBlur(blur_r))
    return Image.alpha_composite(img, tmp)

# Soft outer ember halo -> sharp mid ember blade -> hot white-orange core
slash_glow = draw_tapered_slash(slash_glow, W * 0.58, W * 0.34, 48, (232, 55, 31, 140), 34)
slash_glow = draw_tapered_slash(slash_glow, W * 0.56, W * 0.34, 16, (255, 110, 62, 235), 9)
slash_glow = draw_tapered_slash(slash_glow, W * 0.38, W * 0.24, 6, (255, 243, 230, 255), 2)

combined = Image.alpha_composite(combined, slash_glow)
combined = Image.alpha_composite(combined, layers['logo-fight'])
combined = Image.alpha_composite(combined, layers['logo-tofilm'])

# Crop tightly to visible logo region with subtle margin and resize to 1200x498
logo_small = combined.resize((1200, 498), Image.LANCZOS)
logo_small.save('public/img/logo.webp', quality=96, alpha_quality=100, method=6)
import os
print(f'Saved public/img/logo.webp: {logo_small.size}, {os.path.getsize("public/img/logo.webp")} bytes')

# 5. Build crisp OpenGraph og.jpg (1200x630)
og = Image.new('RGB', (1200, 630), (7, 9, 13))
try:
    wall = Image.open('public/img/hero-wall.webp').convert('RGB').resize((1200, 630), Image.LANCZOS)
    og = Image.blend(og, wall, 0.85)
except Exception:
    pass
# Soft blue-slate radial spotlight behind logo
spot = Image.new('RGBA', (1200, 630), (0, 0, 0, 0))
ImageDraw.Draw(spot).ellipse((180, 40, 1020, 560), fill=(84, 116, 146, 95))
spot = spot.filter(ImageFilter.GaussianBlur(120))
og = Image.alpha_composite(og.convert('RGBA'), spot)
og_logo = combined.resize((1060, 440), Image.LANCZOS)
og.alpha_composite(og_logo, ((1200 - 1060) // 2, (630 - 440) // 2))
og.convert('RGB').save('public/img/og.jpg', quality=92, optimize=True)
print(f'Saved public/img/og.jpg: (1200, 630), {os.path.getsize("public/img/og.jpg")} bytes')
