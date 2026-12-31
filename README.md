# bap-web

[밥.net](https://밥.net) 프론트엔드. **쿠키 하나**로 사이트를 고르고, UI·SEO·끼니 슬롯은 **API 카탈로그**에서 받습니다.

API: [bap-back](https://github.com/sspzoa/bap-back) · 문서: [api.밥.net/docs](https://api.밥.net/docs) · 에이전트: [AGENTS.md](./AGENTS.md)

## 개요

- `/` — 식단. 쿠키가 없으면 같은 페이지에서 사이트를 고릅니다 (쿠키 `bap-site-id`)
- `/?site={id}` — `bap-site-id` 쿠키를 넣고 `/`로 이동 (예: `/?site=kdmhs`)
- `/?home=1` — `bap-site-id` 쿠키를 지우고 사이트 선택 UI로 이동
- `/docs` — API Scalar로 리다이렉트 (`api.밥.net/docs`)

사이트별 App Router 폴더는 **없습니다**. 백엔드에 프로바이더만 추가하면 홈 사이트 선택·manifest에 자동 반영됩니다.

## 빠른 시작

```bash
bun install --frozen-lockfile
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001 bun dev   # 기본 :3000
```

`NEXT_PUBLIC_API_BASE_URL`을 생략하면 운영 API를 사용합니다. 로컬에서 두 서버를 함께 실행하려면 bap-back에서 `PORT=3001 bun start`를 실행하세요.

```bash
bun run check    # Biome, TypeScript, bun test
bun run build
bun start
```

## 환경 변수

| 변수 | 기본값 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.xn--rh3b.net` | API 베이스 (`https://api.밥.net`과 동일 호스트) |
| `NEXT_PUBLIC_ADS_ENABLED` | 꺼짐 (미설정) | `true`일 때만 제휴 배너. 그 외에는 광고를 그리지 않음 |

코드에서는 API 주소를 `src/shared/lib/apiBase.ts`의 `API_BASE_URL`로 읽습니다. 광고 스위치는 `src/shared/lib/adsEnabled.ts`입니다. 예시는 [`.env.example`](./.env.example).

`NEXT_PUBLIC_*` 는 빌드에 구워집니다. Vercel·Docker 모두 빌드 시점에 넣어야 화면에 반영됩니다. `NEXT_PUBLIC_ADS_ENABLED`를 넣지 않은 빌드는 광고가 꺼진 상태입니다.

## 광고 (기관 제휴)

학교별 홈 페이지는 없습니다. 홈은 쿠키가 없을 때의 사이트 선택 화면 하나이고, 학교를 고르면 식단 화면입니다.

광고는 **기본으로 꺼져 있습니다.** `NEXT_PUBLIC_ADS_ENABLED`가 정확히 `true`일 때만 다시 나옵니다. 변수가 없거나 `true`가 아니면 배너를 그리지 않고, 광고 스크립트를 넣지 않고, 빈 칸을 남겨 두지 않습니다. 이미지 프록시(`/c/...`)는 404이고, 노출·클릭 요청도 보내지 않습니다. 운영에 이 변수를 추가하지 않아도 배포만으로 광고가 사라집니다.

다시 켤 때 나오는 광고는 `src/sites/partnerAds.ts`에 제휴 소재가 있는 기관의 **급식 화면**뿐입니다. 지금은 디미고(`kdmhs`) 그로우드릴 하나입니다. 홈과 다른 기관의 급식 화면에는 광고 칸 자체가 없습니다(예약 공간·안내 문구 없음). 카카오 애드핏·구글 애드센스 스크립트, `ads.txt`, 광고 도메인 CSP 항목은 없습니다. 레이아웃(`src/app/layout.tsx`)도 광고 스크립트를 로드하지 않습니다.

- 모바일 식단(800px 미만): 아침·점심·저녁 카드마다, 제목·칼로리 바로 아래, 첫 `-` 메뉴 앞에 320×100을 가운데 둡니다.
- 데스크톱 식단(800px 이상): 끼니 카드 줄 아래에 728×90을 가운데 둡니다. 카드가 3개면 1200px 이상에서 3열 그리드로 바꾸고, 배너를 점심·저녁 아래에 두며 아침 카드가 두 줄을 차지합니다. 광고가 없으면 그리드의 광고 줄과 아침 카드의 두 줄 차지 없이 카드 한 줄이 높이를 채웁니다.
- 디미고 그로우드릴 이미지는 브라우저가 `https://밥.net/c/kdmhs/narrow`와 `/c/kdmhs/wide`로 받고, 서버가 원본을 가져옵니다. 소재·링크·alt 중 하나라도 비어 있으면 그 기관은 광고 없이 보입니다. 이미지 로드가 실패하면 그 크기(모바일/데스크톱)의 칸을 모두 지우고, 다른 광고로 대체하지 않습니다. 레이아웃에 빈 칸이나 간격이 남지 않습니다.
- 제휴 배너 클릭은 새 탭으로 열고 `utm_source=bapnet`, `utm_medium=banner`, `utm_campaign=<기관 id>`, `utm_content=<슬롯>`을 붙입니다. 슬롯은 `mobile-breakfast` · `mobile-lunch` · `mobile-dinner` · `pc`입니다. 노출(뷰포트의 절반 이상, 페이지당 1회)과 클릭은 `POST /c/hit`으로 API에 보내고, API가 기존 MongoDB에 일별 카운터로 남깁니다. 광고가 꺼져 있으면 이 요청을 보내지 않습니다.
- 배너가 그려지면 오른쪽 아래에 "제휴 광고 문의" 메일 칩(`me@sspzoa.io`)을 둡니다.
- 학교 변경 패널을 열어도 딤 위나 화면 아래에는 배너를 두지 않습니다. 카드 안 배너는 딤 뒤에 그대로 있습니다.

## 홈 카드

48rem 미만에서는 학교 카드 안의 이름과 정식 명칭이 한 줄에 나란히 있습니다. 48rem 이상에서는 카드 안에서 위아래로 쌓입니다.

## 라우팅

Next.js 16 **`proxy.ts`** (middleware 대체):

| 경로 | 동작 |
|---|---|
| `/` + 쿠키 없음 | 홈에서 사이트 선택 UI (리다이렉트 없음) |
| `/?site={id}` | `bap-site-id` 쿠키 설정 후 쿼리 제거·리다이렉트 |
| `/?home=1` | `bap-site-id` 쿠키 삭제, 이번 요청은 사이트 선택 UI |
| 없는 경로 | → `/` (쿼리 유지) |
| `/` | `x-site-id` 헤더 주입 |
| `/docs` | → `API_BASE_URL/docs` (Scalar) |
| `/` + 잘못된 site id | 홈에서 사이트 선택 UI |

클라이언트는 쿠키를 직접 읽지 않고 `useSite()` / `SiteProvider`를 씁니다. 홈으로 가면 호스트와 이전 도메인의 `bap-site-id`를 모두 지웁니다. 카탈로그를 불러올 수 없을 때는 저장된 학교를 유지하고 다시 시도할 수 있습니다.

## 데이터 흐름

```
GET / (catalog)           →  layout / 홈 선택 UI / manifest
GET {basePath}/{date}     →  TanStack Query (useMealQuery)
GET /docs (API)           →  Scalar (백엔드가 직접 서빙)
POST /mcp                 → 에이전트 (프론트가 호출하지 않음)
SSR initialData           →  학교 id와 날짜가 모두 일치할 때만 재사용
```

- `getCurrentSite()`가 요청 헤더와 카탈로그를 함께 읽습니다. 페이지, 레이아웃, 메타데이터와 manifest가 같은 규칙으로 사이트를 정합니다.
- `src/shared/types/index.ts`의 Zod Mini 스키마에서 응답 타입을 추론합니다. 잘못된 기관 정보는 건너뛰고, 요청한 날짜가 아닌 식단이나 손상된 응답은 오류로 처리합니다.
- `useMealView`는 서울 시각과 각 기관의 `activeUntilHour`를 기준으로 현재 끼니와 날짜를 정합니다. 마지막 끼니가 끝나면 다음 날 첫 끼니로 넘어갑니다. 직접 옮긴 날짜는 날짜 버튼을 눌러 자동 모드로 돌아갈 때까지 유지합니다.
- TanStack Query의 식단 키는 학교와 날짜로 구분합니다. 서버에서 조회한 시각부터 5분간 해당 값을 재사용하고, 날짜 이동이 200ms 동안 멈추면 양옆 날짜를 미리 읽습니다. 조회에 실패했거나 탭이 숨겨져 있을 때는 사전 조회를 시작하지 않습니다.
- 모바일 스크롤은 프레임마다 CSS 변수 하나를 갱신해 배경을 섞습니다. 식단 사진과 과거 메뉴 검색은 화면당 하나의 대화상자를 공유합니다. 날짜를 바꾸면 진행 중인 사진 검색을 취소합니다.

## 디렉터리

```
src/
  app/              App Router (page.tsx, OG, manifest)
  shared/
    components/     MealLayout, MealSection, Glass, …
    hooks/          useMealQuery, useMealView, useMealCarousel
    lib/            catalog, mealService, apiBase, queryKeys
    types/          SitePresentation, PublicDayMenu, …
  sites/
    config.ts       BRAND 상수만
    context.tsx     SiteProvider
    server.ts       getCurrentSite() — proxy 헤더와 카탈로그
  proxy.ts          라우팅·쿠키
public/
  img/              끼니 배경 SVG
  icons/            PWA·favicon
  og.png            OG/Twitter 카드
```

## 새 사이트 추가

**기본은 프론트 수정 없음.** 학교는 bap-back 프로바이더 + `presentation`으로만 추가합니다. 카탈로그가 홈 사이트 선택, 엣지 패널, PWA manifest, MCP `bap_list_providers`에 같이 반영됩니다.

공개 문서: [api.밥.net/docs](https://api.밥.net/docs) · 백엔드 절차: [bap-back README](https://github.com/sspzoa/bap-back#새-프로바이더-추가)

하지 말 것:

- `src/sites/{id}/` 트리, `SITES` 맵, `/kdmhs` 같은 경로 하드코딩
- 클라이언트에서 `bap-site-id` 쿠키를 읽어 라우팅
- API 문서를 프론트에 다시 구현 (Scalar은 백엔드 `/docs`)

필요할 때만:

| 상황 | 프론트에서 할 일 |
|---|---|
| 기존 아침·점심·저녁 에셋 재사용 | 없음. presentation이 `/icon/lunch.svg` 등을 가리키면 됨 |
| 새 끼니 아이콘·배경 | `public/icon`, `public/img`에 파일 추가 후 presentation URL 맞추기 |
| 메뉴 사진 검색 | 백엔드 `features.foodSearch: true` + `searchFood`. 프론트 `mealSection`이 플래그만 봄 |

`presentation` 계약은 백엔드 `SitePresentation`과 동일합니다 (`src/shared/types`). 카탈로그에 `id`, `basePath`, `meals[]`가 없으면 `getCatalog()`가 그 사이트를 버립니다.

## 스택

- Next.js 16, React 19, Tailwind 4
- TanStack Query (식단 fetch·prefetch)
- Zod Mini (API 응답 검증)
- Wanted Sans (globals.css CDN)
- Biome (lint/format)

## 배포

웹 운영 주소 [밥.net](https://밥.net)은 **Vercel**로 배포합니다. `bap-web`의 `main`에 푸시하면 GitHub 연동으로 프로덕션 빌드가 시작됩니다. Vercel 배포 상태와 홈의 버전, 학교 선택 후 식단 표시를 확인합니다.

API는 별도 저장소 [bap-back](https://github.com/sspzoa/bap-back)에서 **Dokploy**로 배포합니다. 함께 출시할 때는 버전을 맞추고 API를 먼저 배포합니다.

로컬 Docker 실행에는 저장소의 `Dockerfile`을 사용할 수 있습니다. Bun 빌드와 `TZ=Asia/Seoul`을 사용하고 기본 이미지에는 광고가 꺼져 있습니다.

Vercel Analytics와 Speed Insights는 `VERCEL=1`인 환경에서만 로드합니다. React Query 개발 도구는 개발 모드에서만 표시합니다.

## 에이전트·기여

코딩 규칙은 [`AGENTS.md`](./AGENTS.md) 참고.

모든 사이트는 `public/og.png`를 공유합니다.
