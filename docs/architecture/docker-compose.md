# Docker Compose 운영 가이드

## 서비스

| 서비스 | 이미지 빌드 타깃 | 포트 | 역할 |
| --- | --- | --- | --- |
| `app` | `app` | `${APP_PORT:-3000}:3000` | Nuxt UI + Nitro API + SQLite |
| `agent` | `agent` | 내부 `2024` | LangGraph Agent Server + Deep Agents |

- `app`은 `agent`가 healthy가 된 뒤 시작한다.
- `agent`는 호스트에 포트를 열지 않고 `expose`만 한다. 브라우저는 앱의 인증된 `/api/agent` 프록시를 사용한다.
- 두 서비스는 `app-data` 볼륨을 `/data`에 공유한다. SQLite 파일은 `/data/idea-note.db`.

## 사전 준비

```bash
cp .env.example .env
```

`.env`에서 최소한 다음을 설정한다.

```env
NUXT_APP_SECRET=<32자 이상>
OPENAI_API_KEY=<선택: 채팅/OCR>
NUXT_OAUTH_GITHUB_CLIENT_ID=<선택>
NUXT_OAUTH_GITHUB_CLIENT_SECRET=<선택>
NUXT_OAUTH_GOOGLE_CLIENT_ID=<선택>
NUXT_OAUTH_GOOGLE_CLIENT_SECRET=<선택>
```

- `NUXT_APP_SECRET`은 세션 쿠키를 봉인하는 데 쓰인다. `openssl rand -base64 32`로 생성한다.
- OAuth를 쓰지 않아도 앱은 실행되지만, 로그인 페이지에 설정 안내가 표시된다.

## OAuth 앱 설정

### GitHub

- GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
- Homepage URL: `http://localhost:3000`
- Authorization callback URL: `http://localhost:3000/auth/github`

### Google

- Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web application)
- Authorized redirect URI: `http://localhost:3000/auth/google`

외부 도메인으로 배포할 때는 `NUXT_APP_URL`과 각 제공자의 callback URL을 그 도메인으로 바꾼다. `APP_PORT`를 3000이 아닌 값으로 바꿨다면 callback URL도 그 포트에 맞춰야 한다.

## 실행

```bash
docker compose up --build
```

- 앱: http://localhost:3000
- 에이전트 상태: 앱의 `/api/health`가 `agent: true`를 반환하는지 확인
- 로그: `docker compose logs -f app agent`
- 중지: `docker compose down`
- 볼륨까지 삭제: `docker compose down -v` (노트 데이터가 사라지므로 주의)

## 로컬 개발 (Docker 없이)

```bash
pnpm install
cp .env.example .env   # NUXT_APP_SECRET, OPENAI_API_KEY 등 설정
pnpm dev               # http://localhost:3000
pnpm agent:dev         # 별도 터미널, http://localhost:2024
```

- `pnpm dev`와 `pnpm agent:dev`를 동시에 실행한다.
- 앱은 기본적으로 `AGENT_URL=http://localhost:2024`를 사용한다. Docker에서는 `NUXT_AGENT_URL`로 오버라이드한다.
- 테스트: `pnpm test` (Vitest), `pnpm test:e2e` (Playwright, 별도 포트 3100).

## 환경 변수

| 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `NUXT_APP_SECRET` | (필수) | 세션 쿠키 봉인 비밀값, 32자 이상 |
| `NUXT_APP_URL` | `http://localhost:3000` | OAuth 콜백 기준 URL |
| `NUXT_OAUTH_GITHUB_CLIENT_ID` / `_SECRET` | 빈 값 | GitHub OAuth |
| `NUXT_OAUTH_GOOGLE_CLIENT_ID` / `_SECRET` | 빈 값 | Google OAuth |
| `OPENAI_API_KEY` | 빈 값 | 채팅 에이전트 + OCR |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI 호환 API |
| `OPENAI_MODEL` | `gpt-4.1-mini` | 채팅 모델 |
| `OCR_MODEL` | `gpt-4.1-mini` | 비전 OCR 모델 |
| `NUXT_DATABASE_PATH` | `/data/idea-note.db` (Compose) | 앱의 SQLite 경로 (Nuxt 런타임 오버라이드) |
| `DATABASE_PATH` | `/data/idea-note.db` (Compose) | 에이전트가 직접 읽는 SQLite 경로 |
| `NUXT_AGENT_URL` | `http://agent:2024` (Compose) | 앱 → 에이전트 내부 URL |
| `NUXT_OPENAI_API_KEY` | 빈 값 | 앱의 OCR용 키 (Nuxt 런타임 오버라이드) |
| `NUXT_OPENAI_BASE_URL` | `https://api.openai.com/v1` | 앱의 OCR용 OpenAI 호환 URL |
| `NUXT_OCR_MODEL` | `gpt-4.1-mini` | 앱의 OCR 모델 |
| `AUTH_TEST_MODE` | 미설정 | `1`일 때만 테스트 로그인 활성화 |
| `APP_PORT` | `3000` | 호스트에 노출할 앱 포트 (3000이 이미 사용 중이면 `APP_PORT=3200`) |

## 백업

SQLite 파일을 복사한다. WAL 모드이므로 앱을 잠시 멈추거나 `sqlite3 .backup`을 사용하는 것이 안전하다.

```bash
docker compose stop app agent
docker run --rm -v idea-note_app-data:/data -v "$PWD":/backup alpine \
  sh -c 'cp /data/idea-note.db /backup/idea-note-$(date +%Y%m%d).db'
docker compose start agent app
```

또는 앱의 `/api/export`로 사용자별 JSON을 내려받을 수 있다.

## 리버스 프록시 (note.steelcup.net)

- nginx는 별도 Docker 프로젝트(`/home/kyi/Projects/nginx`)에서 실행된다.
- `conf/conf.d/note.steelcup.net.conf`가 `https://note.steelcup.net`을 `http://192.168.50.165:3200`으로 프록시한다.
- Let's Encrypt 인증서는 `/etc/letsencrypt/live/note.steelcup.net`에 있고, webroot 갱신 후 `docker exec nginx nginx -s reload` hook을 사용한다.
- `/api/agent/`는 SSE를 위해 `proxy_buffering off`, `proxy_read_timeout 3600s`로 설정한다.
- 상세: [note.steelcup.net 배포 가이드](../deployment/note-steelcup.md)

## 운영 주의

- `agent` 포트를 호스트에 공개하지 않는다.
- HTTPS 뒤에 둘 때 `NUXT_APP_URL`을 실제 도메인으로 설정한다.
- LangGraph `dev` 서버는 스레드를 메모리에 보관한다. 프로덕션에서는 LangSmith Deployment/Agent Server와 영속 checkpointer를 사용한다.
- SQLite는 단일 노드용이다. 다중 인스턴스가 필요하면 Postgres로 이전한다.
- OCR은 비전 모델이 필요하다. 모델이 이미지 입력을 지원하는지 확인한다.
