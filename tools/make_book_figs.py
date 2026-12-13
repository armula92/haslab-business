"""책 본문 도식(happy-space-book/layout/assets/figs/*.svg)을 사이트의 검정 바탕에 맞춘 어두운 판으로 바꿔 images/figs/에 둔다.
색상(hue)과 채도는 그대로 두고 명도만 뒤집는다(흰 바탕 → #121214, 진녹색 글자 → 밝은 녹색, 옅은 녹색 면 → 어두운 녹색 면).
실행: python3 tools/make_book_figs.py
"""
import colorsys, re
from pathlib import Path
SRC = Path.home()/'Documents/armula/happy-space-book/layout/assets/figs'
OUT = Path(__file__).resolve().parent.parent/'images'/'figs'
FIXED = {'#FFFFFF': '#121214', '#FFF': '#121214', '#F3F3F5': '#1C1C1F', '#F5F5F7': '#1C1C1F'}
LO, HI = 0.075, 0.90   # 바뀐 명도의 범위: 가장 어두운 것은 사이트 바탕 근처, 가장 밝은 것은 본문 글자 근처

def flip(hexc):
    h = hexc.upper()
    if h in FIXED: return FIXED[h]
    if len(h) == 4: h = '#' + ''.join(c*2 for c in h[1:])
    r, g, b = (int(h[i:i+2], 16)/255 for i in (1, 3, 5))
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    l2 = LO + (1 - l)*(HI - LO)
    if l2 > 0.45: s = min(s, 0.42)   # 밝아진 녹색이 형광처럼 튀지 않게 사이트 강조색(#74C468) 채도에 맞춤
    r, g, b = colorsys.hls_to_rgb(hh, l2, s)
    return '#%02X%02X%02X' % tuple(round(v*255) for v in (r, g, b))

OUT.mkdir(parents=True, exist_ok=True)
for f in sorted(SRC.glob('*.svg')):
    s = f.read_text()
    s = re.sub(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b(?![0-9A-Fa-f])', lambda m: flip(m.group(0)), s)
    s = re.sub(r'(fill|stroke)="(white|#fff)"', lambda m: f'{m.group(1)}="#121214"', s, flags=re.I)
    (OUT/f.name).write_text(s)
    print(f.name)
