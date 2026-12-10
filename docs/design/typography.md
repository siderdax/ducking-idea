# 타이포그래피 결정

## 결정

- **한글/영문 본문·UI**: Nanum Gothic (나눔고딕)
- **코드/식별자**: JetBrains Mono
- **로딩**: `@fontsource`로 self-host. 외부 CDN/Google Fonts 요청 없음.
- **라이선스**: Nanum Gothic(OFL), JetBrains Mono(OFL). 앱 번들에 포함해도 된다.

## 이유

- 나눔고딕은 한글과 라틴 글리프를 모두 포함하므로, 한영 혼용 문장에서 폰트가 섞이지 않는다.
- UI 밀도가 높은 노트 앱에서 자간이 과하게 좁지 않고, 15~16px 본문 가독성이 안정적이다.
- OFL 라이선스라 Docker 이미지에 self-host로 포함하기 쉽다.
- 코드/URL/ID는 고정폭이 유리하므로 JetBrains Mono를 보조로만 사용한다.

## 구현

`app/assets/css/main.css`에서 Fontsource CSS를 먼저 import하고, Tailwind/Nuxt UI 뒤에 테마 토큰을 정의한다.

```css
@import "@fontsource/nanum-gothic/400.css";
@import "@fontsource/nanum-gothic/700.css";
@import "@fontsource/nanum-gothic/800.css";
@import "@fontsource/jetbrains-mono/400.css";
@import "@fontsource/jetbrains-mono/500.css";

@import "tailwindcss";
@import "@nuxt/ui";

@theme {
  --font-sans: "Nanum Gothic", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}
```

Fontsource의 `400.css`는 유니코드 범위별 `@font-face`를 포함하므로, 브라우저가 필요한 서브셋만 내려받는다. `font-display: swap`이 기본 적용된다.

## 타입 스케일

| 용도 | 크기 | 굵기 | 비고 |
| --- | --- | --- | --- |
| 페이지 제목 | 24–32px | 800 | `text-2xl`~`text-3xl`, line-height 1.3 |
| 섹션 제목 | 16–18px | 700–800 | 카드 헤더, 리스트 제목 |
| 본문 | 15–16px | 400 | line-height 1.65 |
| UI 라벨/버튼 | 13–14px | 500–700 | |
| 메타/시간/도메인 | 11–12px | 400 | muted color |
| 코드/브리프 편집 | 13–14px | 400 | JetBrains Mono |

## 한글 조판 규칙

- 본문 `line-height: 1.65`, 제목 `1.3`.
- 제목 자간은 `-0.01em` 정도만. 한글에 과한 음수 자간을 주지 않는다.
- 긴 URL/코드는 `overflow-wrap: anywhere`로 가로 스크롤을 방지한다.
- 모바일 입력은 16px 이상으로 iOS 자동 확대를 막는다(Nuxt UI 기본 `text-base` 활용).
- 마크다운 본문은 `.markdown-body`에서 15px/1.75, 코드는 JetBrains Mono.

## 접근성

- 본문 대비는 `stone-600` 이상(라이트), `stone-300` 이상(다크)을 사용한다.
- 11px 메타 텍스트는 색 대비를 충분히 확보하고, 중요한 정보는 13px 이상으로 올린다.
- 폰트 굵기만으로 정보를 구분하지 않고, 배지/색/아이콘을 함께 사용한다.
