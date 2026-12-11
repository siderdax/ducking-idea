# YouTube 영상 분석 기능 계획

작성일: 2026-12-11
상태: **조사 및 계획만 완료. 구현 없음.**

## 목표

에이전트가 사용자가 붙여넣은 YouTube URL을 이해하고 다음을 제공하도록 한다.

- 영상 요약과 챕터/타임스탬프
- 핵심 주장, 근거, 한계
- 노트로 저장할 만한 아이디어 추출
- 관련 노트 검색 및 어셈블 후보 연결

가능하면 영상 전체를 다운로드하지 않고, 비용·지연·법적 리스크를 통제하는 방향을 우선한다.

## 현재 구조 제약

- 에이전트 모델은 Steelcup vLLM `DeepSeek-V4.1-Flash-1017` 기반의 텍스트 모델이다.
- OCR은 OpenAI-compatible vision 엔드포인트를 사용하지만, 영상/오디오를 직접 입력으로 받지는 않는다.
- 에이전트 도구는 `agent/tools.ts`에 정의되어 있고, LangGraph가 노트/어셈블 SQLite 저장소와 연결한다.
- YouTube Data API 키, Gemini API 키, 전사(transcription) 서비스는 현재 없다.
- 노트의 `url` 필드에 YouTube 링크를 저장하고, 노트 상세에서 임베드 미리보기를 제공한다.

## 조사 결과

### 1. YouTube 공식 Data API

- `videos.list`로 공개 영상의 제목, 채널, 길이, 통계 등 메타데이터를 가져올 수 있다. API 키로 호출 가능하다.
- `captions.list`로 자막 트랙 목록은 조회할 수 있지만, `captions.download`는 **OAuth 2.0 인증이 필요하고 인증된 사용자가 해당 영상의 소유자이거나 채널 관리 권한이 있어야 한다.**
- 따라서 임의의 공개 YouTube 영상 자막을 공식 API만으로 다운로드하는 것은 현실적으로 불가능하다.
- 검색은 quota를 많이 소모하고, captions 다운로드도 quota가 크다. 캐시가 필수다.

참고:

- YouTube Data API authorization: <https://developers.google.com/youtube/data/guides/authentication>
- captions.download 권한 제한 논의: <https://stackoverflow.com/questions/78963557/youtube-data-api-v3-captions-download-broken>
- Google issue tracker: <https://issuetracker.google.com/issues/241669016>

### 2. 전사 라이브러리/서비스

- `youtube-transcript`(npm, MIT)는 API 키 없이 공개 영상의 자막을 가져오는 비공식 라이브러리다. 빠르고 저렴하지만 YouTube 내부 엔드포인트에 의존하므로 차단/변경/지역 제한에 취약하다.
- `youtube-transcript-api`(Python)도 유사한 비공식 접근이다.
- TranscriptAPI, Supadata, Apify 같은 상용 전사 API는 안정성과 rate limit을 제공하지만 API 키·비용·개인정보 이슈가 있다.
- LangChain의 `YoutubeLoader`는 Python 커뮤니티 로더다. JS/TS 환경에서는 커스텀 도구를 만들어야 한다.
- 자동 생성 자막은 오탈자, 화자 구분, 전문 용어 정확도가 낮을 수 있다.

참고:

- `youtube-transcript`: <https://www.npmjs.com/package/youtube-transcript>
- LangChain `YoutubeLoader`: <https://reference.langchain.com/python/langchain-community/document_loaders/youtube/YoutubeLoader>

### 3. Gemini API의 YouTube URL 영상 이해

- Gemini API는 공개 YouTube URL을 영상 입력으로 직접 받을 수 있다.
- Gemini 모델은 영상의 시각·오디오 정보를 함께 처리할 수 있고, 1M context 모델은 기본 설정에서 최대 3시간 영상까지 다룰 수 있다.
- Gemini 2.5 이상은 한 요청에 최대 10개 영상 URL을 넣을 수 있다.
- 현재 프로젝트 모델과 별도로 Gemini API 키가 필요하고, 영상 길이에 비례해 비용이 발생한다.
- 시각적 장면·차트·데모가 중요한 영상에는 가장 현실적인 선택지지만, 외부 제공자 의존과 데이터 전송 동의가 필요하다.

참고:

- Gemini video understanding: <https://ai.google.dev/gemini-api/docs/video-understanding>
- Gemini video capabilities: <https://aistudio.google.com/docs/video-understanding>

### 4. 자체 다운로드/전사/프레임 파이프라인

- `yt-dlp`로 영상/오디오를 받고, `ffmpeg`로 키프레임을 추출하고, Whisper로 전사한 뒤 vision 모델로 프레임을 분석하는 방식.
- 기술적으로 가장 많은 정보를 얻을 수 있지만 다음 부담이 크다.
  - YouTube 약관상 무단 다운로드/재배포 리스크
  - 대용량 파일 저장 및 처리 시간
  - IP 차단, rate limit, 유지보수
  - 오디오 전사 비용/정확도
- v1에서 채택하지 않고, 법적 검토와 사용자 동의가 확인된 뒤에만 검토한다.

### 5. 오디오 전사 API

- Whisper API, AssemblyAI, Deepgram 등으로 오디오를 전사할 수 있다.
- 다만 오디오를 얻기 위해 영상을 다운로드해야 하는 경우가 많아 4번과 같은 약관/저장 문제가 따라온다.
- 사용자가 직접 오디오 파일을 업로드하는 흐름이라면 상대적으로 안전하다.

## 옵션 비교

| 방식 | 시각 정보 | 오디오/대사 | 비용 | 구축 난이도 | 법적 리스크 | 추천 |
| --- | --- | --- | --- | --- | --- | --- |
| 공식 YouTube Data API | 메타데이터만 | 소유 영상만 자막 | 낮음 | 낮음 | 낮음 | 메타데이터용 |
| `youtube-transcript` | 없음 | 자동/수동 자막 | 매우 낮음 | 낮음 | 중간 (비공식) | **1단계 기본** |
| 상용 전사 API | 없음 | 안정적 자막 | 중간 | 낮음 | 중간 | 1단계 대안 |
| Gemini YouTube URL | 있음 | 있음 | 중간~높음 | 중간 | 중간 (외부 전송) | **2단계 옵션** |
| yt-dlp + Whisper + vision | 있음 | 있음 | 높음 | 높음 | 높음 | 보류 |

## 권장 단계별 계획

### 1단계: Transcript-first (권장)

목표: 새 모델/API 없이 현재 DeepSeek 모델로 요약·아이디어 추출.

1. `youtube_video_info(url)` 도구
   - URL에서 11자리 video ID 추출
   - `youtube.com/watch?v=`, `youtu.be/`, `shorts/`, `embed/` 지원
   - YouTube oEmbed 또는 Data API `videos.list`로 제목/채널/길이/썸네일 조회
2. `youtube_transcript(url, language?)` 도구
   - `youtube-transcript`를 기본 provider로 사용
   - 언어 우선순위: 사용자 언어 → 영어 → 자동 자막
   - 타임스탬프가 있는 세그먼트 배열 반환
   - 최대 길이/문자 수 제한, 긴 영상은 청크 분할
3. `youtube_analyze(url, focus?)` 도구
   - transcript + metadata를 받아 LLM이 구조화 JSON 생성
   - 출력: `tldr`, `chapters[]`, `keyClaims[]`, `ideas[]`, `openQuestions[]`, `source`
   - 타임스탬프 인용을 포함하고, 확인되지 않은 내용은 추론으로 표시
4. 저장/캐시
   - `youtube_cache` 테이블에 video ID, metadata, transcript, summary, fetchedAt, expiresAt 저장
   - TTL 기본 7일
   - 노트 `url`에 원본 URL 저장, 분석 결과는 노트 본문 또는 어셈블 브리프로 저장
5. UX
   - 노트 URL이 YouTube면 "영상 분석" 버튼 표시
   - 버튼 클릭 시 플로팅 채팅을 열고 분석 프롬프트를 미리 채움
   - 에이전트가 도구 호출을 메시지 안에 표시하고, 최종 요약/아이디어를 제안
   - 사용자가 확인하면 노트 또는 어셈블로 저장

### 2단계: Gemini 시각 분석 옵션

목표: 화면·차트·데모가 중요한 영상의 시각 정보까지 분석.

- `GEMINI_API_KEY`가 설정된 경우에만 활성화
- `youtube_visual_analyze(url, prompt)` 도구가 Gemini API에 공개 YouTube URL과 구조화 출력 요청을 보냄
- 결과를 1단계 transcript 요약과 병합
- 키가 없거나 호출 실패 시 1단계로 자동 fallback
- 비용 가드: 영상 길이 제한, 사용자당 일일 호출 제한, 캐시 재사용
- UI에 "외부 Gemini API로 영상 URL이 전송됨"을 명시하고 동의를 받음

### 3단계: 자체 프레임/오디오 파이프라인 (보류)

- yt-dlp/ffmpeg/Whisper 기반은 약관·저장·운영 부담이 크므로, 1·2단계로 충분하지 않은 명확한 사용 사례가 생기면 검토.
- 도입 시 법적 검토, 사용자 동의, 보관 정책, 삭제 정책을 먼저 정한다.

## 데이터 모델 초안

```sql
CREATE TABLE IF NOT EXISTS youtube_cache (
  video_id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  channel TEXT NOT NULL DEFAULT '',
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  language TEXT NOT NULL DEFAULT '',
  transcript_json TEXT NOT NULL DEFAULT '',
  summary_json TEXT NOT NULL DEFAULT '',
  fetched_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
```

- 노트에는 기존 `url` 필드를 그대로 사용한다.
- 분석 결과를 노트로 저장할 때 태그 예: `youtube`, `video-analysis`, 채널명.
- 어셈블로 저장할 때 브리프에 `## 영상 요약`, `## 핵심 주장`, `## 아이디어` 섹션을 둔다.

## 도구 계약 초안

```ts
youtube_video_info(url: string): {
  videoId: string
  title: string
  channel: string
  durationSeconds: number
  thumbnailUrl: string
  sourceUrl: string
}

youtube_transcript(url: string, language?: string): {
  videoId: string
  language: string
  segments: Array<{ start: number; end: number; text: string }>
  truncated: boolean
}

youtube_analyze(url: string, focus?: string): {
  video: { videoId: string; title: string; channel: string; durationSeconds: number }
  tldr: string
  chapters: Array<{ start: number; end: number; title: string; summary: string }>
  keyClaims: Array<{ claim: string; timestamp: number; confidence: 'high' | 'medium' | 'low' }>
  ideas: Array<{ title: string; rationale: string; timestamp: number }>
  openQuestions: string[]
  source: { url: string; transcriptProvider: string; analyzedAt: string }
}
```

## 보안·운영 원칙

- URL allowlist: `youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`만 허용. 임의 URL fetch 금지.
- video ID는 정규식으로 11자리 검증. 재생목록/라이브/비공개 영상은 명시적으로 거부하거나 안내.
- 사용자별 rate limit, 요청 timeout, 최대 영상 길이(예: 60분), 최대 transcript 문자 수 설정.
- transcript 전체를 LLM context에 넣지 말고, 청크 요약 후 병합.
- 캐시는 사용자별이 아니라 video ID 기준으로 공유하되, transcript 원문은 외부 재배포하지 않는다.
- 로그에 URL/transcript 원문을 남기지 않는다. 필요한 경우 video ID만 남긴다.
- 법적 검토 전에는 "요약/짧은 인용" 중심으로 하고, 긴 자막 전문을 그대로 저장/노출하지 않는다.

## 실패 케이스

- 자막이 없는 영상
- 자동 자막 품질이 낮은 영상
- 비공개/연령 제한/지역 제한/라이브 영상
- YouTube의 비공식 엔드포인트 차단 또는 IP rate limit
- 긴 영상으로 context 초과
- 영어 외 언어, 다화자, 음악 위주 영상
- Gemini API 키 미설정/할당량 초과

## 테스트 계획

- 단위: URL 파서, video ID 검증, 캐시 TTL, transcript 청크/절단, 출력 스키마.
- 통합: mock transcript provider와 mock Gemini로 도구 호출, JSON 파싱, 노트/어셈블 저장 검증.
- E2E: YouTube URL 입력 → 분석 버튼 → mock 분석 결과 → 노트 저장 → 원본 URL/타임스탬프 확인.
- 실제 모델 테스트는 별도 `RUN_REAL_AGENT=1`로 분리.

## 결정 사항 및 열린 질문

- **권장**: 1단계 transcript-first를 먼저 도입하고, 2단계 Gemini는 선택적 어댑터로 둔다.
- 결정 필요:
  - transcript provider를 `youtube-transcript`로 시작할지, 상용 API로 시작할지
  - Gemini API 키/예산을 둘지
  - 영상 길이/저장/캐시 정책
  - transcript 원문 보관 여부와 법적 검토
  - 다국어 자막 우선순위
- 구현은 이 문서 승인 후 별도 작업으로 진행한다.
