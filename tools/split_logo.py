"""Generate high-contrast weathered steel logo layers (FIGHT / TO FILM),
authentic flying metallic shards, crimson smoke/splatter cloud, gritty dark
hero wall, combined navbar/footer logo.webp, and cinema-poster og.jpg.

Run from the project root: python tools/split_logo.py   (needs Pillow)
Polygons are in 1410x585 crop units; output shared hero canvas is 2820x1170 (K=2.0).
"""
import math
import os
import random
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

EDGE_SRC = 'tools/logo-master-edge.png'
TEX_SRC = 'tools/logo-master-tex.png'
COVER_SRC = 'source-facebook/logo-cover.jpg'

# Verified alignment inside source-facebook/logo-cover.jpg (616x405):
# logo-master-* (1880x780) is 4x of cover crop (70, 75, 540, 270) = 470x195.
COVER_LOGO_BOX = (70, 75, 540, 270)
COVER_CRIM_BOX = (10, 25, 600, 325)  # 590x300 -> 1770x900 (3x)

K, S = 2.0, (2820, 1170)
CRIM_S = (1770, 900)
WALL_S = (1920, 1080)

sc = lambda P: [(x * K, y * K) for x, y in P]
ramp = lambda a, b: (lambda v: max(0, min(255, int((v - a) * 255 / (b - a)))))


def poly(P, blur=0.6, size=S, scale=K):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon([(x * scale, y * scale) for x, y in P], fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur > 0 else m


def screen_rgba_on_rgb(base_rgb, overlay_rgba, pos=(0, 0)):
    if overlay_rgba.size != base_rgb.size or pos != (0, 0):
        full = Image.new('RGBA', base_rgb.size, (0, 0, 0, 0))
        full.paste(overlay_rgba, pos)
        overlay_rgba = full
    ov_rgb = overlay_rgba.convert('RGB')
    ov_a = overlay_rgba.getchannel('A')
    premult = ImageChops.multiply(ov_rgb, Image.merge('RGB', (ov_a, ov_a, ov_a)))
    return ImageChops.screen(base_rgb, premult)


def screen_rgba_on_rgba(dst_rgba, src_rgba):
    dst_rgb = dst_rgba.convert('RGB')
    dst_a = dst_rgba.getchannel('A')
    src_rgb = src_rgba.convert('RGB')
    src_a = src_rgba.getchannel('A')
    premult_src = ImageChops.multiply(src_rgb, Image.merge('RGB', (src_a, src_a, src_a)))
    screened = ImageChops.screen(dst_rgb, premult_src)
    out_rgb = Image.composite(screened, src_rgb, dst_a)
    out_a = ImageChops.screen(dst_a, src_a)
    out = out_rgb.convert('RGBA')
    out.putalpha(out_a)
    return out


def draw_tapered_beam(size, cx, cy, angle_deg, len_l, len_r, half_w, color, blur_r=0, peak_bias=0.0):
    ang = math.radians(angle_deg)
    dx, dy = math.cos(ang), math.sin(ang)
    nx, ny = -dy, dx
    px, py = cx + dx * peak_bias, cy + dy * peak_bias
    tmp = Image.new('RGBA', size, (0, 0, 0, 0))
    pts = [
        (cx - dx * len_l, cy - dy * len_l),
        (px + nx * half_w, py + ny * half_w),
        (cx + dx * len_r, cy + dy * len_r),
        (px - nx * half_w, py - ny * half_w),
    ]
    ImageDraw.Draw(tmp).polygon(pts, fill=color)
    if blur_r > 0:
        tmp = tmp.filter(ImageFilter.GaussianBlur(blur_r))
    return tmp


def draw_ellipse_glow(size, cx, cy, rx, ry, angle_deg, color, blur_r):
    pad = int(max(rx, ry) * 2 + blur_r * 4 + 16)
    patch = Image.new('RGBA', (pad, pad), (0, 0, 0, 0))
    mid = pad // 2
    ImageDraw.Draw(patch).ellipse((mid - rx, mid - ry, mid + rx, mid + ry), fill=color)
    if blur_r > 0:
        patch = patch.filter(ImageFilter.GaussianBlur(blur_r))
    if angle_deg != 0:
        patch = patch.rotate(-angle_deg, resample=Image.BICUBIC, expand=False)
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    out.paste(patch, (int(cx - mid), int(cy - mid)), patch)
    return out


def build_primary_slash(size, cx, cy, angle_deg=-9.8, scale=1.0):
    W, H = size
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    # Broad deep-crimson atmospheric bounce glow
    layer = Image.alpha_composite(layer, draw_ellipse_glow(
        size, cx, cy, W * 0.34 * scale, H * 0.24 * scale, angle_deg, (195, 22, 12, 125), max(2, int(52 * scale))
    ))
    layer = Image.alpha_composite(layer, draw_ellipse_glow(
        size, cx, cy, W * 0.16 * scale, H * 0.11 * scale, angle_deg, (255, 118, 52, 175), max(2, int(24 * scale))
    ))
    # Soft outer crimson beam + vivid orange-red mid beam
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg, W * 0.68 * scale, W * 0.42 * scale, 40 * scale, (220, 30, 14, 155), max(1, int(26 * scale))
    ))
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg, W * 0.64 * scale, W * 0.40 * scale, 15 * scale, (255, 92, 42, 230), max(1, int(8 * scale))
    ))
    # Forked secondary fine laser filaments (signature detail of original cover)
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg - 1.7, W * 0.56 * scale, W * 0.38 * scale, 4.5 * scale, (245, 58, 24, 175), max(1, int(2.5 * scale))
    ))
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg + 1.5, W * 0.48 * scale, W * 0.39 * scale, 3.8 * scale, (255, 86, 36, 165), max(1, int(2.0 * scale))
    ))
    # Razor-sharp incandescent white-gold core beam + multi-step photographic lens hotspot
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg, W * 0.36 * scale, W * 0.25 * scale, 4.2 * scale, (255, 236, 200, 240), max(1, int(2.2 * scale))
    ))
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg, W * 0.18 * scale, W * 0.14 * scale, 2.2 * scale, (255, 252, 244, 255), max(1, int(1.0 * scale))
    ))
    layer = Image.alpha_composite(layer, draw_ellipse_glow(
        size, cx, cy, W * 0.065 * scale, H * 0.032 * scale, angle_deg, (255, 168, 92, 165), max(2, int(20 * scale))
    ))
    layer = Image.alpha_composite(layer, draw_ellipse_glow(
        size, cx, cy, W * 0.024 * scale, H * 0.012 * scale, angle_deg, (255, 250, 236, 245), max(2, int(11 * scale))
    ))
    return layer


def build_bottom_right_slash(size, cx, cy, angle_deg=-15.8):
    W, H = size
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    layer = Image.alpha_composite(layer, draw_ellipse_glow(
        size, cx, cy, W * 0.22, H * 0.10, angle_deg, (215, 28, 12, 150), 30
    ))
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg, W * 0.42, W * 0.34, 22, (225, 32, 14, 170), 16
    ))
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg, W * 0.39, W * 0.32, 7.0, (255, 102, 46, 235), 4.5
    ))
    # Forked split crimson strand toward right edge
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg + 2.3, W * 0.26, W * 0.32, 2.6, (240, 52, 20, 195), 1.6
    ))
    layer = Image.alpha_composite(layer, draw_tapered_beam(
        size, cx, cy, angle_deg, W * 0.20, W * 0.18, 2.2, (255, 244, 222, 250), 1.2
    ))
    layer = Image.alpha_composite(layer, draw_ellipse_glow(
        size, cx, cy, W * 0.06, H * 0.026, angle_deg, (255, 165, 92, 165), 14
    ))
    layer = Image.alpha_composite(layer, draw_ellipse_glow(
        size, cx, cy, W * 0.022, H * 0.010, angle_deg, (255, 250, 236, 240), 8
    ))
    return layer


# Tight letter polygons in 1410x585 crop units
FIGHT = [
    (138, 128), (345, 114), (460, 105), (640, 100), (668, 112), (760, 96),
    (1010, 76), (1408, 24), (1408, 96), (1100, 140), (1030, 150), (1012, 316),
    (900, 326), (850, 336), (670, 370), (600, 388), (470, 402), (345, 418),
    (250, 458), (138, 515)
]
FILM = [
    (505, 428), (700, 408), (855, 384), (1035, 358), (1215, 338),
    (1250, 395), (1245, 520), (650, 565), (500, 545)
]
# Red-slash seam exclusion corridor in 1410x585 units (removes orange/white slash hotspot smear)
SLASH_EXCLUDE = [
    (680, 325), (1240, 250), (1240, 355), (680, 415)
]
# Narrow seam corridor for suppressing any red-slash residue touching letter boundaries
SEAM_CORRIDOR = [
    (460, 370), (1120, 260), (1140, 345), (470, 445)
]

# ---------------------------------------------------------------------------
# 1. Load sources and compute redness map
# ---------------------------------------------------------------------------
edge_l = Image.open(EDGE_SRC).convert('L').resize(S, Image.LANCZOS)
tex_l = Image.open(TEX_SRC).convert('L').resize(S, Image.LANCZOS)
cover_full = Image.open(COVER_SRC).convert('RGB')
cover_crop = cover_full.crop(COVER_LOGO_BOX).resize(S, Image.LANCZOS)

cr, cg, cb = cover_crop.split()
red_excess = ImageChops.subtract(cr, ImageChops.lighter(cg, cb))

# ---------------------------------------------------------------------------
# 2. High-contrast weathered metallic FIGHT & TO FILM layers (2820x1170 RGBA)
# ---------------------------------------------------------------------------
edge = edge_l.point(ramp(34, 62))

# Suppress red-slash bleed inside the narrow seam corridor only
seam_red = ImageChops.multiply(
    red_excess.point(ramp(42, 74)),
    poly(SEAM_CORRIDOR, 4.0)
)
edge_clean = ImageChops.multiply(edge, ImageChops.invert(seam_red))

# Rich distressed concrete/steel surface: 80% photo-SR texture + 20% anime-SR clarity
base_tex = Image.blend(tex_l, edge_l, 0.20)
sharp_tex = base_tex.filter(ImageFilter.UnsharpMask(radius=1.5, percent=115, threshold=2))

# Subtle fine high-frequency brushed/gritty micro-grain
grain = Image.effect_noise((S[0] // 2, S[1]), 24).resize(S, Image.BILINEAR)
tex = Image.blend(sharp_tex, ImageChops.overlay(sharp_tex, grain), 0.13)

# Contrast-preserving curve: keep deep dark charcoal cracks (~14) and bright silver highlights (255)
tex_rgb_l = tex.point(lambda v: max(14, min(255, int(((v / 255.0) ** 1.12) * 260))))
# Lift ONLY semi-transparent outer anti-aliased fringe pixels (alpha < 210) so dark halos never appear
edge_lift = tex.point(lambda v: min(255, max(95, int(40 + v * 0.88))))
core_mask = edge_clean.point(lambda a: 255 if a >= 210 else 0)
final_l = Image.composite(tex_rgb_l, edge_lift, core_mask)

# Authentic weathered neutral-silver steel tint (not pale icy blue)
steel = Image.merge('RGB', (
    final_l.point(lambda v: int(v * 0.99)),
    final_l.point(lambda v: int(v * 0.995)),
    final_l
))

layers = {}
for P, name in ((FIGHT, 'logo-fight'), (FILM, 'logo-tofilm')):
    alpha = ImageChops.multiply(edge_clean, poly(P, 0.5))
    im = steel.convert('RGBA')
    im.putalpha(alpha)
    out = f'public/img/{name}.webp'
    im.save(out, lossless=True, quality=100, method=6)
    if os.path.getsize(out) > 320_000:
        im.save(out, quality=96, alpha_quality=100, method=6)
    layers[name] = im
    print(f'Saved {out}: {im.size}, {os.path.getsize(out)} bytes, bbox={alpha.getbbox()}')

# ---------------------------------------------------------------------------
# 3. Authentic flying metallic shards + fine white dust spray (logo-shards.webp)
# ---------------------------------------------------------------------------
outside_letters = ImageChops.invert(ImageChops.lighter(poly(FIGHT, 0.8), poly(FILM, 0.8)))
not_red = red_excess.point(lambda v: 0 if v > 34 else 255).filter(ImageFilter.GaussianBlur(2.0))
not_slash_core = ImageChops.invert(poly(SLASH_EXCLUDE, 3.0))

shard_alpha = ImageChops.multiply(
    ImageChops.multiply(edge_l.point(ramp(42, 78)), outside_letters),
    ImageChops.multiply(not_red, not_slash_core)
)

# Add subtle seeded fine white/silver shattered dust spray & tiny splinters
# concentrated off the left edge of F and outer edges of FIGHT (matching original)
rng_s = random.Random(42)
dust_mask = Image.new('L', S, 0)
dd = ImageDraw.Draw(dust_mask)

# Left of F radial dust burst (1410x585 coords -> scaled by K=2), jittered origin to avoid vertical seam
for _ in range(260):
    dist = abs(rng_s.gauss(0, 44))
    if dist > 135:
        continue
    base_x = 152 + rng_s.uniform(-14, 14)
    x = (base_x - dist) * K
    y = rng_s.uniform(118, 498) * K
    if x < 24 or y < 24 or y > S[1] - 24:
        continue
    fade = max(0.0, 1.0 - dist / 138.0)
    a = int(rng_s.uniform(65, 210) * (fade ** 0.8))
    r = rng_s.uniform(0.7, 2.1) * (0.55 + 0.65 * fade)
    if rng_s.random() < 0.28:
        ang = math.atan2(y - 310 * K, x - 260 * K) + rng_s.uniform(-0.24, 0.24)
        ln = rng_s.uniform(6, 20) * (0.5 + 0.6 * fade)
        w = rng_s.uniform(0.8, 2.0)
        cx0, cy0 = x, y
        dx, dy = math.cos(ang), math.sin(ang)
        nx, ny = -dy, dx
        dd.polygon([
            (cx0 - dx * ln * 0.5, cy0 - dy * ln * 0.5),
            (cx0 + nx * w, cy0 + ny * w),
            (cx0 + dx * ln * 0.5, cy0 + dy * ln * 0.5),
            (cx0 - nx * w * 0.7, cy0 - ny * w * 0.7),
        ], fill=a)
    else:
        dd.ellipse((x - r, y - r, x + r, y + r), fill=a)

# Sparse crisp micro-flecks around top & right edges of FIGHT
for _ in range(70):
    zone = rng_s.random()
    if zone < 0.55:
        x = rng_s.uniform(180, 1120) * K
        y = rng_s.uniform(35, 115) * K
    else:
        x = rng_s.uniform(1020, 1210) * K
        y = rng_s.uniform(135, 275) * K
    a = int(rng_s.uniform(65, 180))
    r = rng_s.uniform(0.7, 1.8)
    dd.ellipse((x - r, y - r, x + r, y + r), fill=a)

# Ensure procedural dust stays strictly outside letters and slash corridor
dust_mask = ImageChops.multiply(dust_mask, ImageChops.multiply(outside_letters, not_slash_core))
shard_alpha = ImageChops.lighter(shard_alpha, dust_mask)

# Bright metallic silver for shards so small splinters read crisply over dark wall
shard_rgb_l = final_l.point(lambda v: min(255, max(165, int(110 + v * 0.62))))
shard_rgb = Image.merge('RGB', (
    shard_rgb_l.point(lambda v: int(v * 0.99)),
    shard_rgb_l.point(lambda v: int(v * 0.995)),
    shard_rgb_l
))
shards_im = shard_rgb.convert('RGBA')
shards_im.putalpha(shard_alpha)
shards_im.save('public/img/logo-shards.webp', quality=95, alpha_quality=100, method=6)
layers['logo-shards'] = shards_im
print(f'Saved public/img/logo-shards.webp: {shards_im.size}, {os.path.getsize("public/img/logo-shards.webp")} bytes, bbox={shard_alpha.getbbox()}')

# ---------------------------------------------------------------------------
# 4. Authentic crimson smoke & blood-ember splatter cloud (logo-crimson.webp, 1770x900)
# ---------------------------------------------------------------------------
crim_crop = cover_full.crop(COVER_CRIM_BOX).resize(CRIM_S, Image.LANCZOS)
ccr, ccg, ccb = crim_crop.split()
red_map = ImageChops.subtract(ccr, ImageChops.lighter(ccg, ccb))

# Suppress ONLY the straight narrow linear core of the main slash in 1770x900
# Main hotspot (386, 188) relative to (10, 25) -> (376, 163) -> 3x = (1128, 489)
slash_core_band = Image.new('L', CRIM_S, 0)
ang_c = math.radians(-9.8)
dx_c, dy_c = math.cos(ang_c), math.sin(ang_c)
nx_c, ny_c = -dy_c, dx_c
# Suppress core from x ~ 480 (under G/I) to far right x = 1850, leaving bottom-left organic flame trail intact!
bx0, by0 = 1128 - dx_c * 660, 489 - dy_c * 660
bx1, by1 = 1128 + dx_c * 760, 489 + dy_c * 760
hw = 28
ImageDraw.Draw(slash_core_band).polygon([
    (bx0 + nx_c * hw, by0 + ny_c * hw),
    (bx1 + nx_c * hw, by1 + ny_c * hw),
    (bx1 - nx_c * hw, by1 - ny_c * hw),
    (bx0 - nx_c * hw, by0 - ny_c * hw),
], fill=215)
slash_core_band = slash_core_band.filter(ImageFilter.GaussianBlur(18))

red_organic = ImageChops.multiply(red_map, ImageChops.invert(slash_core_band))
red_boost = red_organic.point(lambda v: max(0, min(255, int((max(0, v - 8) / 128.0) ** 0.78 * 255))))
# Modulate with organic cloudy smoke turbulence so the crimson aura reads as billowing dark-red mist & streaks
cloud_a = Image.effect_noise((110, 56), 90).resize(CRIM_S, Image.BICUBIC).filter(ImageFilter.GaussianBlur(10))
cloud_b = Image.effect_noise((280, 142), 80).resize(CRIM_S, Image.BICUBIC).filter(ImageFilter.GaussianBlur(3.5))
cloud_tex = Image.blend(cloud_a, cloud_b, 0.45).point(lambda v: max(75, min(255, int(65 + v * 0.85))))

smoke_broad = red_boost.filter(ImageFilter.GaussianBlur(22))
smoke_mid = ImageChops.multiply(red_boost.filter(ImageFilter.GaussianBlur(6.0)), cloud_tex)
smoke_l = ImageChops.lighter(smoke_broad.point(lambda v: int(v * 0.95)), smoke_mid.point(lambda v: int(v * 0.88)))

# Fine cinematic ragged crimson streaks & tiny pinpoint ember flecks (NO large polka dots!)
rng_c = random.Random(77)
splat_mid = Image.new('L', CRIM_S, 0)
splat_hot = Image.new('L', CRIM_S, 0)
dm = ImageDraw.Draw(splat_mid)
dh = ImageDraw.Draw(splat_hot)

zones = [
    (510, 240, 220, 95, 145, -18),   # Top-left behind F / I
    (1320, 395, 210, 110, 165, -10), # Right of T / below filmstrip
    (360, 665, 225, 95, 130, -22),   # Bottom-left fiery smeared crimson trail under F
    (890, 490, 240, 80, 70, -10),    # Subtle ember flecks flanking central fracture
]
for zcx, zcy, zrx, zry, count, zang in zones:
    rad = math.radians(zang)
    ca, sa = math.cos(rad), math.sin(rad)
    for _ in range(count):
        lx = rng_c.gauss(0, zrx * 0.45)
        ly = rng_c.gauss(0, zry * 0.45)
        x = zcx + lx * ca - ly * sa
        y = zcy + lx * sa + ly * ca
        if x < 55 or x > CRIM_S[0] - 55 or y < 55 or y > CRIM_S[1] - 55:
            continue
        if rng_c.random() < 0.65:
            # Fine ragged crimson smoke / spark streak
            a2 = rad + rng_c.uniform(-0.42, 0.42)
            ln = rng_c.uniform(8, 30)
            w = rng_c.uniform(0.9, 2.6)
            dx2, dy2 = math.cos(a2), math.sin(a2)
            nx2, ny2 = -dy2, dx2
            val = int(rng_c.uniform(70, 185))
            dm.polygon([
                (x - dx2 * ln * 0.5, y - dy2 * ln * 0.5),
                (x + nx2 * w, y + ny2 * w),
                (x + dx2 * ln * 0.5, y + dy2 * ln * 0.5),
                (x - nx2 * w, y - ny2 * w),
            ], fill=val)
        else:
            # Tiny pinpoint crimson/orange ember speck
            r = rng_c.uniform(0.8, 2.7)
            dm.ellipse((x - r, y - r, x + r, y + r), fill=int(rng_c.uniform(95, 215)))
        if rng_c.random() < 0.25:
            hr = rng_c.uniform(0.7, 1.9)
            dh.ellipse((x - hr, y - hr, x + hr, y + hr), fill=int(rng_c.uniform(165, 255)))

splat_mid_soft = splat_mid.filter(ImageFilter.GaussianBlur(1.8))
splat_hot_soft = splat_hot.filter(ImageFilter.GaussianBlur(0.8))

# Edge vignette feather so alpha reaches strictly 0 well before all 4 canvas edges
edge_vig = Image.new('L', CRIM_S, 0)
ImageDraw.Draw(edge_vig).ellipse((55, 45, CRIM_S[0] - 55, CRIM_S[1] - 45), fill=255)
edge_vig = edge_vig.filter(ImageFilter.GaussianBlur(58))

crim_total = ImageChops.lighter(smoke_l, splat_mid_soft.point(lambda v: int(v * 0.75)))
crim_total = ImageChops.lighter(crim_total, splat_hot_soft)
crim_alpha = ImageChops.multiply(crim_total, edge_vig)

# Rich dark blood-crimson -> vivid crimson -> glowing orange-red hot specks
hot_mask = ImageChops.multiply(splat_hot_soft, edge_vig)
cr_out = crim_alpha.point(lambda v: min(255, int(115 + v * 0.55)))
cg_out = ImageChops.lighter(
    crim_alpha.point(lambda v: min(255, int((v / 255.0) ** 2.2 * 65))),
    hot_mask.point(lambda v: int(v * 0.52))
)
cb_out = ImageChops.lighter(
    crim_alpha.point(lambda v: min(255, int((v / 255.0) ** 3.0 * 24))),
    hot_mask.point(lambda v: int(v * 0.16))
)
crimson_im = Image.merge('RGBA', (cr_out, cg_out, cb_out, crim_alpha))
crimson_im.save('public/img/logo-crimson.webp', quality=92, alpha_quality=100, method=6)
print(f'Saved public/img/logo-crimson.webp: {crimson_im.size}, {os.path.getsize("public/img/logo-crimson.webp")} bytes')

# ---------------------------------------------------------------------------
# 5. Gritty dark scratched-concrete / film-grunge hero wall (1920x1080 RGB)
# ---------------------------------------------------------------------------
# Multi-octave monochrome grunge concrete texture (neutral charcoal, NO blue fog)
n_coarse = Image.effect_noise((120, 68), 64).resize(WALL_S, Image.BICUBIC).filter(ImageFilter.GaussianBlur(14))
n_mid = Image.effect_noise((320, 180), 58).resize(WALL_S, Image.BICUBIC).filter(ImageFilter.GaussianBlur(3.2))
n_fine = Image.effect_noise((960, 540), 46).resize(WALL_S, Image.BILINEAR)
n_grain = Image.effect_noise(WALL_S, 28)

wall_l = Image.blend(n_coarse, n_mid, 0.48)
wall_l = Image.blend(wall_l, n_fine, 0.34)
wall_l = Image.blend(wall_l, n_grain, 0.18)

# Remap to dark gritty charcoal concrete range (#07080a .. #2c2f34)
wall_l = wall_l.point(lambda v: max(5, min(62, int(((v / 255.0) ** 1.45) * 68))))

# Layer subtle distressed surface scratches, fine dark cracks, and film dust specks
rng_w = random.Random(101)
scratch_bright = Image.new('L', WALL_S, 0)
scratch_dark = Image.new('L', WALL_S, 255)
sb = ImageDraw.Draw(scratch_bright)
sd = ImageDraw.Draw(scratch_dark)

# Subtle fine diagonal & organic hairline scratches
for _ in range(110):
    x0 = rng_w.uniform(0, WALL_S[0])
    y0 = rng_w.uniform(0, WALL_S[1])
    ang = rng_w.uniform(-0.85, 0.45)
    ln = rng_w.uniform(35, 240)
    x1 = x0 + math.cos(ang) * ln
    y1 = y0 + math.sin(ang) * ln
    sb.line((x0, y0, x1, y1), fill=int(rng_w.uniform(10, 34)), width=1)

# Subtle organic dark stone cracks
for _ in range(45):
    x, y = rng_w.uniform(100, WALL_S[0] - 100), rng_w.uniform(80, WALL_S[1] - 80)
    pts = [(x, y)]
    ang = rng_w.uniform(0, math.tau)
    for _step in range(rng_w.randint(4, 9)):
        ang += rng_w.uniform(-0.55, 0.55)
        step = rng_w.uniform(18, 52)
        x += math.cos(ang) * step
        y += math.sin(ang) * step
        pts.append((x, y))
    sd.line(pts, fill=int(rng_w.uniform(140, 210)), width=rng_w.randint(1, 2))

# Fine distressed dust specks scattered in mid-region
for _ in range(480):
    x = rng_w.uniform(80, WALL_S[0] - 80)
    y = rng_w.uniform(60, WALL_S[1] - 60)
    r = rng_w.uniform(0.6, 1.8)
    sb.ellipse((x - r, y - r, x + r, y + r), fill=int(rng_w.uniform(18, 65)))

scratch_bright = scratch_bright.filter(ImageFilter.GaussianBlur(0.5))
scratch_dark = scratch_dark.filter(ImageFilter.GaussianBlur(0.8))

wall_l = ImageChops.add(ImageChops.multiply(wall_l, scratch_dark), scratch_bright)

# Dramatic cinema-poster vignette: rich gritty charcoal around center & lower-right, pitch dark corners
vig = Image.new('L', WALL_S, 42)
vd = ImageDraw.Draw(vig)
vd.ellipse((240, 70, 1680, 920), fill=255)
vd.ellipse((1020, 640, 1980, 1180), fill=205)  # Subtle lit grit around bottom-right laser flare
vig = vig.filter(ImageFilter.GaussianBlur(195))

wall_l = ImageChops.multiply(wall_l, vig)
# Deep neutral-charcoal filmic tint (slight cool ash, never bright blue)
wall_rgb = Image.merge('RGB', (
    wall_l.point(lambda v: max(3, int(v * 0.96))),
    wall_l.point(lambda v: max(4, int(v * 0.98))),
    wall_l.point(lambda v: max(5, min(255, int(v * 1.02)))),
))
wall_rgb.save('public/img/hero-wall.webp', quality=86, method=6)
print(f'Saved public/img/hero-wall.webp: {wall_rgb.size}, {os.path.getsize("public/img/hero-wall.webp")} bytes')

# ---------------------------------------------------------------------------
# 6. Upgraded navbar/footer logo.webp (1200x498 RGBA)
# ---------------------------------------------------------------------------
# Align inner (70,75,540,270) region of logo-crimson.webp -> (180,150,1590,735) in 1770x900
crim_inner = crimson_im.crop((180, 150, 1590, 735)).resize(S, Image.LANCZOS)
# Tone crimson aura slightly for clean small-size readability
crim_inner_a = crim_inner.getchannel('A').point(lambda v: int(v * 0.68))
crim_inner.putalpha(crim_inner_a)

combined = Image.new('RGBA', S, (0, 0, 0, 0))
combined = Image.alpha_composite(combined, crim_inner)
combined = Image.alpha_composite(combined, layers['logo-fight'])
combined = Image.alpha_composite(combined, layers['logo-tofilm'])
combined = Image.alpha_composite(combined, layers['logo-shards'])

# Primary multi-filament crimson-orange-white slash ON TOP with screen brightening
primary_slash_logo = build_primary_slash(S, S[0] * 0.6723, S[1] * 0.5795, angle_deg=-9.8, scale=1.0)
combined = screen_rgba_on_rgba(combined, primary_slash_logo)

logo_small = combined.resize((1200, 498), Image.LANCZOS)
logo_small.save('public/img/logo.webp', quality=96, alpha_quality=100, method=6)
print(f'Saved public/img/logo.webp: {logo_small.size}, {os.path.getsize("public/img/logo.webp")} bytes')

# ---------------------------------------------------------------------------
# 7. Upgraded OpenGraph og.jpg (1200x630 RGB) — full original poster look
# ---------------------------------------------------------------------------
OG_S = (1200, 630)
og = wall_rgb.resize(OG_S, Image.LANCZOS)

# Slight extra outer darkness vignette for OG card contrast
og_vig = Image.new('L', OG_S, 115)
ImageDraw.Draw(og_vig).ellipse((90, 30, 1110, 590), fill=255)
og_vig = og_vig.filter(ImageFilter.GaussianBlur(115))
og = ImageChops.multiply(og, Image.merge('RGB', (og_vig, og_vig, og_vig)))

# Place logo centered slightly above vertical middle (exact proportions of original cover)
logo_w = 920
logo_h = int(round(logo_w * S[1] / S[0]))  # ~382
logo_x = (OG_S[0] - logo_w) // 2
logo_y = 94

# Screen-blend expanded crimson splatter cloud behind logo
crim_w = int(round(logo_w * (590.0 / 470.0)))
crim_h = int(round(logo_h * (300.0 / 195.0)))
crim_x = int(round(logo_x - logo_w * (60.0 / 470.0)))
crim_y = int(round(logo_y - logo_h * (50.0 / 195.0)))
og_crim = crimson_im.resize((crim_w, crim_h), Image.LANCZOS)
og = screen_rgba_on_rgb(og, og_crim, (crim_x, crim_y))

# Composite crisp steel letters + shards
og_rgba = og.convert('RGBA')
for key in ('logo-fight', 'logo-tofilm', 'logo-shards'):
    part = layers[key].resize((logo_w, logo_h), Image.LANCZOS)
    og_rgba.alpha_composite(part, (logo_x, logo_y))
og = og_rgba.convert('RGB')

# Screen-blend primary multi-filament crimson energy slash ON TOP (extends smoothly past logo edges)
slash_cx = logo_x + logo_w * 0.6723
slash_cy = logo_y + logo_h * 0.5795
og_main_slash = build_primary_slash(OG_S, slash_cx, slash_cy, angle_deg=-9.8, scale=0.82)
og = screen_rgba_on_rgb(og, og_main_slash)

# Render crisp metallic silver "ACTION • STUNT • PRODUCTION" below TO FILM
font_path = None
for cand in (
    r'C:\Windows\Fonts\bahnschrift.ttf',
    r'C:\Windows\Fonts\segoeuib.ttf',
    r'C:\Windows\Fonts\arialbd.ttf',
):
    if os.path.exists(cand):
        font_path = cand
        break

subtitle_text = 'ACTION  •  STUNT  •  PRODUCTION'
font = ImageFont.truetype(font_path, 22) if font_path else ImageFont.load_default()
tracking = 4.2
widths = [font.getlength(ch) for ch in subtitle_text]
total_tw = sum(widths) + tracking * (len(subtitle_text) - 1)
tx = (OG_S[0] - total_tw) / 2.0
ty = logo_y + logo_h + 14

sub_mask = Image.new('L', OG_S, 0)
sd_txt = ImageDraw.Draw(sub_mask)
cur_x = tx
for ch, cw in zip(subtitle_text, widths):
    sd_txt.text((cur_x, ty), ch, font=font, fill=255)
    cur_x += cw + tracking

# Subtle dark shadow + metallic vertical gradient fill
sub_shadow = sub_mask.filter(ImageFilter.GaussianBlur(4))
og_rgba = og.convert('RGBA')
sh_layer = Image.new('RGBA', OG_S, (0, 0, 0, 0))
sh_layer.putalpha(sub_shadow.point(lambda v: int(v * 0.85)))
og_rgba.alpha_composite(sh_layer, (0, 2))

grad_band = Image.new('RGB', OG_S, (215, 222, 228))
gd = ImageDraw.Draw(grad_band)
for row in range(int(ty), min(OG_S[1], int(ty) + 32)):
    t = max(0.0, min(1.0, (row - ty) / 24.0))
    val = int(244 - t * 88)
    gd.line((0, row, OG_S[0], row), fill=(val, int(val * 1.005), min(255, int(val * 1.02))))
sub_im = grad_band.convert('RGBA')
sub_im.putalpha(sub_mask)
og_rgba.alpha_composite(sub_im)
og = og_rgba.convert('RGB')

# Screen-blend second diagonal crimson laser flare across bottom-right corner
og_br_slash = build_bottom_right_slash(OG_S, OG_S[0] * 0.76, OG_S[1] * 0.885, angle_deg=-15.8)
og = screen_rgba_on_rgb(og, og_br_slash)

# Subtle glowing crimson-orange floating ember specks across the dark field
rng_e = random.Random(202)
ember_ov = Image.new('RGBA', OG_S, (0, 0, 0, 0))
ed = ImageDraw.Draw(ember_ov)
for _ in range(55):
    ex = rng_e.uniform(60, OG_S[0] - 60)
    ey = rng_e.uniform(40, OG_S[1] - 40)
    er = rng_e.uniform(1.0, 2.8)
    ea = int(rng_e.uniform(90, 210))
    ed.ellipse((ex - er * 2.2, ey - er * 2.2, ex + er * 2.2, ey + er * 2.2), fill=(232, 42, 16, ea // 3))
    ed.ellipse((ex - er, ey - er, ex + er, ey + er), fill=(255, 138, 62, ea))
ember_ov = ember_ov.filter(ImageFilter.GaussianBlur(0.8))
og = screen_rgba_on_rgb(og, ember_ov)

og.save('public/img/og.jpg', quality=92, optimize=True)
print(f'Saved public/img/og.jpg: {og.size}, {os.path.getsize("public/img/og.jpg")} bytes')
