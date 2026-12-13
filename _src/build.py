#!/usr/bin/env python3
"""H.A.S. Design Lab 홈페이지(www.haslab.kr) 빌드.

_src/pages/<이름>.html(쪽 본문)에 공통 머리 메뉴, 바닥, 메타를 씌워 저장소 맨 위에 <이름>.html로 쓴다.
쪽 본문 첫 줄은 설정 주석: <!-- {"title": "...", "nav": "about", "desc": "..."} -->
데이터(data/*.json)는 쪽이 열릴 때 읽으므로, 기록과 레시피를 고칠 때는 다시 빌드하지 않아도 된다.

  python3 _src/build.py
"""
import json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ROOT / "_src" / "pages"
SITE = "H.A.S. Design Lab"
PROGRAM = "행복한 공간 만들기"
LAB = "H.A.S. Design Lab"

NAV = [
    ("lab", "랩 소개", "lab.html", [("철학", "lab.html#philosophy"), ("연구 체계", "lab.html#pillars"), ("H.A.S. Lab의 약속", "lab.html#commitment"),
                                  ("교수 소개", "lab.html#professor"), ("활동", "lab.html#activities"), ("연락처", "lab.html#contact")]),
    ("about", "행복한 공간", "about.html", [("행복한 공간 만들기", "about.html#intro"), ("행복의 네 조건", "about.html#conditions"),
                                          ("사업 구조", "about.html#structure"), ("지키는 원칙", "about.html#principles")]),
    ("research", "연구", "research.html", [("콘텐츠 연구", "research.html#content"), ("공간 원형 연구", "research.html#prototype"),
                                          ("연구와 근거", "evidence.html"), ("실증 사례 60선", "cases.html"),
                                          ("연구업적", "publications.html"), ("주요 프로젝트", "projects.html"),
                                          ("2026 공공디자인 실험실", "lab-plan.html")]),
    ("business", "사업·컨설팅", "business.html", [("공간 컨설팅", "business.html#consulting"), ("현장 실증", "business.html#pilot"),
                                               ("공간 콘텐츠 기획", "business.html#content-plan"), ("진행 절차", "business.html#process"),
                                               ("협업 모델", "business.html#partner"), ("문의", "business.html#contact")]),
    ("toolkit", "툴킷·레시피", "toolkit.html", [("공간 경험 점검", "toolkit.html#check"), ("디자인 팔레트", "toolkit.html#palette"),
                                            ("작게 시험하기", "toolkit.html#measure"), ("현장 기록지", "toolkit.html#notes"),
                                            ("공간디자인 체크리스트", "toolkit.html#checklist"), ("레시피 30선", "recipes.html")]),
    ("library", "책·강의", "book.html", [("책 『디자인으로 행복한 공간 만들기』", "book.html"), ("15주 강의", "learn.html#lecture"),
                                      ("컨설팅 앱 샘플", "learn.html#app"), ("내려받기", "learn.html#downloads")]),
    ("press", "보도자료", "press.html", [("보도 개요", "press.html#release"), ("언론 보도", "press.html#news"),
                                    ("연구실 활동 기사", "press.html#articles")]),
    ("records", "실증·기록", "records.html", [("전체 기록", "records.html#feed"), ("파일럿 기관 모집", "business.html#pilot-call")]),
]

LOGO = '<a href="index.html" class="logo" aria-label="{lab} 홈"><img src="images/logo-white-compact.png" alt="H.A.S. Lab" width="800" height="418"><span>{lab}<small>Happy And Space Design · 호서대학교</small></span></a>'.format(lab=LAB)

LANG = ('<div class="lang" aria-label="언어 선택"><a class="lang-ko" href="?lang=ko" title="한국어">KO</a>'
        '<a class="lang-en" href="?lang=en" title="English (Google Translate)" lang="en">EN</a>'
        '<a class="lang-zh" href="?lang=zh" title="中文 (Google 翻译)" lang="zh">中</a></div>')


def header(cur):
    items = []
    for key, name, href, subs in NAV:
        cur_attr = ' aria-current="page"' if key == cur else ""
        sub = "".join(f'<li><a href="{h}">{n}</a></li>' for n, h in subs)
        items.append(f'<li><a href="{href}"{cur_attr}>{name}</a><ul class="sub">{sub}</ul></li>')
    mobile = "".join(
        f'<details{" open" if key == cur else ""}><summary>{name}</summary>' + "".join(f'<a href="{h}">{n}</a>' for n, h in subs) + "</details>"
        for key, name, href, subs in NAV)
    return f'''<header class="site" id="top">
  <div class="wrap nav">
    {LOGO}
    <nav class="nav-menu" aria-label="주 메뉴"><ul class="menu">{"".join(items)}</ul></nav>
    <div class="nav-actions">
      {LANG}
      <a class="nav-cta" href="business.html#contact" aria-label="컨설팅 문의"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg><span>컨설팅 문의</span></a>
      <button class="burger" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobileMenu">
  {mobile}
  <a href="business.html#contact" class="btn btn-accent">컨설팅 문의 ›</a>
</div>'''


FOOTER = f'''<footer>
  <div class="wrap">
    <div class="f-top">
      <div>
        <p class="f-brand">Design for<br><em>Happy Spaces.</em></p>
        <p style="margin-top:22px">{LAB}<br>인간의 심리와 행태를 실험으로 읽고 모두의 일상적 행복을 설계하는 연구 중심 디자인 실천 랩<br>{PROGRAM}: 정서적 배려와 유니버설디자인의 공간 연구·컨설팅</p>
      </div>
      <div><h5>바로가기</h5><ul>{"".join(f'<li><a href="{h}">{n}</a></li>' for _, n, h, _ in NAV)}</ul></div>
      <div><h5>연구와 자료</h5><ul>
        <li><a href="publications.html">연구업적</a></li>
        <li><a href="projects.html">주요 프로젝트</a></li>
        <li><a href="recipes.html">레시피 30선</a></li>
        <li><a href="learn.html#lecture">15주 강의</a></li>
        <li><a href="toolkit.html#check">공간 경험 점검</a></li></ul></div>
      <div><h5>연락처</h5><ul>
        <li><a href="mailto:kdk9923@gmail.com">kdk9923@gmail.com</a></li>
        <li>호서대학교 실내디자인학과</li>
        <li>충청남도 아산시</li>
        <li><a href="business.html#contact">컨설팅 문의 ›</a></li></ul></div>
    </div>
    <div class="f-logo"><img src="images/logo-white.png" alt="H.A.S. Design Lab, Happiness and Space Design" width="1200" height="455" loading="lazy"></div>
    <div class="f-bot"><span>© 2026 H.A.S. Design Lab, Hoseo University. All rights reserved.</span><span>Happy And Space Design Lab</span></div>
  </div>
</footer>
<a href="#top" class="to-top" aria-label="맨 위로">↑</a>'''

FAVICON = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='%230A0A0B'/><path d='M9 8v16M9 16h7M16 8v16M21 21a2.5 2.5 0 1 0 0-.01' stroke='%2374C468' stroke-width='3' fill='none'/></svg>"


def build(path):
    src = path.read_text(encoding="utf-8")
    m = re.match(r"\s*<!--\s*(\{.*?\})\s*-->\s*", src, re.S)
    meta = json.loads(m.group(1))
    body = src[m.end():]
    name = path.stem
    title = f"{SITE} | {PROGRAM}" if name == "index" else f'{meta["title"]} | {SITE}'
    cls = "page-index" if name == "index" else f"page-{name}"
    scripts = "".join(f'\n<script src="{s}"></script>' for s in meta.get("scripts", []))
    # 쪽 본문 안의 스크립트는 공통 스크립트(site.js) 뒤로 옮긴다
    inline = re.findall(r"<script>.*?</script>", body, re.S)
    body = re.sub(r"<script>.*?</script>\s*", "", body, flags=re.S)
    scripts += "".join("\n" + s for s in inline)
    html = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0A0A0B">
<meta name="color-scheme" content="dark">
<title>{title}</title>
<meta name="description" content="{meta["desc"]}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{meta["desc"]}">
<meta property="og:image" content="images/piano.jpg">
<link rel="icon" type="image/svg+xml" href="{FAVICON}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="assets/site.css">
</head>
<body class="{cls}">
{header(meta.get("nav"))}
<main>
{body.strip()}
</main>
{FOOTER}
<script src="assets/site.js"></script>{scripts}
</body>
</html>
'''
    (ROOT / f"{name}.html").write_text(html, encoding="utf-8")
    return name


if __name__ == "__main__":
    built = [build(p) for p in sorted(PAGES.glob("*.html"))]
    print("빌드:", ", ".join(built))
