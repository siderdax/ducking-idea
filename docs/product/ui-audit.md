# UI 점검 기록 (Playwright)

점검일: 2026-12-11  
방법: 테스트 로그인(`AUTH_TEST_MODE=1`)으로 우회해 데스크톱(1280×900)과 모바일(390×844)에서 주요 화면을 캡처하고 레이아웃/문구/오버플로를 확인했다. OAuth 로그인 때문에 막히는 경우 테스트 세션으로 진입했다.

## 점검 화면

- `/login` (데스크톱/모바일)
- `/` 대시보드
- `/notes` 목록
- `/notes/:id` 상세
- `/assemblies` 목록
- `/assemblies/:id` 상세
- 플로팅 에이전트 채팅 (모든 페이지)
- 새 아이디어 모달 (데스크톱/모바일)

## 발견 및 수정

### 1. 새 아이디어 입력란이 좁음

- **문제**: 모달이 좁고(`max-w-xl`) 입력란이 답답함.
- **수정**:
  - 모달 폭을 `w-[calc(100vw-2rem)] sm:max-w-2xl`로 확대.
  - 본문/링크/태그 입력을 `w-full`로 통일.
  - 모달 상단에 제목/설명 헤더 추가.
- **결과**: 데스크톱·모바일 모두 입력란이 사용 가능한 폭을 사용.

### 2. 제목/유형 입력 제거

- **문제**: 빠른 캡처에 제목·유형을 입력하는 마찰.
- **수정**:
  - 제목 입력 제거. 본문 첫 줄에서 제목 자동 생성.
  - 유형 선택 제거. 기본 `idea`로 저장하고 에이전트가 추론/보정.
  - 노트 상세에서도 제목/유형 입력을 제거하고 자동 제목을 표시.
- **결과**: 본문·링크·태그만으로 저장 가능.

### 3. 카드에서 제목/본문 중복

- **문제**: 자동 제목이 본문 첫 줄과 같아 카드에서 같은 문장이 두 번 보임.
- **수정**: 카드 요약은 본문의 **두 번째 줄부터** 사용.

### 4. URL 카드 라벨 중복

- **문제**: 카드 헤더 "URL"과 필드 라벨 "URL"이 중복.
- **수정**: 필드 라벨 제거, 카드 헤더만 유지.

### 5. i18n 누락 키

- **문제**: 정렬 옵션이 `notes.sortUpdated` 같은 raw key로 표시됨.
- **수정**: `notes.sortUpdated`, `notes.sortCreated`, `notes.sortTitle` 키 추가(한/영).
- **검증**: Playwright 로그에서 intlify 경고 제거.

### 6. 테마/언어 컨트롤

- **수정**:
  - 라이트/다크 버튼을 아이콘 전용으로 변경.
  - 지구본 아이콘 언어 전환 추가(한국어/English).
  - 로그인 페이지에도 언어 전환 배치.
- **검증**: Playwright `ui.spec.ts` — 테마 클래스 전환, `html lang`, 한/영 문구 전환 통과.

### 7. 모바일 가로 오버플로

- **검증**: 모바일에서 `scrollWidth - innerWidth <= 1` 확인.
- **결과**: 대시보드/노트/상세/모달 모두 가로 스크롤 없음.

### 8. 상세 페이지에서 새 아이디어 추가 시 이전 데이터 유지

- **문제**: 노트 상세에서 새 아이디어를 저장하면 URL은 새 노트로 바뀌지만 `useFetch`의 고정 key 때문에 이전 노트 데이터가 남음.
- **수정**: 고정 `key`를 제거하고 `id` 변경 시 `refresh()` 호출. 어셈블 상세에도 동일 적용.
- **검증**: E2E `상세 페이지에서 새 아이디어를 추가하면 새 상세로 이동한다` 통과.

## 채팅 레이아웃 정리

- **문제**: `UChatPromptSubmit`이 `UChatPrompt` 기본 슬롯으로 들어가 입력 영역(body) 안에 렌더링되고, 메시지 카드와 prompt가 분리되어 Nuxt UI chat 템플릿과 달랐음.
- **수정**: `ChatComposer`로 prompt와 footer 전송 버튼을 캡슐화하고, `UChatMessages`의 `#content`/`#footer` 슬롯으로 메시지와 prompt를 구성. assistant는 outline + avatar, user는 soft. reasoning은 `UChatReasoning`, 도구 호출은 assistant 메시지 안에 `UChatTool`로 inline 표시.
- **검증**: Playwright에서 전송 버튼이 textarea 아래(footer)에 있고 오른쪽에 정렬되는지 bounding box로 확인. 실제 에이전트 응답으로 reasoning/도구 이름/답변이 메시지 안에 순서대로 렌더링되는지 확인.

## 파이프라인/어셈블 카드 정리

- 파이프라인 카드의 상태별 컬러 dot을 제거하고, 5단계 tint 카드(라벨 + 카운트)로 재구성. 상태 색상은 노트 카드 상태 칩과 같은 stone/amber/sky/emerald/violet 계열을 사용.
- 각 상태 칸 오른쪽 아래에 상태별 flat 일러스트를 20% opacity로 반쯤 잘리게 배치. hover 시 30%로 살짝 강조.
- 상태 칸 클릭 시 `/notes?status=...`로 이동해 해당 상태로 필터링.
- 파이프라인 카드와 어셈블 카드에 `h-full`을 적용하고, 어셈블 카드 내용을 세로 중앙 정렬해 높이를 맞춤.
- Playwright에서 두 카드의 높이가 같고 어셈블 카드 내용이 중앙에 오는 것을 확인.

## 노트 카드 상태 칩 색상

- **요청**: 노트 카드 상단의 작은 상태 칩을 상태별 고유 색상으로 표시한다. 태그 칩(`#tag`)은 중립 색으로 롤백.
- **수정**: `STATUS_BADGE_CLASSES`로 씨앗 stone, 숙성 amber, 검증 sky, 제작 emerald, 보관 violet을 적용.
- **검증**: Vitest에서 상태별 class가 모두 다른 것을 확인하고, Playwright에서 5개 칩의 computed color가 모두 다른 것을 확인.

## 플로팅 퀵 액션

- 플로팅 버튼을 하나의 오리 아이콘으로 통합. hover/tap 시 12시 방향으로 `+`(새 아이디어)가 가장 가까이, 에이전트 채팅이 그 위에 살짝 왼쪽으로 펼쳐짐.
- spring easing과 stagger로 튀어나오는 느낌. 열린 상태에서는 메인 아이콘이 X로 바뀜.
- 상단바의 새 아이디어 버튼은 제거하고, 사이드바 버튼은 유지.
- 키보드 Tab/Escape, 바깥 클릭 닫기, `prefers-reduced-motion` 대응.
- 검증: 모바일 E2E에서 `chat` 액션 y < `+` 액션 y < 메인 버튼 y 확인.

## 노트 사진 첨부

- 노트 상세에 사진 카드 추가. 파일 선택 → 클라이언트에서 최대 1600px JPEG로 리사이즈 → multipart 업로드 → 썸네일 그리드 표시/삭제.
- 저장 위치: `/data/uploads` (로컬 `.data/uploads`), DB에는 `note_attachments` 메타데이터만 저장.
- 파일 서빙: `/api/notes/:id/attachments/:attachmentId/file` (인증 필요).
- 빠른 캡처 모달에서도 최대 6장까지 미리 선택하고, 노트 생성 후 순차 업로드한다.
- 검증: E2E `노트에 사진을 첨부하고 삭제한다`, `빠른 캡처에서 사진을 첨부한다` 통과.

## 세션 쿠키 만료

- **문제**: `nuxt-auth-utils` 기본값에는 `maxAge`가 없어 세션 쿠키로 동작. 데스크톱 Chrome은 유지되지만 iOS Safari에서 로그아웃되는 현상이 발생.
- **수정**: `runtimeConfig.session.maxAge = 30일`. 실제 `Set-Cookie`에 `Max-Age=2592000; HttpOnly; Secure; SameSite=Lax` 확인.
- Safari Home Screen PWA의 WebKit 세션 쿠키 리셋 이슈도 persistent cookie로 완화.

## 검증

```text
Playwright: 16 passed
- 인증/로그아웃/사용자 분리
- 노트 CRUD/검색/즐겨찾기/연결
- 노트 사진 첨부/표시/삭제
- 빠른 캡처 사진 첨부
- 파이프라인 상태 클릭 → 노트 상태 필터
- 모바일 플로팅 + 버튼 위치(챗봇 위)
- 어셈블 생성/노트 추가/브리프
- 모바일 메뉴/빠른 캡처/OCR 진입점
- 플로팅 채팅 열기/페이지 이동 후 입력 유지
- 메시지 전송 버튼 disabled → 전송 → 오류 표시, footer 위치 확인
- mock vision OCR
- 테마/언어 전환
```

## 남은 개선

- 서버 API 에러 메시지는 아직 한국어 중심이다. 클라이언트 토스트 제목은 번역되지만, 상세 설명은 서버 메시지를 그대로 보여준다.
- 테마 프리셋은 사용자가 추후 검토하기로 해 제외했다.
- 실제 OAuth 로그인은 제공자 계정 상호작용이 필요해 자동화하지 않았다. callback URL은 `https://note.steelcup.net/auth/{github,google}`로 검증했다.
