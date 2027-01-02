# 한택스 홈페이지 (hantax-homepage)

한택스(나이스원세무법인 스마트지점)의 대외 홈페이지. GitHub Pages로 배포되며, 도메인 hantax47.com 연결 예정(현재 임시: hantax01.github.io/hantax-homepage).

## 구조
- `index.html` — 메인 (단일 페이지, 섹션: 히어로 → 왜 한택스인가 → 01 세무리포트 → 02 사전알림 → 중간 CTA → 03 고객정보 → 04 사람 → CTA)
- `style.css` — 전 페이지 공용. **수정 시 `assets/menu-build.js`의 `V.css`를 +1 하고 `node assets/menu-build.js` 실행** (캐시 무효화)
- **메뉴·바닥글**: html에서 직접 고치지 말 것. `assets/menu-build.js` 위쪽 목록(서비스 `S`, `MENU`, `FOOT`)을 고치고 `node assets/menu-build.js` → 머리말이 있는 모든 페이지에 적용. 새 페이지는 `column/_template.html`을 복사해 만든 뒤 실행하면 메뉴가 맞춰짐. 서비스를 숨기려면 `on:false`
- **맨 위 안내 배너**: `assets/site.js` 위쪽 `BANNERS`(보이기, 기간, 배지, 문구, 주소). 한택스북 ONE 접수 상태는 같은 파일의 `ONE`(날짜 네 개, 조기 마감은 `now:'full'`). 고친 뒤 `V.site`를 +1 하고 `node assets/menu-build.js`. 내용이 바뀌면 `id`도 바꿔야 예전에 닫은 사람에게 다시 보임
- **한택스북 LINK 메뉴**는 지금 `year-end/`로 연결. 전용 페이지(`hantaxbook-link/`)를 만들면 `S.link.href`와 메인 카드 링크를 바꿈
- 서비스 버튼에는 `data-svc`(서비스)와 `data-loc`(위치: menu, home-card, banner, related, footer)를 달아 통계에서 구분
- **상담 신청서 항목**(`consult/`)은 서비스 구성과 맞춤. 서비스 페이지의 전화 상담 링크는 `consult/?service=키`(bookkeeping, setup, conversion, one, view, link, review, audit, explanation, transfer, inheritance, gift)로 걸면 항목이 미리 골라짐. 항목 이름을 모두 합쳐 200자를 넘기면 저장할 때 잘리니 주의
- **전문 세무서비스 3개**(`tax-review/`, `tax-audit/`, `property-tax/`): html을 직접 고치지 말고 `assets/pro-build.js`의 문구를 고친 뒤 `node assets/pro-build.js`. 공개 여부는 `assets/menu-build.js`의 `PRO` 하나로 정함. `false`면 검색 제외이고 공개 중인 메뉴·메인·계산기에 안 나오며 `home-preview/`에 공개했을 때의 첫 화면이 만들어짐. `true`로 바꾸고 `node assets/menu-build.js`를 실행하면 메뉴(3칸), 바닥글, 메인, 세무기장, 계산기, 사이트맵, llms.txt에 한꺼번에 연결되고 `home-preview/`는 지워짐
- 계산기 결과 아래 서비스 안내(`<!--svc-->`)와 `<!--pro:home-->`, `<!--pro:book-->` 안쪽은 `menu-build.js`가 채우므로 직접 고치지 말 것. 어느 계산기에 무엇을 붙일지는 같은 파일의 `CALC`, 칼럼 맨 아래 서비스 카드는 `COL`(새 칼럼을 쓰면 여기에도 한 줄 추가)
- **계산기 5개·상담 신청·설립 신청서의 화면 동작**은 `assets/page/*.js`에 있고 공식 페이지와 한택스 NEXT가 같은 파일을 쓴다. 이 파일이나 `tools/`(company-setup, incorporation, startup-tax-credit, business-transfer, goodwill)·`consult/`·`company-setup/apply.html`을 고치면 **`node next/build.js` 실행 후 `next/`도 함께 커밋**(NEXT에는 내용이 복사되어 들어감)
- **한택스 NEXT**(`next/`, 공개 전 미리보기): html을 직접 고치지 말고 `next/build.js`를 고친다. 메뉴 `MENU`, 바닥글 `FOOT`, 공식 홈페이지로 나가도 되는 링크 `OUT_OK`. 기본 주소와 공개 스위치는 같은 파일 맨 위
- **법인설립 수수료·기장료 할인·부가세 표시**: `assets/setup-core.js`의 `POLICY` 한 곳. 고친 뒤 `node assets/menu-build.js`
- 메뉴용 모양 규칙은 `style.css`에서 꼭 `.has-sub` 안으로 한정할 것. `sub` 같은 짧은 이름은 본문과 계산기에서도 쓰여, 2027-01-02에 본문 설명 글이 통째로 숨은 적이 있음
- `column/` — 세무 칼럼 (index.html 목록 + _template.html 글 템플릿)
- `faq/` — 자주 묻는 질문 (아코디언 + FAQPage JSON-LD)
- `assets/` — 로고·사진·캡처
- **홈 화면 글꼴 (속도용, 2026-10-27)**: `index.html`의 제목 글꼴(Noto Serif KR)은 **이 페이지 제목에 쓰인 글자만** 받는 방식(`&text=` 뒤 글자 목록). 홈 화면의 제목·h2·숫자 카드·세무사 이름·직원 이름·인용문 등 명조 문구에 **새 글자**를 쓰면 그 목록 끝에 덧붙일 것(안 하면 그 글자만 다른 글꼴로 보임, %·+·&는 %25·%2B·%26). 본문 Pretendard는 881px 이상에서만 받고 휴대전화·태블릿은 기기 기본 고딕. 다른 페이지는 기존 방식 그대로. 되돌릴 지점: 태그 `backup-before-speedup-2026-10-27`
- **방문 통계(GA4)**: 새 페이지를 만들면 `</head>` 바로 앞에 `<script src="assets/ga.js?v=1" async></script>`(하위 폴더는 `../assets/`)를 꼭 넣을 것. 옛 주소 이동 페이지는 제외(두 번 세어짐). 버튼 클릭 집계 규칙은 `assets/ga.js` 한 곳에서 관리

## 게시 절차
1. 수정 → Edge 헤드리스 캡처로 확인 → `git add <파일 지정> && git commit && git push origin main`
2. push 후 1~2분이면 반영. 커밋 메시지는 한국어 서술형.
3. html이 바뀐 push는 GitHub Actions(`.github/workflows/indexnow.yml`)가 새로 생기거나 바뀐 페이지를 네이버 IndexNow로 자동 알림 — 루트의 키 파일 `99a310a2bc3883ed83aa1512ead202d2.txt` 지우지 말 것. 새 페이지는 사이트맵에도 추가(구글은 서치콘솔에서 직접 색인 요청)

## 칼럼 작성 규칙 (AEO)
- 제목 = 사장님이 실제로 묻는 **질문형 문장**
- 첫 블록 = **핵심 답변** (결론부터 3~4문장, 이것만 읽어도 답이 되게)
- 본문 → 근거 법령·예규 명시 → FAQ 2~3개 (본문과 동일 내용을 FAQPage JSON-LD에도)
- **칼럼 FAQ는 FAQ 페이지에도 등록**: 질문은 칼럼 밖에서도 뜻이 통하게(주제어 포함) 다듬고, 답은 칼럼 문장을 복사하지 말고 결론만 1~2문장으로 다시 써서 아래에 `칼럼에서 자세히 보기 →` 링크를 붙인다(중복 콘텐츠·구조화 데이터 중복 방지). FAQ 페이지에 비슷한 질문이 이미 있으면 새로 넣지 말고 그 항목에 링크만 붙인다
- 관련 칼럼·계산기 연결 카드는 본문 중간이 아니라 페이지 맨 아래(상담·신청 버튼 아래)의 `<div class="more">` 한 묶음에만 둔다. 카드마다 `<span>세금계산기</span>` 또는 `<span>세무 칼럼</span>`으로 구분하고, 계산기 2~3개를 먼저·칼럼을 뒤에, 같은 주소는 한 번만 (스타일은 style.css 공용, 모양은 `_template.html` 참고). 새 칼럼을 쓰면 관련 있는 기존 칼럼의 묶음에도 새 칼럼 카드를 추가한다
- `column/_template.html` 복사 → 영문 파일명 → `column/index.html` 목록에 카드 추가(.empty 블록은 첫 글에서 제거)
- 구조화 데이터: 템플릿에 Article·BreadcrumbList(홈 › 세무 칼럼 › 글 제목)·FAQPage가 들어 있으니 [질문형 제목]·[파일명]을 모두 바꿀 것. `column/index.html`의 **ItemList(칼럼 목록, 최신순)에도 새 글을 맨 앞에 넣고 position 번호를 1부터 다시 매길 것**(카드 순서와 같게)
- 법이 바뀌면 본문과 dateModified 수정
- **첨부 양식(워드 등)**: `assets/docs/`에 영문 파일명으로 두고 링크에 `download="한글이름.docx"`. 올리기 전 본문 빈칸화(고객명·주소·날짜)와 파일 속성(작성자·회사) 삭제 필수(공개 저장소). 다운로드는 GA4가 file_download로 자동 집계
- **공유 미리보기(썸네일)**: `node assets/og/make.js column <파일명> "<제목 첫 줄<br>둘째 줄>" "<한 줄 설명>"` → `assets/og/column-<파일명>.png` 생성, 템플릿의 og:image와 Article JSON-LD `image`의 `[파일명]`을 바꿔 연결 (계산기는 `tool`)
- **칼럼 검색 색인**: 칼럼 목록 검색창은 제목·요약(카드)과 본문(`column/search.json`)을 함께 찾는다. 새 칼럼을 올리거나 본문을 고치면 `node assets/search-index.js`를 실행해 `column/search.json`도 함께 커밋(빠뜨려도 제목·요약 검색은 됨). 검색·주제·쪽 나누기 동작은 `assets/list.js` 공용

## 문구 원칙 (확정 사항 — 임의 변경 금지)
- 슬로건: **"사장님의 스토리를 기억하는 세무사"**
- 쉬운 한국어 (사장님 눈높이). 컨설팅체 금지: "선제적", "솔루션", "최적화" 류
- **미구현 서비스 게재 금지**: 자금일보·가용현금(개발 중), 상담봇, "매달" 발송 주기, 세금계산서 오발행 검증 — 구현 확인 후에만 추가
- 금액·기간 단정 주의: 세법 수치는 세무사 확인 후에만 구체적으로
- 확정 수치: 500여 곳 / 세무사 2명(경력 합산 30년: 한진식 2010~, 차정범 2014~) / 직원 10명 / 평균 근속 6.7년(근속 1년 미만 제외) / 50여 가지 체크리스트
- 지역 표기: 본문은 "서울 여의도", 푸터·구조화 데이터는 정식 주소(영등포구) — 의도된 이중 표기
- 고객 노출 브랜드는 "한택스" (푸터에 나이스원세무법인 스마트지점 고지)

## 개인정보 (엄수)
- 화면 캡처 게재 전 반드시 검수: 고객 상호·이름·연락처·사업자번호는 픽셀 처리
- 직원 얼굴 사진 게재 금지(본인들 의사) — 일러스트+실명만. 퇴사자 발생 시 카드 즉시 제거
- 원본(미처리) 캡처 파일을 저장소에 커밋 금지

## FAQ 추가 방법
`faq/index.html`의 `<details data-cat="주제">` 블록을 **맨 위에** 추가(최신순) + 상단 FAQPage JSON-LD의 mainEntity **맨 앞에** 동일 문구로 1건 추가 (본문과 JSON-LD 불일치 금지). 주제가 여럿이면 `data-cat="법인세|부가가치세"`, 새 주제면 상단 `.col-cats`에 버튼 추가.
주제 버튼·쪽 나누기는 `assets/list.js` 공용(칼럼 목록 9개·FAQ 10개씩, 목록의 `data-per`) — 넘치면 쪽 번호가 자동으로 생김
