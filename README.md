# Ducking Idea

떠오른 작은 아이디어를 빠르게 저장하고, 나중에 에이전트와 함께 조합해 게임·앱 제품 계획으로 키우는 개인용 아이디어 관리 앱.

> "지금은 씨앗, 나중에는 제품."

## 기능

- **빠른 캡처**: 상단/사이드바 버튼, ⌘K 검색, 모달에서 제목·본문·유형·태그·URL을 바로 저장
- **노트 관리**: 검색, 유형/상태/태그/즐겨찾기 필터, 정렬, 카드/리스트 보기
- **연결과 발견**: 노트 간 연결, 백링크, 태그 기반 관련 노트, "오늘의 재발견"(무작위 재노출)
- **아이디어 파이프라인**: 씨앗 → 숙성 중 → 검증 중 → 제작 중 → 보관
- **조립실**: 여러 노트를 하나의 제품 브리프로 묶고, 문제/대상/핵심 루프/차별점/리스크/다음 단계 작성
- **에이전트**: LangGraph + Deep Agents 기반 챗봇이 사용자의 노트를 검색·연결·조립
- **모바일 OCR**: 종이 메모를 촬영해 텍스트 추출 → 사용자가 확인 후 저장
- **URL/YouTube**: 링크 저장, 도메인 카드/YouTube 임베드 미리보기
- **소셜 로그인**: GitHub/Google OAuth, 사용자별 노트 분리
- **다크 모드**, 반응형 UI, JSON 내보내기

## 스택

| 영역 | 선택 |
| --- | --- |
| 프레임워크 | Nuxt 4.7 |
| UI | Nuxt UI 4.13 (Tailwind CSS v4) |
| 폰트 | Nanum Gothic (한/영), JetBrains Mono (코드) |
| DB | SQLite (`node:sqlite`, WAL) |
| 인증 | `nuxt-auth-utils` + GitHub/Google OAuth |
| 에이전트 | LangChain 1.x, LangGraph 1.x, Deep Agents, `@langchain/vue` |
| 테스트 | Vitest (단위), Playwright (E2E) |
| 운영 | Docker Compose (app + agent) |

AI SDK는 사용하지 않는다. 챗 UI는 `@langchain/vue`의 `useStream`으로 LangGraph Agent Server에 연결하고, Nuxt UI의 `UChatMessages`/`UChatPrompt`에 LangChain 메시지를 매핑한다.

## 아키텍처

```
브라우저 (Nuxt UI)
   │  세션 쿠키
   ▼
Nuxt 앱 :3000
   ├─ Nitro API + SQLite (/data/idea-note.db)
   └─ /api/agent 프록시 (인증)
          │
          ▼
LangGraph Agent Server :2024
   ├─ idea_agent (Deep Agents)
   ├─ 노트/조립 도구 (userId 스코프)
   └─ 같은 SQLite 볼륨
```

자세한 내용: [docs/architecture/overview.md](docs/architecture/overview.md)

## 빠른 시작 (Docker Compose)

```bash
cp .env.example .env
# .env에서 NUXT_APP_SECRET(32자 이상)을 설정
docker compose up --build

# 호스트 3000 포트가 이미 사용 중이면
APP_PORT=3200 docker compose up --build
```

- 앱: http://localhost:3000 (또는 `APP_PORT`로 지정한 포트)
- 에이전트 상태: `GET /api/health` → `{ "ok": true, "agent": true }`

### 운영 배포 (note.steelcup.net)

현재 이 서버에서는 다음 구성으로 운영 중이다.

- DNS: `note.steelcup.net` → `14.36.90.163`
- TLS: Let's Encrypt (`/etc/letsencrypt/live/note.steelcup.net`)
- Nginx(Docker): `https://note.steelcup.net` → `http://192.168.50.165:3200`
- 앱: `APP_PORT=3200`, `NUXT_APP_URL=https://note.steelcup.net`

자세한 설정과 OAuth 키를 얻는 방법: [docs/deployment/note-steelcup.md](docs/deployment/note-steelcup.md)

### OAuth 설정

GitHub OAuth App:
- Homepage URL: `http://localhost:3000`
- Authorization callback URL: `http://localhost:3000/auth/github`

Google OAuth Client (Web):
- Authorized redirect URI: `http://localhost:3000/auth/google`

`.env`:

```env
NUXT_OAUTH_GITHUB_CLIENT_ID=...
NUXT_OAUTH_GITHUB_CLIENT_SECRET=...
NUXT_OAUTH_GOOGLE_CLIENT_ID=...
NUXT_OAUTH_GOOGLE_CLIENT_SECRET=...
```

OAuth를 설정하지 않아도 앱은 실행되며, 로그인 페이지에 설정 안내가 표시된다.

### 채팅/OCR 모델

```env
OPENAI_API_KEY=...
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4.1-mini
OCR_MODEL=gpt-4.1-mini
```

OpenAI 호환 API라면 `OPENAI_BASE_URL`만 바꿔 사용할 수 있다. OCR은 이미지 입력을 지원하는 모델이 필요하다.

## 로컬 개발

```bash
pnpm install
cp .env.example .env
pnpm dev          # http://localhost:3000
pnpm agent:dev    # 별도 터미널, http://localhost:2024
```

- Node 24 이상.
- `pnpm dev`는 Nuxt 앱, `pnpm agent:dev`는 LangGraph Agent Server를 실행한다.
- 앱은 기본적으로 `AGENT_URL=http://localhost:2024`를 사용한다.

## 테스트

```bash
pnpm test        # Vitest 단위 + 에이전트 통합 테스트 (mock OpenAI)
pnpm test:e2e    # Playwright E2E (포트 3100, AUTH_TEST_MODE=1, mock vision)
pnpm build       # 프로덕션 빌드
```

E2E는 별도 SQLite DB(`.data/e2e.db`)와 테스트 전용 로그인(`/api/auth/test`, `AUTH_TEST_MODE=1`)을 사용한다. 프로덕션에서는 테스트 로그인을 켜지 않는다.

현재 검증 상태:
- Vitest: 27개 통과 (26 unit + 1 agent integration)
  - mock OpenAI 서버로 `idea_agent` 실행 → `search_notes` → `create_assembly` → SQLite 조립/노트 확인
- Playwright: 10개 통과 (인증, 노트 CRUD/검색/연결, 조립, 모바일, 채팅 오프라인, mock vision OCR)
- `pnpm build` 통과
- LangGraph 서버 `/ok` 및 `idea_agent` 그래프 등록 확인
- Docker Compose app + agent healthy, `/api/health` → `{"ok":true,"agent":true}`

## 프로젝트 구조

```
app/                 Nuxt UI (pages, components, layouts, composables, utils)
server/              Nitro API, SQLite repository, auth middleware/routes
agent/               LangGraph + Deep Agents 그래프와 도구
shared/              타입과 Zod 스키마
tests/unit/          Vitest
tests/e2e/           Playwright
docs/                설계/조사 문서
reports/             리서치 보고서
research_notes/      리서치 원본 노트
```

## 문서

- [문서 인덱스](docs/README.md)
- [Nuxt UI 쇼케이스 디자인 조사](docs/showcase/nuxt-ui-showcase-research.md)
- [타이포그래피](docs/design/typography.md)
- [아키텍처 개요](docs/architecture/overview.md)
- [Docker Compose 운영](docs/architecture/docker-compose.md)
- [아이디어 노트 관리 전략 보고서](reports/아이디어%20노트%20관리%20전략.md)

## 로드맵

- [x] Nuxt UI 기반 UI, 나눔고딕/제트브레인즈 모노
- [x] 노트 CRUD, 태그, 검색/필터, 즐겨찾기, 연결/백링크
- [x] 조립실(제품 브리프)
- [x] GitHub/Google 소셜 로그인, 사용자별 데이터 분리
- [x] LangGraph/Deep Agents 에이전트 + `@langchain/vue` 채팅
- [x] 모바일 OCR 진입점, URL/YouTube 저장
- [x] Docker Compose (app + agent)
- [ ] 에이전트 서브에이전트/그래프 하네스 확장
- [ ] 임베딩 기반 관련 노트 추천, 세맨틱 검색
- [ ] 조립 브리프에서 작업 항목/일정으로 내보내기
- [ ] Postgres/LangGraph checkpointer로 다중 인스턴스 지원

## 알려진 한계

- LangGraph `dev` 서버는 스레드를 메모리에 보관하므로 재시작 시 대화 스레드가 사라질 수 있다. 노트/조립은 SQLite에 남는다.
- SQLite는 단일 노드용이다. 팀/다중 인스턴스 확장 시 Postgres로 이전한다.
- OCR은 비전 모델과 API 키가 필요하다. 키가 없으면 503을 반환하고 UI에 안내한다.
- OAuth 제공자별 callback URL을 정확히 등록해야 한다.
