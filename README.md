<p align="center">
  <img src="public/brand/readme-banner-v2.png" alt="Ducking Idea" width="100%">
</p>

# Ducking Idea

떠오른 작은 아이디어를 빠르게 저장하고, 나중에 에이전트와 함께 조합해 게임·앱 제품 계획으로 키우는 개인용 아이디어 관리 앱.

> "지금은 씨앗, 나중에는 제품."

## 기능

- **빠른 캡처**: 플로팅 오리 버튼에서 `+`/에이전트가 펼쳐지는 quick actions, 사이드바 버튼, ⌘K 검색, 본문 중심 모달(제목·유형 입력 없음)
- **자동 제목/유형**: 본문 첫 줄에서 제목 자동 생성, 유형은 기본값 + 에이전트가 추론
- **노트 관리**: 검색, 상태/태그/즐겨찾기 필터, 정렬, 카드/리스트 보기
- **사진 첨부**: 새 아이디어 모달과 노트 상세에서 이미지 업로드·삭제, 모바일 사진 선택, `/data/uploads` 저장
- **연결과 발견**: 노트 간 연결, 백링크, 태그 기반 관련 노트, "오늘의 재발견"(무작위 재노출)
- **아이디어 파이프라인**: 씨앗 → 숙성 중 → 검증 중 → 제작 중 → 보관, 상태 칸 클릭 시 해당 상태로 노트 필터링
- **어셈블**: 여러 노트를 하나의 제품 브리프로 묶고, 문제/대상/핵심 루프/차별점/리스크/다음 단계 작성
- **플로팅 에이전트**: 모든 페이지에서 플로팅 버튼으로 채팅 팝업을 열고, 페이지 이동에도 대화 상태 유지
- **에이전트**: LangGraph + Deep Agents 기반 챗봇이 사용자의 노트를 검색·연결·어셈블
- **웹페이지 분석**: 채팅에 URL을 보내면 페이지를 읽어 요약하고 노트 초안 작성
- **모바일 OCR**: 종이 메모를 촬영해 텍스트 추출 → 사용자가 확인 후 저장
- **URL/YouTube**: 링크 저장, 도메인 카드/YouTube 임베드 미리보기
- **소셜 로그인**: GitHub/Google OAuth, 사용자별 노트 분리
- **한/영 UI**: 리소스 기반 i18n, 브라우저 언어 자동 감지 + 수동 전환
- **아이콘 컨트롤**: 라이트/다크 토글, 언어 전환
- **다크 모드**, 반응형 UI, JSON 내보내기

## 스택

| 영역 | 선택 |
| --- | --- |
| 프레임워크 | Nuxt 4.7 |
| UI | Nuxt UI 4.13 (Tailwind CSS v4) |
| 폰트 | Nanum Gothic (한/영), JetBrains Mono (코드) |
| DB | SQLite (`node:sqlite`, WAL) |
| 인증 | `nuxt-auth-utils` + GitHub/Google OAuth |
| i18n | `@nuxtjs/i18n` (한국어/English, 리소스 파일) |
| 에이전트 | LangChain 1.x, LangGraph 1.x, Deep Agents, `@langchain/vue` |
| 모델 | Steelcup vLLM `DeepSeek-V4.1-Flash-1214` |
| 테스트 | Vitest (단위), Playwright (E2E) |
| 운영 | Docker Compose (app + agent) |

AI SDK는 사용하지 않는다. 챗 UI는 `@langchain/vue`의 `useStream`으로 LangGraph Agent Server에 연결하고, Nuxt UI의 `UChatMessages`/`UChatPrompt`/`UChatReasoning`/`UChatTool`/`UChatShimmer`에 LangChain 메시지를 매핑한다.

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
   ├─ 노트/어셈블 도구 (userId 스코프)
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
OPENAI_BASE_URL=http://192.168.50.29:8000/v1
OPENAI_MODEL=DeepSeek-V4.1-Flash-1214
OCR_MODEL=DeepSeek-V4.1-Flash-1214
```

현재 운영 환경은 Steelcup vLLM의 `DeepSeek-V4.1-Flash-1214`에 연결되어 있다. OpenAI 호환 API라면 `OPENAI_BASE_URL`과 모델명만 바꿔 사용할 수 있다. OCR은 이미지 입력을 지원하는 모델이 필요하다.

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
pnpm test            # Vitest 단위 + mock 에이전트 통합 테스트
pnpm test:real-agent # 실제 Steelcup 모델로 idea_agent 도구 호출 검증
pnpm test:e2e        # Playwright E2E (포트 3100, AUTH_TEST_MODE=1, mock vision)
pnpm build           # 프로덕션 빌드
```

E2E는 별도 SQLite DB(`.data/e2e.db`)와 테스트 전용 로그인(`/api/auth/test`, `AUTH_TEST_MODE=1`)을 사용한다. 프로덕션에서는 테스트 로그인을 켜지 않는다.

현재 검증 상태:
- Vitest: 37개 통과 + 실제 모델 테스트 1개(기본 skip)
  - mock OpenAI 서버로 `idea_agent` 실행 → `search_notes` → `create_assembly` → SQLite 어셈블/노트 확인
  - `RUN_REAL_AGENT=1`로 실제 `DeepSeek-V4.1-Flash-1017` 모델의 `search_notes` 호출 확인 (통과)
- Playwright: 16개 통과 (인증, 노트 CRUD/검색/연결/사진 첨부, 빠른 캡처 사진, 파이프라인 상태 필터, 상세 페이지 새 노트 이동, 어셈블, 모바일, 플로팅 채팅/전송 버튼, mock vision OCR, 테마/언어 전환)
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
- [UI 점검 기록](docs/product/ui-audit.md)
- [타이포그래피](docs/design/typography.md)
- [아키텍처 개요](docs/architecture/overview.md)
- [Docker Compose 운영](docs/architecture/docker-compose.md)
- [YouTube 영상 분석 계획](docs/architecture/youtube-analysis-plan.md)
- [아이디어 노트 관리 전략 보고서](reports/아이디어%20노트%20관리%20전략.md)

## 로드맵

- [x] Nuxt UI 기반 UI, 나눔고딕/제트브레인즈 모노
- [x] 노트 CRUD, 태그, 검색/필터, 즐겨찾기, 연결/백링크
- [x] 어셈블(제품 브리프)
- [x] GitHub/Google 소셜 로그인, 사용자별 데이터 분리
- [x] LangGraph/Deep Agents 에이전트 + `@langchain/vue` 채팅
- [x] 모바일 OCR 진입점, URL/YouTube 저장
- [x] 한/영 i18n + 브라우저 언어 자동 감지 + 아이콘 전환
- [x] 제목/유형 입력 제거, 본문 기반 자동 제목
- [x] Steelcup vLLM 모델 연동 및 실제 모델 도구 호출 검증
- [x] Docker Compose (app + agent)
- [ ] 에이전트 서브에이전트/그래프 하네스 확장
- [ ] 임베딩 기반 관련 노트 추천, 세맨틱 검색
- [ ] 어셈블 브리프에서 작업 항목/일정으로 내보내기
- [ ] Postgres/LangGraph checkpointer로 다중 인스턴스 지원

## 알려진 한계

- LangGraph `dev` 서버는 스레드를 메모리에 보관하므로 재시작 시 대화 스레드가 사라질 수 있다. 노트/어셈블은 SQLite에 남는다.
- SQLite는 단일 노드용이다. 팀/다중 인스턴스 확장 시 Postgres로 이전한다.
- OCR은 비전 모델과 API 키가 필요하다. 키가 없으면 503을 반환하고 UI에 안내한다.
- OAuth 제공자별 callback URL을 정확히 등록해야 한다.

## 라이선스

MIT License. Copyright (c) 2026 Ducking Idea contributors.

포함된 폰트·아이콘·의존성 고지는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 정리되어 있다.
