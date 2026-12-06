# 행복한 공간 만들기 연구·사업 사이트

H.A.S. Design Lab의 「행복한 공간 만들기」 통합 연구·사업 사이트. 정적 사이트(HTML, CSS, JS)이고 GitHub Pages로 공개한다.

- 공개 주소: https://www.armula.com/haslab-business/
- 저장소: https://github.com/armula92/haslab-business (main 브랜치를 올리면 1분 안팎에 반영)

## 쪽 구성

| 쪽 | 내용 |
|---|---|
| `index.html` | 첫 화면, 바로가기, 숫자 띠, 사업 흐름(연구 → 원형 → 컨설팅 → 실증), 최근 기록 |
| `about.html` | 정의, 행복의 네 조건, 사업 구조(컨설팅, 앱, 책자), 지키는 원칙, H.A.S. Lab |
| `research.html` | 콘텐츠 연구(레시피 6묶음, 환경심리 원리), 공간 원형 연구(R1~R6), 대상 공간, 근거 검토 |
| `evidence.html` | 연구 12편(확인된 결과, 읽을 때 주의, 현장에 쓰려면), 인용 원칙, 정책과 프로젝트 11건, 설계 제안 5가지, 행동유도성과 넛지 연구 요지 |
| `cases.html` | 실증 사례 60선(이론 6갈래, 영역, 자료 종류, 나라, 찾기, 상세 창. `cases.html#c12`로 바로 열림) |
| `business.html` | 공간 컨설팅형, 현장 실증형, 공간 콘텐츠 기획형, 파일럿 모집, 협업 모델(CSR, 거버넌스, 캠페인 5단계), 6단계 절차, 견적, 문답, 문의 |
| `toolkit.html` | 여섯 단계, 공간 경험 점검(24문항), 디자인 팔레트, 작게 시험하기(지표), 현장 기록지 3종, 공간디자인 체크리스트(25문항), 120분 진찰 세션과 툴킷 상자, 저장한 기록 |
| `book.html` | 책 『디자인으로 행복할 수 있을까?』의 쓰임, 7부 20장의 장별 요지(원고 전문은 싣지 않음), 더 읽을거리 |
| `learn.html` | 15주 강의(슬라이드는 www.haslab.kr/lecture/), 컨설팅 앱 샘플 소개, 내려받기 |
| `app/` | 컨설팅 앱 샘플 v0.1(정적 앱, 녹색으로 바꿈). `app/book.pdf`는 툴킷 책자 샘플 v0.1 |
| `files/` | 대기실 예시 컨설팅 보고서(가상 사례) |
| `recipes.html` | 레시피 30선(묶음, 장소, 난이도, 비용, 찾기, 상세 창. `recipes.html#r3`으로 바로 열림) |
| `records.html` | 실증·연구 기록(분류별) |

## 고치는 법

- 공통 머리 메뉴, 바닥, 메타: `_src/build.py`. 쪽 본문: `_src/pages/*.html`. 고친 뒤 `python3 _src/build.py`.
- 데이터는 쪽이 열릴 때 읽으므로 고쳐도 다시 빌드하지 않는다.
  - 실증·연구 기록 `data/records.json`. 더할 때는 `python3 tools/add_record.py --cat 실증 --status 진행 --title "..." --body "..."`.
  - 레시피 30선 `data/recipes.json`(원본 `haslab/_src/recipes.json`).
  - 점검 문항, 시범 레시피 R1~R6, 근거 E1~E4, 팔레트 재료 `data/toolkit.json`(원본 툴킷 책자 샘플 v0.1).
  - 책, 연구 12편, 정책과 프로젝트, 체크리스트와 더 읽을거리, 사례 60선 `data/book.json`, `studies.json`, `policy.json`, `library.json`, `cases.json`. 손으로 고치지 않고 원고 저장소 `~/Documents/armula/happy-space-book`을 고친 뒤 `python3 tools/import_book.py`로 다시 만든다.
- 미리보기: 저장소에서 `python3 -m http.server 8765` 후 `http://127.0.0.1:8765`. 파일을 바로 열면 데이터를 읽지 못한다.

## 툴킷 기록의 저장

점검, 팔레트, 기록지는 쓰는 사람의 브라우저(localStorage)에만 저장한다. 서버로 보내지 않으며, 「파일로 내보내기」와 「파일 불러오기」(JSON)로 기기와 사람 사이에 옮긴다. 여러 컨설턴트가 한 곳에 기록을 모으려면 앱 기획서의 관리형 백엔드(Supabase 등)가 필요하다.

## 출처

- 내용: Drive `[랩]/HAS Lab. business/`의 기초 기획안 v1.0, 창업 기초 기획안, 컨설팅 앱 개발 기획서, 툴킷 책자 샘플 v0.1(모두 2026-11-10).
- 사진, 로고, 레시피 30선, 연구실 소개: `~/Documents/armula/haslab`(www.haslab.kr).
- 책자 쪽 이미지 `images/book-*.jpg`: 툴킷 책자 샘플 v0.1의 1, 4, 6, 7, 18, 19쪽.
- 책, 연구, 사례: `~/Documents/armula/happy-space-book`(manuscript, sources/cases60_final.py). 원자료 Drive `armula/집필자료/20260116 [영재] 디자인으로 행복할 수 있을까/`.
- 강의(15주 계획서), 논문 「행동유도성과 넛지 기반 공공공간 설계의 행태 변화 효과」, 전문컨설팅보고서, 앱과 책자 샘플(2026-11-10): 같은 Drive 폴더. 앱 화면 `images/app-*.jpg`는 녹색으로 바꾼 앱에서 찍음.
