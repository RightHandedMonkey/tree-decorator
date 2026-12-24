"""Draws the Steam library artwork (capsule, wide capsule, hero, logo, icon) into steam/art/.

Uses the game's own tree image; everything else is drawn here. Run: python3 steam/make_art.py
macOS only (Snell Roundhand font). Needs Pillow.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "steam" / "art"
FONT = "/System/Library/Fonts/Supplemental/SnellRoundhand.ttc"
K = 3  # the 800x600 tree image is decorated at 3x
COLORS = [(214, 32, 48), (245, 180, 40), (40, 120, 220), (170, 60, 190), (235, 235, 245), (240, 110, 40)]


def glow(layer, xy, r, color, alpha):
    x, y = xy
    g = Image.new("L", (int(r * 4), int(r * 4)), 0)
    ImageDraw.Draw(g).ellipse([r, r, 3 * r, 3 * r], fill=alpha)
    g = g.filter(ImageFilter.GaussianBlur(r * 0.5))
    layer.alpha_composite(Image.merge("RGBA", [Image.new("L", g.size, c) for c in color] + [g]),
                          (max(0, int(x - 2 * r)), max(0, int(y - 2 * r))))


def bauble(img, x, y, r, color):
    size = int(r * 2 + 4)
    b = Image.new("RGBA", (size, size))
    d = ImageDraw.Draw(b)
    for i in range(int(r), 0, -1):  # shade toward an off-center highlight
        t = 1 - i / r
        c = tuple(int(v * (0.45 + 0.6 * t) + 70 * t ** 3) for v in color)
        o = (r - i) * 0.35
        d.ellipse([r + 2 - i - o, r + 2 - i - o, r + 2 + i - o, r + 2 + i - o], fill=tuple(min(255, v) for v in c))
    d.ellipse([r * .5, r * .42, r * .85, r * .72], fill=(255, 255, 255, 210))
    cap = ImageDraw.Draw(img)
    cap.rounded_rectangle([x - r * .28, y - r * 1.25, x + r * .28, y - r * .85], r * .1, fill=(225, 180, 80))
    img.alpha_composite(b, (int(x - r - 2), int(y - r - 2)))


def star(img, x, y, r):
    glow(img, (x, y), r * 1.6, (255, 220, 110), 170)
    pts = [(x + math.sin(i * math.pi / 5) * (r if i % 2 == 0 else r * .45),
            y - math.cos(i * math.pi / 5) * (r if i % 2 == 0 else r * .45)) for i in range(10)]
    d = ImageDraw.Draw(img)
    for i in range(10):  # faceted
        d.polygon([(x, y), pts[i], pts[(i + 1) % 10]], fill=(255, 226, 120) if i % 2 else (240, 178, 50))


def garland(img, x0, y0, x1, y1, sag, bead):
    d = ImageDraw.Draw(img)
    n = int(math.hypot(x1 - x0, y1 - y0) / (bead * 1.5))
    for i in range(n + 1):
        t = i / n
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)
        d.ellipse([x - bead, y - bead, x + bead, y + bead], fill=(176, 120, 28))
        d.ellipse([x - bead * .8, y - bead * .9, x + bead * .5, y + bead * .4], fill=(255, 218, 110))


def decorated_trees():
    src = Image.open(ROOT / "public/assets/TreeDecoratorBack.png").convert("RGBA")
    img = src.resize((src.width * K, src.height * K), Image.LANCZOS)
    # (apex x, apex y, bottom y, half width at the bottom)
    rnd = random.Random(4)
    for ax, ay, by, hw, s in ((173, 154, 480, 108, .8), (625, 154, 480, 108, .8), (405, 110, 505, 140, 1)):
        clip = img.getchannel("A")
        deco = Image.new("RGBA", img.size)
        for f0, f1, left, right in ((.30, .40, 1.3, 1.2), (.56, .66, 1.25, 1.12), (.80, .90, 1.02, .98)):
            y0, y1 = ay + (by - ay) * f0, ay + (by - ay) * f1
            garland(deco, (ax - hw * f0 * left) * K, y0 * K, (ax + hw * f1 * right) * K, y1 * K, 14 * K * s, 2.6 * K * s)
        deco.putalpha(ImageChops.multiply(deco.getchannel("A"), clip))
        img.alpha_composite(deco)
        n = 0
        for f, xs in ((.24, (0,)), (.45, (-.45, .35)), (.52, (0,)), (.72, (-.6, -.12, .45)), (.93, (-.68, -.28, .18, .62))):
            for u in xs:
                bauble(img, (ax + u * hw * f + rnd.uniform(-3, 3)) * K, (ay + (by - ay) * f) * K,
                       8.5 * K * s, COLORS[(n + int(ax)) % len(COLORS)])
                n += 1
        star(img, ax * K, (ay - 2) * K, 21 * K * s)
    return img


def background(w, h, seed=1, cx=.5, cy=.45):
    small = Image.new("RGB", (160, 160))
    px = small.load()
    for j in range(160):
        for i in range(160):
            t = min(1, math.hypot(i / 160 - cx, j / 160 - cy) / .75)
            px[i, j] = tuple(int(a + (b - a) * t) for a, b in zip((206, 34, 40), (74, 6, 18)))
    img = small.resize((w, h), Image.BICUBIC).convert("RGBA")
    rnd, m = random.Random(seed), min(w, h)
    for _ in range(26):  # soft lights
        r = rnd.uniform(.02, .06) * m
        glow(img, (rnd.uniform(0, w - 2 * r), rnd.uniform(0, h * .8)), r, rnd.choice([(255, 200, 110), (255, 120, 90), (255, 235, 200)]), rnd.randint(25, 70))
    return img


def snow(img, seed=2):
    w, h = img.size
    m, rnd = min(w, h), random.Random(seed)
    lay = Image.new("RGBA", img.size, (255, 255, 255, 0))
    d = ImageDraw.Draw(lay)
    for _ in range(int(130 * w * h / (m * m))):
        x, y, r = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(.0015, .0055) * m
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, rnd.randint(90, 220)))
    img.alpha_composite(lay.filter(ImageFilter.GaussianBlur(m * .0008)))


def ground(img, top):
    w, h = img.size
    lay = Image.new("RGBA", img.size)
    d = ImageDraw.Draw(lay)
    for off, amp, c in ((0, .018, (205, 218, 238)), (.035, .014, (246, 249, 255))):
        d.polygon([(0, h)] + [(x, h * (top + off + amp * math.sin(x / w * 5 + off * 60))) for x in range(0, w + 8, 8)] + [(w, h)], fill=c)
    img.alpha_composite(lay)


def place_trees(img, trees, center_x, base_y, scale):
    """scale: output pixels per source pixel; base_y: where the center trunk ends."""
    t = trees.resize((int(800 * scale), int(600 * scale)), Image.LANCZOS)
    lay = Image.new("RGBA", img.size)
    lay.paste(t, (int(center_x - 405 * scale), int(base_y - 566 * scale)))
    img.alpha_composite(lay)


def title(lines, size, spacing=.86):
    font = ImageFont.truetype(FONT, size, index=2)  # Black
    pad, step = size // 2, int(size * spacing)
    boxes = [font.getbbox(l) for l in lines]
    w = max(b[2] - b[0] for b in boxes) + 2 * pad
    h = step * (len(lines) - 1) + int(size * 1.3) + 2 * pad
    mask = Image.new("L", (w, h))
    d = ImageDraw.Draw(mask)
    for i, (l, b) in enumerate(zip(lines, boxes)):
        d.text(((w - (b[2] - b[0])) / 2 - b[0], pad + i * step), l, font=font, fill=255)
    out = Image.new("RGBA", (w, h))
    out.paste((40, 0, 8, 255), (0, int(size * .035)), mask.filter(ImageFilter.MaxFilter(max(3, size // 24 | 1))).filter(ImageFilter.GaussianBlur(size * .05)))
    grad = Image.new("RGB", (1, h))
    for y in range(h):
        t = (y % step) / step
        grad.putpixel((0, y), (255, int(240 - 50 * t), int(185 - 105 * t)))
    out.paste(grad.resize((w, h)), (0, 0), mask)
    return out.crop(out.getbbox())


def put_title(img, t, cx, cy, width):
    t = t.resize((int(width), int(t.height * width / t.width)), Image.LANCZOS)
    img.alpha_composite(t, (int(cx - t.width / 2), int(cy - t.height / 2)))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    trees, two, one = decorated_trees(), title(["Tree", "Decorator"], 260), title(["Tree Decorator"], 260)

    cap = background(1200, 1800, cy=.6)
    ground(cap, .88); place_trees(cap, trees, 600, 1680, 2.45); snow(cap)
    put_title(cap, two, 600, 300, 1000)
    cap.resize((600, 900), Image.LANCZOS).convert("RGB").save(OUT / "capsule.png")

    wide = background(1840, 860, cx=.7)
    ground(wide, .86); place_trees(wide, trees, 1290, 810, 1.45); snow(wide)
    put_title(wide, two, 420, 390, 700)
    wide.resize((920, 430), Image.LANCZOS).convert("RGB").save(OUT / "wide.png")

    hero = background(3840, 1240, cx=.68)
    ground(hero, .86); place_trees(hero, trees, 2650, 1170, 2.0); snow(hero)
    hero.resize((1920, 620), Image.LANCZOS).convert("RGB").save(OUT / "hero.png")

    one.resize((1000, int(one.height * 1000 / one.width)), Image.LANCZOS).save(OUT / "logo.png")

    icon = background(1024, 1024)
    ground(icon, .84); place_trees(icon, trees, 512, 985, 2.0); snow(icon)
    mask = Image.new("L", icon.size)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, 1023, 1023], 200, fill=255)
    icon.putalpha(mask)
    icon.resize((256, 256), Image.LANCZOS).save(OUT / "icon.png")


if __name__ == "__main__":
    main()
