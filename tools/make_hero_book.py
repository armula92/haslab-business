"""홈 첫 화면 배경(images/hero-book.jpg, 모바일 images/hero-book-m.jpg)을 만든다.
어두운 실내 벽과 탁자 위 오른쪽에 책 입체 목업(images/book-mockup.webp, tools/make_book_mockup.py)을 세워 두고,
빛(왼쪽 위에서), 탁자에 닿는 그림자와 오른쪽 뒤로 길게 지는 그림자, 탁자에 비치는 옅은 반사를 넣어 실제로 놓인 장면처럼 합성한다.
글이 얹히는 왼쪽과 아래쪽은 어둡게 둔다(사진 위 흰 글자).
실행: /Library/Frameworks/Python.framework/Versions/3.13/bin/python3 tools/make_hero_book.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
BOOK = Image.open(ROOT/'images'/'book-mockup.webp').convert('RGBA')
# 목업에 구워진 밝은 바탕용 그림자(옅은 알파)는 떼어 내고 책 몸체만 쓴다
_a = np.array(BOOK.getchannel('A')).astype(np.float32)
_a = np.clip((_a - 150) / 80, 0, 1) * 255
BOOK.putalpha(Image.fromarray(_a.astype(np.uint8)))
BASE_Y = 1826 / 1857      # 책 아래 모서리(책등 쪽)의 세로 위치 비율
rng = np.random.default_rng(11)


def room(w, h, horizon, light):
    """벽(위)과 탁자(아래). light=(x, y) 비율: 벽에 떨어지는 부드러운 빛의 중심."""
    ys = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    xs = np.linspace(0, 1, w, dtype=np.float32)[None, :] * (w / h)
    lx, ly = light[0] * (w / h), light[1]
    d = np.sqrt((xs - lx) ** 2 + (ys - ly) ** 2)
    glow = np.exp(-(d / 0.55) ** 2)                      # 벽의 빛 웅덩이
    wall = ys < horizon
    t = np.clip((ys - horizon) / (1 - horizon), 0, 1)      # 탁자 앞쪽으로 갈수록 어두움
    tg = np.exp(-(((xs - lx) / 0.75) ** 2 + ((ys - (horizon + .08)) / 0.22) ** 2))
    # 따뜻한 흑연색 벽, 조금 더 밝은 탁자(재질 결)
    wr = 20 + 34 * glow; wg = 20 + 32 * glow; wb = 19 + 27 * glow
    fr = 30 + 40 * tg - 18 * t; fg = 29 + 37 * tg - 17 * t; fb = 27 + 30 * tg - 16 * t
    img = np.zeros((h, w, 3), np.float32)
    img[..., 0] = np.where(wall, wr, fr); img[..., 1] = np.where(wall, wg, fg); img[..., 2] = np.where(wall, wb, fb)
    # 탁자 모서리의 아주 옅은 밝은 선(벽과 만나는 곳)
    edge = np.exp(-((ys - horizon) / 0.0025) ** 2) * (0.35 + 0.65 * tg)
    img += edge[..., None] * 10
    # 탁자 결: 가로로 늘어난 잔결
    grain = rng.normal(0, 1, (h // 6 + 1, w // 40 + 1)).astype(np.float32)
    grain = np.array(Image.fromarray(grain).resize((w, h), Image.BICUBIC))
    img += np.where(wall, 0, grain * 1.1)[..., None]
    img += rng.normal(0, 1.6, (h, w, 1)).astype(np.float32)   # 사진 입자
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')


def place(canvas, cx, base_y, book_h, horizon):
    """책을 cx(가운데 x), base_y(아래 모서리 y)에 높이 book_h로 세운다. 그림자, 반사 포함."""
    W, H = canvas.size
    bw = round(BOOK.width * book_h / BOOK.height)
    bk = BOOK.resize((bw, book_h), Image.LANCZOS)
    x0 = round(cx - bw / 2); y0 = round(base_y - BASE_Y * book_h)
    sil = Image.new('L', (W, H), 0); sil.paste(bk.getchannel('A'), (x0, y0))

    # 오른쪽 뒤로 지는 그림자: 실루엣을 바닥 기준으로 눕혀 기울임(빛은 왼쪽 앞에서, 목업에 구워진 그림자 방향과 같음)
    sy, sx = 0.16, 0.95
    yb = base_y
    coeff = (1, sx / sy, -(sx / sy) * yb, 0, 1 / sy, yb * (1 - 1 / sy))
    cast = sil.transform((W, H), Image.AFFINE, coeff, resample=Image.BILINEAR)
    cast = Image.fromarray((np.array(cast) * (np.arange(H)[:, None] <= yb + 2)).astype(np.uint8))
    near = cast.filter(ImageFilter.GaussianBlur(book_h * 0.012))
    far = cast.filter(ImageFilter.GaussianBlur(book_h * 0.05))
    # 책에서 멀어질수록 흐리고 옅게
    ys = np.arange(H, dtype=np.float32)[:, None]
    fade = np.clip(1 - (yb - ys) / (book_h * sy * 1.1), 0, 1)
    sh = np.array(near, np.float32) * fade * 0.55 + np.array(far, np.float32) * 0.35
    # 바닥에 닿는 접촉 그림자
    contact = Image.new('L', (W, H), 0)
    cpatch = sil.crop((0, 0, W, H)).point(lambda v: 255 if v > 128 else 0)
    cpatch = Image.fromarray((np.array(cpatch) * (np.abs(np.arange(H)[:, None] - yb) < book_h * 0.02)).astype(np.uint8))
    contact = cpatch.filter(ImageFilter.GaussianBlur(book_h * 0.006))
    sh = np.clip(sh + np.array(contact, np.float32) * 0.8, 0, 255)
    dark = Image.new('RGBA', (W, H), (4, 4, 4, 255))
    dark.putalpha(Image.fromarray(sh.astype(np.uint8)))
    canvas = Image.alpha_composite(canvas, dark)

    # 탁자에 비치는 옅은 반사(뒤집어서 아래로, 빨리 사라짐)
    refl = bk.transpose(Image.FLIP_TOP_BOTTOM)
    ra = np.array(refl.getchannel('A'), np.float32)
    rr = np.linspace(1, 0, refl.height, dtype=np.float32)[:, None] ** 6 * 0.10
    refl.putalpha(Image.fromarray((ra * rr).astype(np.uint8)))
    refl = refl.filter(ImageFilter.GaussianBlur(book_h * 0.004))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.paste(refl, (x0, round(base_y - (1 - BASE_Y) * book_h) - 2))
    canvas = Image.alpha_composite(canvas, lay)

    # 책 몸체: 방 조명에 맞춰 조금 어둡게, 빛 쪽(왼쪽 위)은 덜 어둡게
    arr = np.array(bk, np.float32)
    gy = np.linspace(0, 1, book_h, dtype=np.float32)[:, None]; gx = np.linspace(0, 1, bw, dtype=np.float32)[None, :]
    lit = 0.80 + 0.14 * (1 - gy) - 0.06 * gx
    arr[..., :3] *= lit[..., None]
    bk2 = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.paste(bk2, (x0, y0))
    return Image.alpha_composite(canvas, lay)


def vignette(im, strength=0.45):
    W, H = im.size
    ys = np.linspace(-1, 1, H, dtype=np.float32)[:, None]; xs = np.linspace(-1, 1, W, dtype=np.float32)[None, :]
    v = 1 - strength * np.clip((xs ** 2 * .6 + ys ** 2 * .8) - .15, 0, 1)
    arr = np.array(im.convert('RGB'), np.float32) * v[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


# 넓은 화면: 16:9, 책은 오른쪽(가운데 x 78%), 글은 왼쪽 아래. 1024~1920px 화면에서 큰 제목 끝보다 오른쪽에 오도록 맞춤
W, H = 2880, 1620
hz = 0.74
c = room(W, H, hz, (0.78, 0.38))
c = place(c, W * 0.78, H * 0.83, round(H * 0.54), hz)
vignette(c).save(ROOT/'images'/'hero-book.jpg', quality=86, optimize=True, progressive=True)

# 좁은 화면(모바일): 세로, 책은 위쪽(머리 메뉴 아래), 글은 아래 탁자 위
W, H = 1170, 2340
hz = 0.355
c = room(W, H, hz, (0.60, 0.20))
c = place(c, W * 0.60, H * 0.385, round(H * 0.265), hz)
vignette(c, .4).save(ROOT/'images'/'hero-book-m.jpg', quality=86, optimize=True, progressive=True)
print('ok')
