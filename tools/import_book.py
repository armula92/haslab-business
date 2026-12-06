#!/usr/bin/env python3
"""책 『디자인으로 행복할 수 있을까?』 원고에서 사이트 데이터를 만든다.

원본: ~/Documents/armula/happy-space-book (manuscript/*.md, sources/cases60_final.py)
결과: data/book.json(부와 장의 요지), data/studies.json(연구 12편, 인용 원칙),
      data/policy.json(정책과 프로젝트, 설계 제안), data/library.json(부록 체크리스트, 더 읽을거리),
      data/cases.json(실증 사례 60선)

원고 본문 전체는 옮기지 않는다. 장마다 머리말(제목, 부제, 리드, 질문, 노트, 관련 레시피)과 절 제목만 쓴다.

  python3 tools/import_book.py [원고 저장소 경로]
"""
import json, re, sys, pathlib, runpy

ROOT = pathlib.Path(__file__).resolve().parent.parent
BOOK = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path.home() / "Documents/armula/happy-space-book")
MS = BOOK / "manuscript"
OUT = ROOT / "data"

PARTS = [
    (1, "공간은 당신에게 말을 걸고 있다", "Theory"),
    (2, "공간이 바꾸는 다섯 가지", "Theory"),
    (3, "공간디자인의 비밀 도구들", "Theory"),
    (4, "모두를 위한 공간, 모두를 위한 행복", "Theory"),
    (5, "실증과 사례", "Evidence"),
    (6, "레시피 30선", "Recipes"),
    (7, "툴킷", "Toolkit"),
]


def front(text):
    m = re.match(r"---\n(.*?)\n---\n", text, re.S)
    meta = {}
    if m:
        for line in m.group(1).splitlines():
            k, _, v = line.partition(":")
            meta[k.strip()] = v.strip().strip("\"")
        text = text[m.end():]
    return meta, text


def blocks(text):
    """제목(#, ##, ###), :: 장치 묶음, 문단을 차례대로 돌려준다."""
    out, lines, i = [], text.splitlines(), 0
    while i < len(lines):
        l = lines[i]
        if not l.strip():
            i += 1
            continue
        if l.startswith("#"):
            lv = len(l) - len(l.lstrip("#"))
            out.append(("h", lv, l[lv:].strip()))
            i += 1
        elif l.startswith(":: "):
            kind, _, head = l[3:].partition(" ")
            body = []
            i += 1
            while i < len(lines) and lines[i].strip():
                body.append(lines[i].strip())
                i += 1
            out.append(("dev", kind, head.strip(), body))
        elif l.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r"-+", c) for c in cells):
                    rows.append(cells)
                i += 1
            out.append(("table", rows))
        else:
            out.append(("p", l.strip()))
            i += 1
    return out


def pairs(body):
    return [tuple(s.strip() for s in b.split("|", 1)) for b in body]


def recipes(s):
    return [int(x) for x in re.findall(r"\d+", s or "")]


def book():
    chapters = []
    for f in sorted(MS.glob("*.md")):
        meta, text = front(f.read_text(encoding="utf8"))
        if "chapter" not in meta:
            continue
        secs = [b[2] for b in blocks(text) if b[0] == "h" and b[1] == 2]
        chapters.append(dict(part=int(meta["part"]), no=int(meta["chapter"]), title=meta["title"], subtitle=meta.get("subtitle", ""),
                             lead=meta.get("lead", ""), keywords=[k.strip() for k in meta.get("keywords", "").split(",") if k.strip()],
                             q=meta.get("note_q", ""), note=meta.get("note", ""), recipes=recipes(meta.get("recipes")), sections=secs))
    use = blocks(front((MS / "0-0_이 책의 쓰임.md").read_text(encoding="utf8"))[1])
    doors, cur = [], None
    for b in use:
        if b[0] == "h" and b[1] == 3:
            cur = dict(name=b[2], text="")
            doors.append(cur)
        elif b[0] == "h" and b[1] == 2 and b[2] != "네 개의 문":
            cur = None
        elif b[0] == "p" and cur is not None:
            cur["text"] = b[1]
    intro = [b[1] for b in use if b[0] == "p"]
    return dict(title="디자인으로 행복할 수 있을까?", intro=intro[:2], before=intro[-1], doors=doors,
                parts=[dict(no=n, title=t, en=e) for n, t, e in PARTS], chapters=chapters)


def studies():
    meta, text = front((MS / "5-15.md").read_text(encoding="utf8"))
    groups, cur, title, principles, tables, refs, mode = [], None, None, [], [], [], None
    for b in blocks(text):
        if b[0] == "h" and b[1] == 2:
            mode = "principles" if "원칙" in b[2] else ("legend" if "읽는 법" in b[2] else "study")
            if mode == "study":
                cur = dict(name=b[2], items=[])
                groups.append(cur)
        elif b[0] == "h" and b[1] == 3:
            title = b[2]
            if mode == "principles":
                principles.append(dict(title=title, text=""))
        elif b[0] == "dev" and b[1] == "study":
            d = dict(pairs(b[3]))
            cur["items"].append(dict(title=title, source=b[2], result=d.get("확인된 결과", ""), caution=d.get("읽을 때 주의", ""), apply=d.get("현장에 쓰려면", "")))
        elif b[0] == "dev" and b[1] == "refs":
            refs = b[3]
        elif b[0] == "p" and b[1].startswith("[표"):
            tables.append(dict(caption=b[1], rows=[]))
        elif b[0] == "table" and tables:
            tables[-1]["rows"] = b[1]
        elif b[0] == "p" and mode == "principles" and principles and not b[1].startswith(">"):
            principles[-1]["text"] = (principles[-1]["text"] + " " + b[1]).strip()
    return dict(lead=meta["lead"], groups=groups, tables=tables, principles=principles, refs=refs)


def policy():
    meta, text = front((MS / "5-16.md").read_text(encoding="utf8"))
    groups, cur, title, refs = [], None, None, []
    for b in blocks(text):
        if b[0] == "h" and b[1] == 2 and "나누어 읽기" not in b[2]:
            cur = dict(name=b[2], items=[])
            groups.append(cur)
        elif b[0] == "h" and b[1] == 3:
            title = b[2]
        elif b[0] == "dev" and b[1] == "case":
            cur["items"].append(dict(title=title, source=b[2], rows=[list(p) for p in pairs(b[3])]))
        elif b[0] == "dev" and b[1] == "refs":
            refs = b[3]
    return dict(lead=meta["lead"], groups=groups, refs=refs)


def library():
    _, text = front((MS / "9-1_부록.md").read_text(encoding="utf8"))
    checks, reading = [], []
    for b in blocks(text):
        if b[0] == "dev" and b[1] == "check":
            checks.append(dict(name=b[2], items=b[3]))
        elif b[0] == "dev" and b[1] == "reading":
            reading.append(dict(name=b[2], items=b[3]))
    return dict(checklist=checks, reading=reading)


def cases():
    g = runpy.run_path(str(BOOK / "sources/cases60_final.py"))["GROUPS"]
    meta, _ = front((MS / "5-17.md").read_text(encoding="utf8"))
    return dict(lead=meta["lead"], note=meta["note"], groups=[dict(name=x["name"], en=x["en"], intro=x["intro"],
                cases=[dict(title=c["t"], country=c["c"], area=c["a"], kind=c["k"], text=c["x"], point=c["p"], ref=c["r"]) for c in x["cases"]]) for x in g])


if __name__ == "__main__":
    for name, fn in [("book", book), ("studies", studies), ("policy", policy), ("library", library), ("cases", cases)]:
        d = fn()
        (OUT / f"{name}.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf8")
        print(name, len(json.dumps(d, ensure_ascii=False)))
