# 아키텍처 개요

## 시스템 구성

```
브라우저 (Nuxt UI)
   │  세션 쿠키 (nuxt-auth-utils)
   ▼
Nuxt 앱 :3000
   ├─ Nitro API (/api/notes, /api/assemblies, /api/ocr ...)
   ├─ SQLite (/data/idea-note.db, WAL)
   └─ /api/agent 프록시 ──────────────┐
                                      ▼
                            LangGraph Agent Server :2024
                            ├─ Deep Agents 그래프 (idea_agent)
                            ├─ 노트/어셈블 도구 (userId 스코프)
                            └─ 같은 SQLite 볼륨 직접 접근
```

- **앱과 에이전트를 분리**한 이유: 나중에 그래프 노드·서브에이전트·하네스를 추가해도 Nuxt UI/API를 다시 배포하지 않아도 된다.
- 에이전트 서버는 외부에 노출하지 않고(`expose`만), 브라우저는 인증된 `/api/agent` 프록시를 통해서만 접근한다.
- 앱과 에이전트가 같은 SQLite 볼륨을 공유한다. SQLite는 WAL + `busy_timeout`으로 짧은 동시 쓰기를 처리한다. 단일 사용자/소규모 개인용에 적합하며, 다중 인스턴스로 확장할 때는 Postgres로 이전한다.

## 인증

- `nuxt-auth-utils`의 sealed cookie 세션을 사용한다. 세션 비밀값은 `NUXT_APP_SECRET`(32자 이상)에서 파생된다.
- `runtimeConfig.session.maxAge`를 30일로 설정해 persistent cookie(`Max-Age=2592000`, HttpOnly, Secure, SameSite=Lax)로 유지한다. Safari/iOS에서 세션 쿠키가 사라지는 문제를 방지한다.
- 소셜 로그인: GitHub, Google. 최초 로그인 시 `users` 테이블에 자동 생성된다.
- OAuth 콜백: `/auth/github`, `/auth/google`.
- `server/middleware/auth.ts`가 `/api/*`를 보호하고, `event.context.userId`를 설정한다. 예외: `/api/health`, `/api/auth/*`, `/api/_auth/*`.
- 모든 노트·태그·통계·어셈블·내보내기 쿼리는 `user_id`로 스코프된다.
- E2E 테스트용 `POST /api/auth/test`는 `AUTH_TEST_MODE=1`일 때만 동작한다. 프로덕션에서는 절대 켜지 않는다.

## 데이터 모델

| 테이블 | 역할 |
| --- | --- |
| `users` | OAuth 사용자. `provider + provider_id` 유니크 |
| `notes` | 아이디어 노트. `user_id`, 제목/본문/유형/상태/즐겨찾기/URL, 등록 위치(`latitude`/`longitude`/`location_accuracy`, 권한 거부·확인 실패·도입 전 노트는 NULL) |
| `tags` | 태그 이름(대소문자 무시 유니크) |
| `note_tags` | 노트-태그 N:M |
| `note_attachments` | 노트 사진. 파일은 `/data/uploads`에 저장하고 메타데이터만 DB에 보관 |
| `links` | 노트 간 방향성 연결. 상세에서 양방향으로 조회 |
| `assemblies` | 제품 어셈블(브리프). `user_id` |
| `assembly_notes` | 어셈블-노트 N:M |

노트 유형: `idea`, `app`, `game`, `mechanic`, `content`, `link`, `other`  
노트 상태: `seed` → `incubating` → `validating` → `building` → `archived`  
어셈블 상태: `draft`, `active`, `archived`

UI에서는 제목·유형 입력을 노출하지 않는다. 제목은 본문 첫 줄에서 자동 생성되고, 유형은 기본 `idea`로 저장된 뒤 에이전트가 내용을 보고 보정할 수 있다.

## API

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/notes` | 검색(`q`), 유형/상태/태그/즐겨찾기 필터, 정렬, 페이지네이션 |
| POST | `/api/notes` | 노트 생성 |
| GET | `/api/notes/:id` | 노트 + 연결/백링크/관련 노트 |
| PATCH | `/api/notes/:id` | 노트 수정 |
| DELETE | `/api/notes/:id` | 노트 삭제(연결/태그 cascade) |
| POST | `/api/notes/:id/links` | 노트 연결 |
| DELETE | `/api/notes/:id/links/:targetId` | 연결 해제 |
| POST | `/api/notes/:id/attachments` | 노트 사진 업로드(multipart, 최대 10MB) |
| DELETE | `/api/notes/:id/attachments/:attachmentId` | 노트 사진 삭제 |
| GET | `/api/notes/:id/attachments/:attachmentId/file` | 노트 사진 파일(인증 필요) |
| GET | `/api/tags` | 사용자 태그 + 사용 횟수 |
| GET | `/api/stats` | 사용자 통계 |
| GET | `/api/random-note` | 재발견용 무작위 노트 |
| GET/POST | `/api/assemblies` | 어셈블 목록/생성 |
| GET/PATCH/DELETE | `/api/assemblies/:id` | 어셈블 상세/수정/삭제 |
| POST/DELETE | `/api/assemblies/:id/notes` | 어셈블에 노트 추가/제거 |
| GET | `/api/export` | 사용자 데이터 JSON 내보내기 |
| POST | `/api/ocr` | 종이 메모 이미지 → 텍스트 |
| ANY | `/api/agent/*` | LangGraph Agent Server 프록시(인증 필요) |
| GET | `/api/health` | 앱/에이전트 상태 |

## 에이전트

- 그래프: `agent/graph.ts`의 `createDeepAgent({ model, tools, systemPrompt })`.
- 모델: Steelcup vLLM `DeepSeek-V4.1-Flash-1214` (`OPENAI_BASE_URL=http://192.168.50.29:8000/v1`, `OPENAI_MODEL=DeepSeek-V4.1-Flash-1214`, 키는 `.env`). OpenAI 호환 API로 교체 가능.
- 도구: `search_notes`, `get_note`, `list_recent_notes`, `create_note`, `update_note`, `link_notes`, `list_tags`, `get_stats`, `resurface_ideas`, `create_assembly`, `get_assembly`, `list_assemblies`, `add_note_to_assembly`, `read_web_page`.
- 웹페이지 분석(`read_web_page`, `agent/web-page.ts`): 페이지의 제목·설명·본문을 읽어 요약하고 노트 초안을 만든다(저장 전 확인). 사용자가 채팅에 직접 적은 URL만 읽으며, 메인 에이전트에만 있고 `task` 서브에이전트에는 없다. 공인 IP의 80/443 포트만 연결하고 DNS 결과와 리다이렉트도 검사한다. 본문은 20,000자까지이며, JavaScript로만 그리는 페이지와 영상 내용은 읽지 못한다.
- 사용자 스코프: `/api/agent` 프록시가 세션의 사용자 ID를 `config.configurable.userId`에 넣고(브라우저 값은 버림), 각 도구가 이를 읽어 repository를 호출한다.
- 프론트엔드: `@langchain/vue`의 `useStream({ apiUrl: '/api/agent', assistantId: 'idea_agent' })`. AI SDK는 사용하지 않는다.
- UI는 별도 `/chat` 페이지가 아니라 전역 플로팅 채팅(`ChatDock`)이다. 레이아웃에 한 번 마운트해 페이지 이동에도 `useStream` 상태와 입력이 유지된다. `useChatPanel`이 열기/닫기/새 대화/프롬프트 전달을 관리한다.
- 채팅 UI는 `UChatMessages`, `UChatReasoning`, `UChatTool`, `UChatPrompt`, `UChatPromptSubmit`, `UChatShimmer`을 사용한다. `ChatComposer`가 prompt와 footer 전송 버튼을 캡슐화한다.
- 메시지는 `UChatMessages`의 `#content` 슬롯에서 렌더링하고, prompt는 `#footer` 슬롯에 두어 메시지 목록 하단에 고정한다. 전송 버튼은 `UChatPrompt`의 `#footer` 슬롯에 두어 입력 영역과 분리한다.
- 도구 호출은 assistant 메시지의 part로 병합해 `UChatTool`로 reasoning/text와 같은 순서로 표시한다. reasoning 콘텐츠 블록은 `UChatReasoning`으로 접이식 표시한다.
- 전송 버튼은 입력이 비어 있으면 disabled, 오류 상태에서는 reload를 제공한다.
- `/api/agent` 프록시는 요청 전에 Agent Server `/ok`를 확인하고, 오프라인이면 503을 반환한다.
- Nuxt UI의 `UChatMessages`/`UChatPrompt`는 AI SDK 전용이 아니라 `messages`/`status` prop 기반이므로, LangChain 메시지를 `{ id, role, parts }`로 매핑해 사용한다.
- 로컬 `langgraph dev` 서버는 스레드를 메모리에 보관한다. 컨테이너 재시작 시 대화 스레드가 사라질 수 있다. 노트/어셈블 데이터는 SQLite에 남는다.

## 모바일 OCR

1. 사용자가 `accept="image/*" capture="environment"` 입력으로 종이 메모를 촬영한다.
2. 클라이언트에서 최대 1600px/JPEG 0.82로 리사이즈해 업로드한다.
3. `/api/ocr`가 OpenAI 호환 비전 모델에 이미지와 추출 프롬프트를 보낸다.
4. 추출 텍스트를 편집 가능한 본문에 채우고, **사용자가 확인한 뒤 저장**한다.
5. OCR은 `OPENAI_API_KEY`와 비전 지원 모델이 필요하다. 키가 없으면 503과 안내 메시지를 반환한다.

## URL / YouTube

- 노트의 `url` 필드에 YouTube 또는 일반 사이트 URL을 저장한다.
- 입력 시 `https://`를 자동 보정한다.
- 상세 화면에서 YouTube는 임베드, 일반 사이트는 도메인 링크 카드로 보여준다.
- 에이전트 도구도 `url`을 저장/수정할 수 있다.

## UI / i18n

- `@nuxtjs/i18n`의 `no_prefix` 전략으로 한국어/English 리소스를 사용한다. 브라우저 언어를 자동 감지하고, 사이드바의 지구본 아이콘으로 수동 전환한다.
- 라이트/다크 토글은 아이콘 버튼이다. 테마 프리셋은 현재 제외(추후 검토).
- `UApp`의 `locale`에 Nuxt UI 로케일을 연결해 내장 컴포넌트 문자열도 현지화한다.
- `RelativeTime`은 현재 로케일 기준 상대 시간을 표시한다.

## 테스트

- 단위: Vitest — repository(사용자 스코프/사진 첨부 포함), 포맷/URL/채팅 매핑 유틸(추론/도구 턴 포함), Zod 부분 수정 스키마.
- 통합: mock OpenAI 호환 서버를 띄우고 `idea_agent`를 직접 실행한다. `configurable.userId`를 전달해 `search_notes` → `create_assembly` 도구가 실제로 호출되는지, SQLite에 어셈블과 2개 노트가 저장되는지 검증한다.
- 실제 모델: `RUN_REAL_AGENT=1 pnpm test:real-agent`로 Steelcup vLLM 모델의 `search_notes` 호출을 검증한다(기본은 skip).
- E2E: Playwright — 인증/로그아웃/사용자 분리, 노트 CRUD/검색/즐겨찾기/연결/사진 첨부, 어셈블 생성/노트 추가/브리프/에이전트 이동, 모바일 메뉴/OCR 진입점, 채팅 오프라인 상태, mock vision `/api/ocr`, 테마/언어 전환.
- E2E는 `AUTH_TEST_MODE=1`, 별도 SQLite DB(`.data/e2e.db`), mock OpenAI 서버(`:4010`)를 사용한다.

## 보안/한계

- 에이전트 서버는 외부 포트를 열지 않으며 자체 인증이 없다. `server/utils/agent-gateway.ts`가 경계다: 채팅이 쓰는 요청(`commands`의 `run.start`, `stream/events`, `state`, `history`, `runs`, 실행 취소)만 넘기고, 대화마다 `metadata.owner`를 기록해 본인 것만 허용한다. 그 밖의 경로는 404다. 새 SDK 기능이 다른 경로를 쓰면 여기에 추가해야 한다.
- 마크다운(노트, 브리프, 채팅)은 웹페이지를 읽은 에이전트가 쓸 수 있으므로 CSP `img-src`/`media-src`로 외부 이미지·미디어를 불러오지 않는다(프로필 사진 도메인만 예외). 링크는 눌러야 열린다.
- OCR은 업로드한 이미지(data URL)만 받는다. 주소를 받으면 모델 서버가 내부망 주소까지 가져온다.
- 웹페이지 본문 추출(`agent/extract-html.mjs`)은 별도 스레드에서 10초 제한으로, 한 번에 하나씩 돈다. 중첩이 깊은 20 KB 문서만으로 1분이 걸려 에이전트 전체가 멈출 수 있기 때문이다.
- OAuth 비밀값과 세션 비밀값은 `.env`로만 주입하고 커밋하지 않는다.
- SQLite는 단일 노드에 적합하다. 다중 인스턴스/팀 단위로 확장하려면 Postgres + LangGraph checkpointer로 이전한다.
- LangGraph dev 서버는 개발용이다. 프로덕션에서는 LangSmith Deployment 또는 자체 호스팅 Agent Server를 사용한다.
