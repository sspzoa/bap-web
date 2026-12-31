# bap-web

[밥.net](https://밥.net) 프론트엔드. 식당별 고유 주소와 이름, 검색 제목, 끼니 구성은 API 카탈로그에서 받습니다.

API: [bap-back](https://github.com/sspzoa/bap-back) · 문서: [api.밥.net/docs](https://api.밥.net/docs) · 에이전트: [AGENTS.md](./AGENTS.md)

## 개요

- `/`에서 식당을 고릅니다. 저장한 식당이 있으면 해당 식당의 주소로 이동합니다.
- 식당별 `webPath`를 열면 쿠키 없이도 해당 식당의 식단을 바로 볼 수 있습니다.
- `/?site={id}`는 기존 공유 링크를 지원합니다. `/?home=1`은 식당 선택을 초기화합니다.
- `/docs`는 API 문서로 연결합니다.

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

홈에서 식당을 선택하거나 식당 주소를 직접 열면 공통 식단 화면이 표시됩니다.

광고는 **기본으로 꺼져 있습니다.** `NEXT_PUBLIC_ADS_ENABLED`가 정확히 `true`일 때만 다시 나옵니다. 변수가 없거나 `true`가 아니면 배너를 그리지 않고, 광고 스크립트를 넣지 않고, 빈 칸을 남겨 두지 않습니다. 이미지 프록시(`/c/...`)는 404이고, 노출·클릭 요청도 보내지 않습니다. 운영에 이 변수를 추가하지 않아도 배포만으로 광고가 사라집니다.

다시 켤 때 나오는 광고는 `src/sites/partnerAds.ts`에 제휴 소재가 있는 기관의 **급식 화면**뿐입니다. 지금은 디미고(`kdmhs`) 그로우드릴 하나입니다. 홈과 다른 기관의 급식 화면에는 광고 칸 자체가 없습니다(예약 공간·안내 문구 없음). 카카오 애드핏·구글 애드센스 스크립트, `ads.txt`, 광고 도메인 CSP 항목은 없습니다. 레이아웃(`src/app/layout.tsx`)도 광고 스크립트를 로드하지 않습니다.

- 모바일 식단(800px 미만): 아침·점심·저녁 카드마다, 제목·칼로리 바로 아래, 첫 `-` 메뉴 앞에 320×100을 가운데 둡니다.
- 데스크톱 식단(800px 이상): 끼니 카드 줄 아래에 728×90을 가운데 둡니다. 카드가 3개면 1200px 이상에서 3열 그리드로 바꾸고, 배너를 점심·저녁 아래에 두며 아침 카드가 두 줄을 차지합니다. 광고가 없으면 그리드의 광고 줄과 아침 카드의 두 줄 차지 없이 카드 한 줄이 높이를 채웁니다.
- 디미고 그로우드릴 이미지는 브라우저가 `https://밥.net/c/kdmhs/narrow`와 `/c/kdmhs/wide`로 받고, 서버가 원본을 가져옵니다. 소재·링크·alt 중 하나라도 비어 있으면 그 기관은 광고 없이 보입니다. 이미지 로드가 실패하면 그 크기(모바일/데스크톱)의 칸을 모두 지우고, 다른 광고로 대체하지 않습니다. 레이아웃에 빈 칸이나 간격이 남지 않습니다.
- 제휴 배너 클릭은 새 탭으로 열고 `utm_source=bapnet`, `utm_medium=banner`, `utm_campaign=<기관 id>`, `utm_content=<슬롯>`을 붙입니다. 슬롯은 `mobile-breakfast` · `mobile-lunch` · `mobile-dinner` · `pc`입니다. 노출(뷰포트의 절반 이상, 페이지당 1회)과 클릭은 `POST /c/hit`으로 API에 보내고, API가 기존 MongoDB에 일별 카운터로 남깁니다. 광고가 꺼져 있으면 이 요청을 보내지 않습니다.
- 배너가 그려지면 오른쪽 아래에 "제휴 광고 문의" 메일 칩(`me@sspzoa.io`)을 둡니다.
- 식당 전환 시트를 열어도 딤 위나 화면 아래에는 배너를 두지 않습니다. 카드 안 배너는 딤 뒤에 그대로 있습니다.

## 홈과 식당 전환

- 홈은 `campus`가 같은 식당을 카드 하나로 묶고, 카드 위쪽에 첫 식당의 저녁 배경을 보여 줍니다. `campus`가 없으면 `schoolName`으로 묶습니다.
- 48rem 미만의 식단 화면은 맨 위에 식당 이름을 표시합니다. 이름을 누르면 식당 목록이 아래에서 올라오고, 지금 보는 식당의 캠퍼스가 먼저 나옵니다. 48rem 이상에서는 왼쪽 위 버튼으로 홈에 갑니다.
- 두 목록 모두 식당마다 지금 끼니의 메뉴를 한 줄로 보여 줍니다. 코너가 여럿이면 코너별 대표 메뉴를 먼저 적습니다. 사진만 제공되는 끼니는 사진이 있다고 안내하고, 운영하지 않는 식당은 흐리게 표시합니다.

## 배경 그림

| 파일 (`public/img`) | 사용처 |
|---|---|
| `{breakfast,lunch,dinner}.svg` | 디미고 본관 |
| `dgu-{breakfast,lunch,dinner}.svg` | 동국대 명진관과 남산 |
| `home.svg` | 홈의 밤하늘 |

식당별 배경은 카탈로그의 `presentation.meals[].background`가 정합니다. 데스크톱은 그 식당의 마지막 끼니 배경 하나를 고정해서 씁니다. 새로 그릴 때는 다음을 지킵니다.

- 캔버스는 `920.96 × 1994.18`입니다. 한 학교의 세 장은 건물 위치가 같아야 끼니를 넘길 때 하늘만 바뀝니다.
- 건물은 세로 1330~1845 안에 둡니다. 16:9 화면과 홈 카드에 이 부분만 보입니다.
- 흰 글자가 그림 위에 놓입니다. 왼쪽은 차분하게 두고 해, 달, 구름은 오른쪽에 그립니다. 하늘과 바닥은 너무 밝지 않게 칠합니다.

## 라우팅

| 경로 | 동작 |
|---|---|
| `/` | 첫 방문에는 모든 식당으로 연결되는 링크를 표시합니다. 저장된 식당이 있으면 해당 주소로 임시 이동합니다(307). |
| 카탈로그의 `webPath` | 저장된 식당과 무관하게 해당 식단을 서버에서 렌더링합니다. 브라우저에서 마지막으로 방문한 식당을 기억합니다. |
| `/?site={id}` | 알려진 식당이면 고유 주소로 영구 이동합니다(308). 다른 쿼리 값은 유지합니다. |
| `/?home=1` | 현재 도메인과 이전 도메인의 선택 쿠키를 지우고 선택 화면을 엽니다. |
| 없는 경로 | 404 상태와 `noindex`를 반환합니다. |
| `/docs` | API의 Scalar 문서로 이동합니다. |

`src/proxy.ts`는 홈과 manifest에서만 저장된 식당을 요청 헤더로 전달합니다. `src/app/[...path]/page.tsx`는 카탈로그에 있는 주소와 전체 경로가 일치하는 식당을 찾습니다. 식단 조회에는 계속 `basePath`를 사용합니다.

## 검색 및 공유

- 홈과 식당별 대표 주소를 `/sitemap.xml`에 싣고 `/robots.txt`에서 사이트맵을 안내합니다. 날짜를 변경해도 식당 주소는 유지됩니다.
- 식당마다 `seoTitle`, `description`, 대표 URL, Open Graph, Twitter 메타데이터와 JSON-LD를 HTML에 포함합니다. 식당명은 화면 읽기 프로그램용 제목에도 사용합니다.
- `webPath`나 `seoTitle`이 없는 식당은 각각 `basePath`와 `name`을 사용합니다. 새 식당도 카탈로그에서 자동으로 반영됩니다.

## 데이터 흐름

```
GET / (catalog)           →  layout / 홈 선택 UI / manifest
GET {basePath}/{date}     →  TanStack Query (useMealQuery)
GET /docs (API)           →  Scalar (백엔드가 직접 서빙)
POST /mcp                 → 에이전트 (프론트가 호출하지 않음)
SSR initialData           →  학교 id와 날짜가 모두 일치할 때만 재사용
```

- `getCurrentSite()`가 요청 헤더와 카탈로그를 함께 읽습니다. 홈과 manifest가 저장된 식당을 확인할 때 사용합니다.
- `src/shared/types/index.ts`의 Zod Mini 스키마에서 응답 타입을 추론합니다. 잘못된 기관 정보는 건너뛰고, 요청한 날짜가 아닌 식단이나 손상된 응답은 오류로 처리합니다.
- `useMealView`는 서울 시각과 각 기관의 `activeUntilHour`를 기준으로 현재 끼니와 날짜를 정합니다. 마지막 끼니가 끝나면 다음 날 첫 끼니로 넘어갑니다. 직접 옮긴 날짜는 날짜 버튼을 눌러 자동 모드로 돌아갈 때까지 유지합니다.
- TanStack Query의 식단 키는 학교와 날짜로 구분합니다. 서버에서 조회한 시각부터 5분간 해당 값을 재사용하고, 날짜 이동이 200ms 동안 멈추면 양옆 날짜를 미리 읽습니다. 조회에 실패했거나 탭이 숨겨져 있을 때는 사전 조회를 시작하지 않습니다.
- 홈과 전환 시트의 한 줄 메뉴는 `useMealPreviews`가 식단 화면과 같은 쿼리 키로 조회합니다. 목록마다 타이머 하나가 식당별 마감 시각 중 가장 가까운 시각과 자정에 표시를 갱신합니다. 시트를 닫으면 타이머와 조회 구독을 해제합니다.
- 모바일 스크롤은 프레임마다 CSS 변수 하나를 갱신해 배경을 섞습니다. 식단 사진과 과거 메뉴 검색은 화면당 하나의 대화상자를 공유합니다. 날짜를 바꾸면 진행 중인 사진 검색을 취소합니다.

## 디렉터리

```
src/
  app/              App Router (page.tsx, OG, manifest)
  shared/
    components/     MealLayout, MealSection, Glass, …
    hooks/          useMealQuery, useMealView, useMealPreviews, useMealCarousel
    lib/            catalog, mealService, apiBase, queryKeys
    types/          SitePresentation, PublicDayMenu, …
  sites/
    config.ts       BRAND 상수만
    context.tsx     SiteProvider
    server.ts       getCurrentSite() — proxy 헤더와 카탈로그
  proxy.ts          라우팅·쿠키
public/
  img/              학교별 끼니 배경, 홈 배경 SVG
  icons/            PWA·favicon
  og.png            OG/Twitter 카드
```

## 새 사이트 추가

**기본은 프론트 수정 없음.** 학교는 bap-back 프로바이더 + `presentation`으로만 추가합니다. 카탈로그가 홈, 식당 전환 시트, PWA manifest, MCP `bap_list_providers`에 같이 반영됩니다.

공개 문서: [api.밥.net/docs](https://api.밥.net/docs) · 백엔드 절차: [bap-back README](https://github.com/sspzoa/bap-back#새-프로바이더-추가)

하지 말 것:

- `src/sites/{id}/` 트리, `SITES` 맵, `/kdmhs` 같은 경로 하드코딩
- 클라이언트에서 `bap-site-id` 쿠키를 읽어 라우팅
- API 문서를 프론트에 다시 구현 (Scalar은 백엔드 `/docs`)

필요할 때만:

| 상황 | 프론트에서 할 일 |
|---|---|
| 기존 아침·점심·저녁 에셋 재사용 | 없음. presentation이 `/icon/lunch.svg` 등을 가리키면 됨 |
| 새 끼니 아이콘·배경 | `public/icon`, `public/img`에 파일 추가 후 presentation URL 맞추기 ([배경 그림](#배경-그림) 참고) |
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

API는 별도 저장소 [bap-back](https://github.com/sspzoa/bap-back)에서 **Dokploy**로 배포합니다. 함께 출시할 때는 버전을 맞추고 API를 먼저 배포합니다. 카탈로그가 새 아이콘이나 배경 파일을 가리키는 출시는 웹을 먼저 배포합니다. 순서가 바뀌면 파일이 올라갈 때까지 배경이 비어 보입니다.

로컬 Docker 실행에는 저장소의 `Dockerfile`을 사용할 수 있습니다. Bun 빌드와 `TZ=Asia/Seoul`을 사용하고 기본 이미지에는 광고가 꺼져 있습니다.

Vercel Analytics와 Speed Insights는 `VERCEL=1`인 환경에서만 로드합니다. React Query 개발 도구는 개발 모드에서만 표시합니다.

## 에이전트·기여

코딩 규칙은 [`AGENTS.md`](./AGENTS.md) 참고.

모든 사이트는 `public/og.png`를 공유합니다.
