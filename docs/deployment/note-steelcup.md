# note.steelcup.net 배포 가이드

## 현재 구성

- **DNS**: `note.steelcup.net` A 레코드 → `14.36.90.163`
- **TLS**: Let's Encrypt, `/etc/letsencrypt/live/note.steelcup.net`
  - 만료: 2027-03-10
  - 발급: Docker certbot + webroot
- **Nginx**: Docker 컨테이너 `nginx` (`/home/kyi/Projects/nginx`)
  - 설정: `conf/conf.d/note.steelcup.net.conf`
  - 프록시: `https://note.steelcup.net` → `http://192.168.50.165:3200`
  - SSE(`/api/agent/`)는 버퍼링 없이 1시간 타임아웃
- **앱**: Docker Compose `idea-note`
  - `app`: `0.0.0.0:3200 -> 3000` (호스트 3000은 다른 프로젝트가 사용 중)
  - `agent`: 내부 `2024`
  - 앱 `.env`: `NUXT_APP_URL=https://note.steelcup.net`, `APP_PORT=3200`
- **현재 로그인 제공자**: 설정됨 (`/api/auth/providers` → `github:true, google:true`)
  - 로그인 페이지에 GitHub/Google 버튼이 표시된다.
  - 아래 callback URL이 OAuth 앱에 정확히 등록되어 있어야 한다.

## 1. DNS 확인

```bash
getent hosts note.steelcup.net
# 14.36.90.163 note.steelcup.net
```

A 레코드가 서버 공인 IP를 가리켜야 Let's Encrypt HTTP-01 challenge가 성공한다.

## 2. 인증서 발급/갱신

기존 Mattermost/vLLM과 동일하게 **webroot + Docker certbot**을 사용했다.

```bash
docker run --rm \
  -v /etc/letsencrypt:/etc/letsencrypt \
  -v /home/kyi/Projects/nginx/certbot/www:/var/www/certbot \
  certbot/certbot certonly --webroot -w /var/www/certbot \
  -d note.steelcup.net --cert-name note.steelcup.net \
  --key-type ecdsa --non-interactive --agree-tos --no-eff-email \
  --disable-hook-validation \
  --renew-hook "docker exec nginx nginx -s reload"
```

- Nginx HTTP 블록의 `/.well-known/acme-challenge/`가 `/var/www/certbot`을 서빙한다.
- Docker certbot이 renewal 설정에 컨테이너 경로를 기록하므로, 호스트 certbot이 갱신할 수 있도록 `webroot_path`를 `/home/kyi/Projects/nginx/certbot/www`로 수정했다.
- 호스트의 `snap.certbot.renew.timer`가 주기적으로 갱신하며, `renew_hook`이 nginx를 reload한다.

확인:

```bash
openssl s_client -servername note.steelcup.net -connect note.steelcup.net:443 </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates
curl -sSI https://note.steelcup.net/
```

## 3. Nginx 프록시

`/home/kyi/Projects/nginx/conf/conf.d/note.steelcup.net.conf`:

- HTTP: ACME challenge + HTTPS redirect
- HTTPS: Let's Encrypt 인증서, HSTS/보안 헤더
- `client_max_body_size 20M` (OCR 이미지 업로드)
- `/api/agent/`: SSE 버퍼링 off, `proxy_read_timeout 3600s`
- `/`: `proxy_pass http://192.168.50.165:3200`

적용:

```bash
docker exec nginx nginx -t
docker exec nginx nginx -s reload
```

호스트 LAN IP가 바뀌면 `proxy_pass`의 IP도 함께 바꾼다.

## 4. 앱 `.env`

`.env`는 git에 커밋하지 않는다. 현재 생성된 값:

```env
NUXT_APP_SECRET=<openssl rand -base64 32로 생성>
NUXT_APP_URL=https://note.steelcup.net
APP_PORT=3200

NUXT_OAUTH_GITHUB_CLIENT_ID=
NUXT_OAUTH_GITHUB_CLIENT_SECRET=
NUXT_OAUTH_GOOGLE_CLIENT_ID=
NUXT_OAUTH_GOOGLE_CLIENT_SECRET=

OPENAI_API_KEY=<Steelcup vLLM 키>
OPENAI_BASE_URL=http://192.168.50.29:8000/v1
OPENAI_MODEL=DeepSeek-V4.1-Flash-1017
OCR_MODEL=DeepSeek-V4.1-Flash-1017
```

값을 채운 뒤:

```bash
docker compose up -d
```

- `NUXT_APP_SECRET` 변경 시 기존 로그인 세션이 모두 해제된다.
- `AUTH_TEST_MODE=1`은 운영에서 절대 설정하지 않는다.

## 5. 로그인(OAuth) 설정값 얻는 곳

### GitHub OAuth

1. https://github.com/settings/developers → **OAuth Apps** → **New OAuth App**
2. 입력:
   - Application name: `Ducking Idea`
   - Homepage URL: `https://note.steelcup.net`
   - Authorization callback URL: `https://note.steelcup.net/auth/github`
3. **Client ID** 복사
4. **Generate a new client secret** → secret 복사
5. `.env`에 설정:
   ```env
   NUXT_OAUTH_GITHUB_CLIENT_ID=...
   NUXT_OAUTH_GITHUB_CLIENT_SECRET=...
   ```

### Google OAuth

1. https://console.cloud.google.com/ → 프로젝트 생성/선택
2. **APIs & Services** → **OAuth consent screen**
   - User type: External
   - App name, support email, developer contact 입력
   - Scopes: `openid`, `email`, `profile`
   - Testing 상태라면 **Test users**에 로그인할 계정 추가
3. **Credentials** → **Create credentials** → **OAuth client ID** → **Web application**
4. 입력:
   - Authorized JavaScript origins: `https://note.steelcup.net`
   - Authorized redirect URIs: `https://note.steelcup.net/auth/google`
5. **Client ID**, **Client secret** 복사
6. `.env`에 설정:
   ```env
   NUXT_OAUTH_GOOGLE_CLIENT_ID=...
   NUXT_OAUTH_GOOGLE_CLIENT_SECRET=...
   ```

### 모델 API 키 (채팅 에이전트 + OCR)

현재 운영 환경은 Steelcup vLLM의 `DeepSeek-V4.1-Flash-1017`을 사용한다.

1. 키를 발급/확인해 `.env`에 설정:
   ```env
   OPENAI_API_KEY=...
   OPENAI_BASE_URL=http://192.168.50.29:8000/v1
   OPENAI_MODEL=DeepSeek-V4.1-Flash-1017
   OCR_MODEL=DeepSeek-V4.1-Flash-1017
   ```
2. OpenAI 호환 API(OpenRouter, 로컬 게이트웨이 등)를 쓰면 URL/모델명만 바꾼다.
3. 앱과 에이전트 모두 같은 `OPENAI_API_KEY`를 사용한다. Compose가 앱에는 `NUXT_OPENAI_API_KEY`로 매핑한다.
4. 실제 모델 도구 호출 검증:
   ```bash
   RUN_REAL_AGENT=1 pnpm test:real-agent
   ```
   `search_notes`가 실제 모델에서 호출되는지 확인한다.

### 세션 비밀값

외부 서비스가 아니라 직접 생성한다.

```bash
openssl rand -base64 32
```

## 6. 설정 후 확인

```bash
# OAuth 제공자 활성화 확인
curl -sS https://note.steelcup.net/api/auth/providers
# {"github":true,"google":true}

# 앱/에이전트 상태
curl -sS https://note.steelcup.net/api/health
# {"ok":true,"agent":true}
```

브라우저에서 https://note.steelcup.net/login 을 열어 GitHub/Google 버튼이 보이면 완료다.

## 문제 해결

- **로그인 후 callback 오류**: OAuth 앱의 callback URL과 `.env`의 `NUXT_APP_URL`이 정확히 같은지 확인한다.
- **Google `redirect_uri_mismatch`**: Authorized redirect URI에 `/auth/google`이 정확히 등록됐는지 확인한다.
- **인증서 갱신 실패**: `/etc/letsencrypt/renewal/note.steelcup.net.conf`의 `webroot_path`가 호스트 경로인지 확인한다.
- **502/연결 거부**: 앱이 `3200`에서 healthy인지, nginx의 `proxy_pass` IP/포트가 맞는지 확인한다.
- **SSE 끊김**: `/api/agent/` location의 `proxy_buffering off`, `proxy_read_timeout 3600s`가 유지되는지 확인한다.
