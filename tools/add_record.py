#!/usr/bin/env python3
"""실증·연구 기록 한 건을 data/records.json 맨 앞에 더한다. 다시 빌드할 필요 없다.

  python3 tools/add_record.py --cat 실증 --status 진행 --title "○○센터 대기실 작은 실험" \
      --body "의자 배치를 바꾸고 1일 시험" [--date 2027-01-15] [--img images/x.jpg] [--link 주소 --link-text 자세히]
cat: 실증, 연구, 콘텐츠, 현장, 소식 / status: 완료, 진행, 계획, 모집
"""
import argparse, datetime, json, pathlib
P = pathlib.Path(__file__).resolve().parent.parent / "data" / "records.json"
a = argparse.ArgumentParser()
a.add_argument("--cat", required=True, choices=["실증", "연구", "콘텐츠", "현장", "소식"])
a.add_argument("--status", default="진행", choices=["완료", "진행", "계획", "모집"])
a.add_argument("--title", required=True); a.add_argument("--body", required=True)
a.add_argument("--date", default=datetime.date.today().isoformat())
a.add_argument("--img"); a.add_argument("--link"); a.add_argument("--link-text")
o = a.parse_args()
d = json.loads(P.read_text(encoding="utf-8"))
r = {"date": o.date, "cat": o.cat, "status": o.status, "title": o.title, "body": o.body}
if o.img: r["img"] = o.img
if o.link: r["link"] = o.link; r["linkText"] = o.link_text or "자세히"
d["records"].insert(0, r)
P.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("더함:", o.date, o.cat, o.title)
