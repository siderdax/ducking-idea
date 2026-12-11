# 아이디어 노트 관리 도구와 실전 워크플로

> 조사 범위: 솔로 크리에이터(인디 해커, 게임 디자이너, 작가)의 아이디어 캡처·관리. 팀 위키가 아닌 개인용 경량 워크플로에 초점.
>
> 증거 등급 표기: **[1차]** 공식 문서/제품 페이지, **[사용자]** Reddit·포럼·HN의 개인 경험담(자기선택 편향 있음), **[2차]** 리뷰 블로그/비교 기사, **[추정]** 필자의 종합 추론.

## 도구 비교: 빠른 캡처, 백링크, 그래프, 태그, 데일리 노트, 캔버스, 데이터베이스, 모바일

### Takeaway
8개 도구는 대략 세 계열로 나뉜다. (1) 파일/아웃라이너 기반 PKM(Obsidian, Logseq, Roam), (2) 객체·데이터베이스형 워크스페이스(Notion, Tana, Capacities), (3) 시각적 카드/화이트보드(Heptabase), 그리고 (4) 저마찰 캡처 특화(Bear, Apple Notes). 캡처 마찰은 Apple Notes·Bear가 가장 낮고 Notion·Tana가 가장 높으며, 그래프 뷰는 대부분 사용자에게 "예쁘지만 실용성 낮은" 기능으로 남는다. 반면 **데일리 노트 + 백링크 + 빠른 검색**은 도구를 막론하고 실제로 유지되는 핵심 패턴이다.

### Cited Findings

**Obsidian**
- 로컬 Markdown 파일 기반, 개인 사용 무료, 플러그인 생태계가 최대 강점. 2026년 11월 기준 커뮤니티 플러그인이 10,000개를 넘었다 — [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/1xr9w1r/obsidian_just_passed_10000_community_plugins/).
- 창업자 Kepano은 "Obsidian은 훌륭한 아웃라이너가 될 수 없다. 산문(prose)과 개별 파일을 핵심 단위로 설계했다"고 공개적으로 말했다 — [PKM Weekly 2025-11-09](https://www.pkmweekly.com/p/pkm-weekly-2025-11-09). 아웃라이너식 사고(Logseq/Roam)를 원하는 사용자에게는 구조적 한계.
- 모바일 캡처 마찰이 반복적으로 지적된다. iOS에서 앱 실행에 5~10초가 걸리고, "생각이 증발한다"는 사용자 보고가 있다 — [Reddit/r/ObsidianMD 모바일 워크플로](https://www.reddit.com/r/ObsidianMD/comments/1kxs2zb/what_is_your_mobile_ios_workflow_and_how_do_you), [Reddit/r/ObsidianMD quick capture](https://www.reddit.com/r/ObsidianMD/comments/1vnjopo/quick_capture). Android에서도 Obsidian 로드보다 Markor 같은 초경량 에디터가 "1초 이내" 열린다는 이유로 캡처 전용으로 쓰인다 — [Reddit/r/ObsidianMD Android 캡처](https://www.reddit.com/r/ObsidianMD/comments/1ru954a/).
- 이를 우회하려 Apple Shortcuts, 위젯, Obsidian URI, 음성 캡처를 조합한다. 2026년 말 Obsidian은 Share Sheet, Web Clipper, Quick Capture 위젯, Voice Capture(1.15), Shortcuts를 제공하고 Background Sync를 준비 중이라고 밝혔다 — [Reddit/r/ObsidianMD quick capture(개발자 답변)](https://www.reddit.com/r/ObsidianMD/comments/1xnks9i/best_capture_workflow/), [Obsidian iOS help](https://obsidian.md/help/ios).
- 그래프 뷰는 "전역 그래프는 쓸모없지만 예쁘다, 로컬 그래프는 유용하다"는 평가가 지배적이다. 30~40개 노트를 넘으면 "아무것도 찾을 수 없다"는 불만도 있다 — [Reddit/r/ObsidianMD graph view](https://www.reddit.com/r/ObsidianMD/comments/1efesl5/graph_view_is_so_fucking_useless), [Reddit/r/ObsidianMD graph 논쟁](https://www.reddit.com/r/ObsidianMD/comments/1ss10s8/does_anyone_actually_use_graph_view_for_something). 고아 노트(orphan) 탐지 용도로는 유효하다는 사용자 다수 — [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/1rcfmaf/please_enlight_me_about_the_graph_view).
- 데일리 노트, 랜덤 노트(Random Note), 캔버스(Canvas)는 코어 플러그인으로 제공된다 — [Obsidian Help Random note](https://help.obsidian.md/Plugins/Random+note).
- 2025년 Obsidian Bases 도입 후 "항목마다 노트를 만들어야 하는" 데이터베이스형 사용이 가능해졌지만, 200개 영화 목록 같은 경우 "수천 개의 빈 노트"가 생길 수 있다는 우려가 나왔다 — [PKM Weekly 2025-09-28](https://www.pkmweekly.com/p/pkm-weekly-2025-09-28).

**Logseq**
- 아웃라이너 + 데일리 저널 중심, 블록 참조(block reference) 강점, 오픈소스·무료·로컬 저장. Roam 사용자가 옮겨오는 대표 대안 — [dailyfocusmag 비교](https://www.dailyfocusmag.com/posts/second-brain-tools-comparison).
- 약점: Obsidian보다 작은 생태계(당시 150개 확장 vs Obsidian의 10배), 더 복잡한 UX, 느린 개발 속도, 모바일 지연 — [dailyfocusmag](https://www.dailyfocusmag.com/posts/second-brain-tools-comparison), [Glasp 비교](https://glasp.co/youtube/nyHcM0Sk6bY).
- 네이티브 플래시카드와 간격 반복을 제공해 학습·연구 용도에 강점 — [Glasp](https://glasp.co/youtube/nyHcM0Sk6bY).
- 데이터베이스 버전(DB version)을 준비 중이며 모바일 오디오 녹음·자동 전사 기능을 추가했다 — [PKM Weekly 2025-09-28](https://www.pkmweekly.com/p/pkm-weekly-2025-09-28).

**Roam Research**
- 양방향 링크, 블록 참조, 데일리 노트를 대중화한 원조. 그러나 2026년 기준 $15/월, 무료 티어 없음, 클라우드 전용(로컬 우선 아님) — [Try or Bye Roam](https://www.tryorbye.com/products/roam-research), [XDA Roam](https://www.xda-developers.com/reasons-you-should-and-shouldnt-be-using-roam-research).
- 모바일 앱은 미국 App Store에서 2.6/5(170개 평가)이며, 그래프 로드 실패·느린 Quick Capture 동기화·공유 시트 저장 불안정이 보고된다 — [Try or Bye Roam](https://www.tryorbye.com/products/roam-research).
- 그래프 시각화는 "판매 포인트인데 실제로는 사용 불가"라는 평가 — [Try or Bye Roam](https://www.tryorbye.com/products/roam-research).
- 2021년 기능 요청이 2026년에도 열려 있고, 주요 AI 기능이 없다. 장기 사용자들이 Obsidian으로 이탈하는 글이 반복된다 — [Knovya Roam alternatives](https://knovya.com/alternatives/roam-research), [WenHao Yu 이탈기](https://yu-wenhao.com/en/blog/roam-research-to-obsidian), [Reddit/r/RoamResearch 이탈 스레드](https://www.reddit.com/r/RoamResearch/comments/1nnpoz5/talk_to_me_about_leaving_roam).
- "그래프는 커졌지만 통찰은 커지지 않았다"는 회고가 Roam 쇠퇴의 더 깊은 이유로 제시된다 — [Build First Brain](https://buildfirstbrain.com/journal/why-roam-research-felt-like-magic-and-why-it-faded).

**Notion**
- 블록 기반 올인원 워크스페이스. 데이터베이스·협업·템플릿이 최대 강점이지만, 개인 노트 용도로는 "너무 복잡하다"는 평가 — [Reddit/r/PKMS 2025 리뷰](https://www.reddit.com/r/PKMS/comments/1pws1p2/a_review_of_all_pkms_apps_in_2025_which_is_your).
- 모바일 앱은 "웹 래퍼(web wrapper)"에 가깝고, 오프라인 모드가 없다 — [XDA Notion vs Capacities](https://www.xda-developers.com/tried-notion-capacities-side-by-side-for-a-month), [Macworld Notion 리뷰](https://www.macworld.com/article/2864423/notion-review-the-most-customizable-productivity-app-around.html).
- 데이터베이스 설계를 먼저 해야 하는 구조라, 아이디어를 "일단 던져두는" 캡처에는 마찰이 크다. Tana 리뷰는 "Notion은 구조를 먼저 설계하고 채우는 방식"이라고 대비한다 — [Android Police Tana](https://www.androidpolice.com/tana-workflow-management-app).
- AI 기능은 평가가 갈린다(아래 AI 섹션 참조).

**Tana**
- 아웃라이너 + 수퍼태그(supertag). 노드에 `#project` 같은 태그를 붙이면 Status, Due Date 등 필드가 즉시 부여되고, 리스트·테이블·보드·캘린더 뷰로 볼 수 있다 — [Effective Faith Tana](https://effectivefaith.org/tana-first-impressions), [XDA Tana supertags](https://www.xda-developers.com/tana-supertags-review).
- 학습 곡선이 매우 가파르다. "수퍼태그 튜토리얼을 3시간 보고 정교한 시스템을 만든 뒤 일주일 만에 포기한다"는 관찰 — [XDA Tana without supertags](https://www.xda-developers.com/tana-no-supertags/). 리뷰어들도 "몇 시간~며칠 걸려야 이해된다"고 말한다 — [Medium Tana 리뷰](https://medium.com/@danielasgharian/tana-review-the-note-taking-app-that-actually-gets-ai-right-639ce08211f3), [5typos Tana](https://5typos.net/2025/12/8/reddit-frustrated-tana-believer).
- 기본 테이블/스프레드시트 기능이 없고, 중앙 템플릿 스토어도 없다 — [XDA Tana as Notion replacement](https://www.xda-developers.com/tana-as-notion-replacement).
- 모바일 경험이 약하다. "기능은 하지만 쾌적하지 않다"는 평가 — [Four Hour Freedom Tana](https://fourhourfreedom.substack.com/p/i-left-tana-for-obsidian-after-recent).
- AI 음성 메모·회의 전사, 웹 검색 연동 AI가 네이티브로 통합되어 있다 — [PKM Weekly 2025-07-27](https://www.pkmweekly.com/p/pkm-weekly-2025-07-27).

**Capacities**
- 객체(object) 기반. 모든 것이 Person, Project, Book, Meeting, Idea 같은 객체 타입이 되고, 속성과 백링크로 연결된다 — [XDA Capacities vs Notion](https://www.xda-developers.com/tried-notion-capacities-side-by-side-for-a-month), [PCMag Capacities](https://www.pcmag.com/reviews/capacities).
- 데일리 노트가 자동 생성되고 캘린더 뷰로 일·주·월 단위를 오간다. 이 점이 Notion보다 저마찰이라는 평가 — [XDA](https://www.xda-developers.com/tried-notion-capacities-side-by-side-for-a-month).
- 오프라인 모드와 네이티브에 가까운 iOS/Android 앱을 제공한다 — [XDA](https://www.xda-developers.com/tried-notion-capacities-side-by-side-for-a-month), [Android Police Capacities](https://www.androidpolice.com/tried-capacities-never-going-back-to-traditional-productivity-tools).
- 객체 개념 학습에 "일주일 정도" 걸린다는 자기보고 — [XDA 한 달 사용기](https://www.xda-developers.com/replaced-all-productivity-tools-with-capacities-for-a-month).
- 2025년 기준 다른 서비스에서 직접 가져오기(import)가 불가능하고 백업 복원도 미완성이었다 — [Themarfa Capacities 개요](https://en.blog.themarfa.name/overview-of-capacities-another-notion-like-note-taking-app).
- AI는 유료 애드온이며, 노트·저널에 대한 컨텍스트 채팅을 제공한다 — [Glasp](https://glasp.co/youtube/nyHcM0Sk6bY).

**Heptabase**
- Journal(하루 한 페이지), Map(무한 화이트보드), Card Library, Tags, Tasks로 구성. 카드는 Markdown/블록 에디터이며 PDF·오디오·비디오·이미지도 카드가 된다 — [Heptabase Wiki Fundamental Elements](https://wiki.heptabase.com/fundamental-elements), [sspai 분석](https://sspai.com/post/90069).
- Journal은 "분류·제목 없이 일단 적는" 캡처 공간이고, 모바일에서 하단 캘린더 버튼으로 바로 열 수 있다. 음성 메모는 자동 전사된다 — [Heptabase Wiki 캡처](https://wiki.heptabase.com/three-ways-to-make-sense-of-your-fleeting-thoughts-in-journal).
- 리뷰 방식: 지난 저널을 화이트보드에 캘린더 형태로 펼치거나, 중요한 구절을 카드로 전환하거나, 카드와 양방향 링크로 연결한다 — [Heptabase Wiki](https://wiki.heptabase.com/three-ways-to-make-sense-of-your-fleeting-thoughts-in-journal).
- 화이트보드는 전역 그래프보다 "적당한 줌 레벨에서 내용과 관계를 함께 보여준다"는 점에서 실용적이라는 평가 — [Eryinote 리뷰](https://eryinote.com/post/1469).
- 모바일은 캡처·열람에 좋지만, 화이트보드 편집은 데스크톱이 최적이다 — [Diane's Wonderland 4년 사용기](https://dianeswonderland.com/heptabase-review-and-use-cases-2-years-zh), [Sweet Setup](https://thesweetsetup.com/a-first-look-at-heptabase-a-pkm-app-for-research-and-learning).
- 저널이 하루씩 독립된 페이지라 "연속 스크롤 회고"가 불편하다는 사용자 지적 — [sspai](https://sspai.com/post/90069).

**Bear**
- Markdown 에디터, 태그 우선(tag-first) 구조(폴더 없음), 빠르고 아름다운 필기 경험. Apple 전용 — [Bear vs Apple Notes](https://mcgarity.me/bear-vs-apple-notes), [Atlas 비교](https://www.atlasworkspace.ai/blog/bear-vs-apple-notes).
- 작가·크리에이터에게 "글쓰기 유창성"이 강점. 다만 교차 노트 링크는 Obsidian보다 약하고, 동기화는 Bear Pro($2.99/월) 필요 — [softwaremany 리뷰](https://softwaremany.com/blog/2025-09-12-note-taking-apps-ranked), [SelectHub](https://www.selecthub.com/note-taking-software/apple-notes-vs-bear-app).
- Apple Shortcuts·Alfred·Raycast 자동화가 잘 된다 — [Atlas](https://www.atlasworkspace.ai/blog/bear-vs-apple-notes).

**Apple Notes**
- 별도 앱 설치 없이 즉시 열리는 가장 낮은 캡처 마찰. Quick Notes(Globe+Q), 문서 스캔, Pencil, 이미지 텍스트 인식, 공유 기능 — [Sweet Setup Apple vs Bear](https://thesweetsetup.com/comparing-apple-notes-to-the-latest-version-of-bear-notes/), [softwaremany](https://softwaremany.com/blog/2025-09-12-note-taking-apps-ranked).
- Rich text 기반이라 Markdown이 없고, 다른 앱으로 붙여넣을 때 서식이 깨진다. 내보내기도 노트 단위로 번거롭다 — [McGarity](https://mcgarity.me/bear-vs-apple-notes), [Atlas](https://www.atlasworkspace.ai/blog/bear-vs-apple-notes).
- 태그는 "평평한 클라우드(flat cloud)" 방식. 폴더+태그를 함께 쓸 수 있지만 계층 태그는 없다 — [McGarity](https://mcgarity.me/bear-vs-apple-notes).
- 2026년 기준 검색은 순수 키워드 방식이라는 지적 — [Noteshik AI 기능 리뷰](https://noteshik.com/blog/note-app-with-ai-2026-which-features-actually-matter).
- 백링크(노트 링크)는 지원하지만, 링크 복사에 Shortcuts를 거쳐야 하는 등 자동화가 약하다 — [McGarity](https://mcgarity.me/bear-vs-apple-notes).

**비교 요약(자료가 확인한 범위)**

| 도구 | 캡처 마찰 | 백링크 | 그래프 | 태그 | 데일리 노트 | 캔버스 | 데이터베이스 | 모바일 캡처 |
|---|---|---|---|---|---|---|---|---|
| Obsidian | 중(데스크톱 낮음/모바일 높음) | 강함 | 전역+로컬(전역은 회의적) | 강함 | 코어 플러그인 | Canvas 코어 | Bases/Dataview | 약함(5~10초 로드, 우회 앱 사용) |
| Logseq | 중 | 강함(블록 참조) | 있음 | 강함 | 기본값 | 화이트보드 | 제한적(DB 버전 준비) | 지연 보고 |
| Roam | 중 | 강함(원조) | 있음(사용 불가 평가) | 강함 | 기본값 | 없음(자료 없음) | 쿼리 수준 | 2.6/5 |
| Notion | 높음(구조 설계 필요) | 있음 | 없음(자료 없음) | 속성/멀티셀렉트 | 템플릿으로 구성 | 없음(임베드) | 최강 | 웹 래퍼, 오프라인 없음 |
| Tana | 중~높음(수퍼태그 학습) | 있음 | 없음(시각 그래프 아님) | 수퍼태그 | Today 뷰 | 없음 | 수퍼태그 뷰/테이블 | 약함 |
| Capacities | 낮음~중 | 있음 | 있음(부분 그래프) | 있음 | 자동 생성+캘린더 | 없음 | 객체 쿼리/뷰 | 네이티브, 양호 |
| Heptabase | 낮음(저널 탭/음성) | 있음 | 화이트보드(공간 그래프) | 있음 | Journal | 최강 | 태그 테이블/칸반 | 캡처 양호, 편집은 데스크톱 |
| Bear | 낮음 | 있음(위키 링크) | 없음 | 태그 우선(계층) | 없음(날짜 노트로 대체) | 없음 | 없음 | 양호(Apple) |
| Apple Notes | 최저 | 있음 | 없음 | 평평한 태그 | 없음 | 없음(Freeform 별도) | 없음 | 최고(즉시 실행) |

> 표의 일부 셀(예: Notion/Tana의 캔버스·그래프 부재)은 공식 기능 목록을 직접 인용한 것이 아니라 리뷰 자료의 기능 설명을 종합한 것이다. 보고서 작성 시 "자료에 명시되지 않음"으로 표기하거나 공식 문서로 재확인 권장.

### Inferences
- **캡처 마찰은 앱의 야심과 반비례한다.** 기능이 많은 도구일수록 캡처 전에 결정(어디에 넣을지, 어떤 속성을 채울지)을 요구해 마찰이 커진다. Apple Notes/Bear가 "생각이 사라지기 전에" 붙잡는 데 강한 이유다. [추정]
- **그래프 뷰는 마케팅 기능이지 일상 기능이 아니다.** 전역 그래프는 진행감·미관용이고, 실용 가치는 로컬 그래프·고아 노트 탐지·화이트보드형 공간 배치에 있다. [추정]
- **데일리 노트는 "분류 없는 inbox"로 작동할 때만 유지된다.** 분류를 요구하는 순간 캡처가 멈춘다. [추정]

### Gaps
- 모바일 캡처 속도를 동일 조건에서 측정한 벤치마크는 없다. 대부분 사용자 체감(5~10초, "즉시")이며 기기·vault 크기·플러그인 수에 따라 달라진다.
- Notion과 Tana의 캔버스/그래프 부재 여부는 공식 문서로 직접 확인하지 못했다. 2026년 기준 기능이 추가됐을 수 있으므로 보고서에서 단정하지 말 것.
- 도구별 실제 사용자 수·이탈률·기능별 채택률 같은 정량 데이터는 확보하지 못했다.

## 인디 해커·게임 디자이너의 실제 아이디어 저널/볼트 워크플로

### Takeaway
성공하는 워크플로는 도구가 아니라 **루프**가 핵심이다. ① 마찰 없이 캡처 → ② 한 곳의 inbox에 쌓기 → ③ 주기적 리뷰에서 선별·확장 → ④ 작은 next action으로 실행. 게임 디자이너는 여기에 "디자인 로그(design log)"와 "파킹 랏(parking lot)"을 더해 결정·플레이테스트·다음 단계를 시간순으로 남긴다. 데일리 노트, 랜덤 재노출, 간격 반복은 이 루프를 유지하는 장치로 쓰인다.

### Cited Findings

**인디 해커**
- Indie Hackers 스레드에서 솔로 창업자들은 Notion+PARA, Apple Reminders를 inbox로, Asana 보드(New → 개발 → 보류), VS Code 텍스트 파일 등 제각각이지만 공통적으로 "도구보다 프로세스가 중요하다"고 말한다. 한 사용자는 "매년 최대 3개 아이디어만 골라 시도한다"고 밝혔다 — [Indie Hackers: What do you use to collect and process ideas?](https://www.indiehackers.com/post/what-do-you-use-to-collect-and-process-ideas-aac36361e0).
- 또 다른 사용자는 "아이디어를 빨리 적고 모든 기기에서 보고 싶어서 블로그 글 아이디어는 Apple Reminders에 둔다"고 말한다. 캡처 도구와 정리 도구를 분리하는 패턴 — [Indie Hackers](https://www.indiehackers.com/post/what-do-you-use-to-collect-and-process-ideas-aac36361e0).
- Conor Dewey의 시스템: 중앙 "Ideas" 폴더에 모든 것을 넣고 Projects/Journal/Quotes/Ideas 태그를 붙인다. 하루 목표는 Project 3개 + Journal 3개. 매일 밤 그날의 아이디어를 다시 보며 확장하거나 압축한다. "양이 먼저, 질은 나중" — [Conor Dewey: Creating an Idea Development System](https://www.conordewey.com/blog/idea-development-systems/).
- Koder.ai의 제안: 아이디어 inbox 항목마다 ① 유형 태그 ② 30분 이내의 next action 하나. 주 1회 20분 리뷰에서 중복 삭제, 태그별 묶음, excitement/impact/effort 1~5 점수, 1~3개만 "터치". "완벽한 분류보다 60초 이내 캡처" — [Koder.ai: Side Project Idea Inbox](https://koder.ai/blog/side-project-idea-inbox).
- Mike의 Idea System 2.0: 판단 없이 일단 전부 캡처(노트북 + Drafts/Siri). 시간이 지난 뒤 inbox를 처리하며 "그때는 좋아 보이지만 거리를 두고 보면 아닌" 아이디어를 걸러낸다. 캡처 시 판단이 마찰을 만든다고 강조 — [The Sweet Setup](https://thesweetsetup.com/mikes-idea-system-2-0).
- 2026년 iPhone 앱 idea.log: 캡처 화면은 "아이디어 + 선택적 첫 단계 + 태그"만. 상태(pending/did first step/done/abandoned) 필터와 **랜덤 버튼**으로 잊고 있던 아이디어를 다시 띄운다. 통계로 캡처율·첫 단계 완료율을 본다 — [McGinnis Will: idea.log](https://mcginniscommawill.com/posts/2026-01-05-idea-log-an-iphone-app-for-capturing-ideas).
- HN의 솔로 개발자: 코드베이스 안 `ideas.txt`에 콘텐츠 아이디어를 쌓는다. 파일 상단에 타깃 청중·페르소나 3개를 적어두고, 그중 하나에 유용한 아이디어만 기록. 6주 만에 100개 아이디어를 모았다. "30초면 기록" — [Hacker News](https://news.ycombinator.com/item?id=45322819).
- HN의 오래된 스레드에서도 "아이디어를 적는 것만으로는 쌓이고 스트레스가 된다. 작은 action item을 계획해야 한다"는 조언이 나온다 — [Hacker News: How do you keep track of your creative thoughts?](https://news.ycombinator.com/item?id=18837345).

**게임 디자이너**
- Nerdlab의 게임 디자인 문서 워크플로: ① Game Elements/Rules ② Components ③ **Inbox of Ideas** ④ **Backlog of Ideas** ⑤ Challenges ⑥ Playtest results ⑦ **Daily Design Journal**. Inbox는 "몇 초 안에, 정리·태그 없이" 적는 것이 목표. 도구는 OneNote(디자인 저널·아이디어 inbox·플레이테스트), Google Sheets(백로그·컴포넌트 버전), Trello(태스크), 화이트보드/종이 — [Nerdlab](https://nerdlab-games.com/037-game-design-documentation-tools-methods-and-best-practices).
- Daniel Cook(Lostgarden)의 디자인 로그: 맨 아래에 초기 컨셉, 위로 갈수록 최신 데일리 엔트리. 각 엔트리는 날짜 제목 + Play Notes(오늘 빌드에서 좋았던 점/문제) + Prioritized Next Steps. "매일 또는 이틀마다" 추가하고 오래된 항목은 아래로 밀려난다 — [Lostgarden: Game Design Logs](https://lostgarden.com/2011/05/03/game-design-logs).
- Maurice Klimek: 아이디어를 작은 단위로 쪼개 Notion 테이블에 저장. 카테고리는 General game idea, Plot, Character, Setting, Mechanics, Sensory. 별도 열에 Genre, Obsidian 노트 이름, Reference games, Tags, Related ideas. "아이디어는 머릿속에서 섞이므로, 쪼개야 조합할 수 있다" — [Game Dev Dairy](https://gamedevdairy.substack.com/p/the-art-of-idea-management).
- Wayline의 비주얼 게임 아이디어 저널: 브레인스토밍 → 스케치/무드보드/마인드맵 → 프로토타입 → 날짜별 저널. "Parking Lot" 섹션에 떠오른 아이디어를 즉시 파킹하고 나중에 검토. 주 1회 리뷰로 패턴·트렌드를 찾는다 — [Wayline](https://www.wayline.io/blog/visual-game-idea-journaling-workflow), [Wayline: Optimize Game Journaling](https://www.wayline.io/blog/optimize-game-journaling-iterative-design).
- 솔로 게임 개발자의 Obsidian 가이드: 먼저 한 페이지에 브레인덤프하고, 아이디어가 응집되는지 본 뒤 정리. 팀이 아닌 솔로 경험이라 "it's just me"라고 강조 — [Queen of Squiggles](https://queenofsquiggles.github.io/guides/game-design-using-obsidian).
- 업계 아티클: 디자이너 노트북은 목차+페이지 번호로 찾기 쉽게 하고, 캡처 단계에서는 "판단하지 말고 일단 다 적기". "기록된 정보는 찾을 수 있어야 유용하다" — [Game Developer: Organize Your Thoughts Like a Pro Designer](https://www.gamedeveloper.com/design/organize-your-thoughts-like-a-pro-designer).

**리뷰/재노출 의식(rituals)**
- Obsidian "Random Note Fridays": 주 1회 랜덤 노트를 열어 다시 읽기만 하지 말고, 지금 지식으로 확장하고 링크를 추가하거나 다른 노트로 옮긴다 — [Dann Berg](https://dannb.org/blog/2024/obsidian-use-your-notes).
- "주 1회 랜덤 노트 하나"만 열기. 전부 리뷰하려는 목표가 부담이 되어 멈추는 것을 막는 최소 의식. 오래된 노트가 지금 작업과 연결될 수 있다 — [note.com](https://note.com/ottaka18/n/n03abd41cb9a4).
- 데일리 노트 템플릿에 랜덤 노트 3개를 embed해 "매일 자연스럽게 재회"하게 만드는 구현 — [Hashbang](https://hashbang.nl/blog/resurface-prior-thoughts-by-including-random-notes-in-obsidian-daily-note-template).
- 리서피싱 방식 4가지: 우연(random), 달력(same day previous years, untouched 6 months), 일정(review queue), 의미(AI 관련 노트). "검색은 pull, 리서피싱은 push" — [dsebastien](https://www.dsebastien.net/resurfacing-in-obsidian-find-the-notes-you-forgot-you-had).
- Obsidian 간격 반복 플러그인: `#review` 태그 노트를 easy/good/hard로 평가해 다음 노출일을 정한다. 플래시카드도 가능 — [Obsidian 중국 포럼](https://forum-zh.obsidian.md/t/topic/35076).
- "Simple Note Review"는 rigid schedule 없이 태그/폴더/속성으로 노트셋을 만들고 원하는 페이스로 리뷰. "Review Anew"는 노트별 frontmatter에 review_interval을 두고 due 노트를 랜덤으로 연다 — [Simple Note Review](https://community.obsidian.md/plugins/simple-note-review), [Review Anew](https://community.obsidian.md/plugins/review-simple).
- Tana에서는 `#learn` 수퍼태그에 topic/confidence/next review date 필드를 두고, 매일 "next review가 오늘 이전"인 노드를 검토한다. 별도 Anki 없이 업무 맥락 안에서 간격 반복 — [XDA Tana supertags](https://www.xda-developers.com/tana-supertags-review).
- Heptabase: 지난 주/월/분기 저널을 화이트보드에 캘린더로 펼쳐 전역 회고. 주제별 화이트보드에 저널 구절을 카드로 전환 — [Heptabase Wiki](https://wiki.heptabase.com/three-ways-to-make-sense-of-your-fleeting-thoughts-in-journal).

### Inferences
- **아이디어 관리의 병목은 저장이 아니라 재방문이다.** 모든 사례가 "캡처는 즉시, 정리는 나중"을 말하고, 별도의 리뷰 의식(주간/랜덤/간격)을 둔다. [추정]
- **게임 디자이너의 단위는 "아이디어"보다 "결정과 실험"이다.** 디자인 로그·플레이테스트 노트·파킹 랏은 단순 메모가 아니라 프로젝트의 의사결정 이력을 남기는 장치다. 아이디어 앱도 "왜 이 방향을 택했는가"를 붙일 수 있어야 한다. [추정]
- **"next action" 필드는 아이디어를 실행으로 옮기는 가장 값싼 장치다.** 인디 해커와 게임 디자이너 양쪽에서 반복된다. [추정]

### Gaps
- 게임 디자이너 워크플로 자료는 대부분 2011~2025년의 개인 블로그/교육 콘텐츠이며, 최근 대규모 설문이나 업계 통계가 아니다. 표본 편향이 크다.
- 인디 해커의 "아이디어 볼트" 운영 실태를 정량적으로 조사한 자료는 없다. 대부분 자기보고.
- "idea of the day" 같은 데일리 프롬프트가 실제 창의성에 미치는 효과를 측정한 신뢰할 만한 연구는 찾지 못했다.

## 사용자가 칭찬하는 기능 vs 무시/포기하는 기능, PKM 도구의 흔한 불만

### Takeaway
사용자가 실제로 칭찬하는 것은 **빠른 캡처, 로컬 파일/이식성, 백링크, 검색, 데일리 노트, 단순함**이다. 반대로 **전역 그래프, 플러그인 과잉, 개인용 데이터베이스, 정교한 태깅/PARA 체계**는 "멋있지만 유지되지 않는" 기능으로 남는다. 가장 큰 이탈 원인은 기능 부족이 아니라 **유지보수 부담(maintenance tax)** 과 **캡처 마찰**이다.

### Cited Findings

**칭찬되는 것**
- Obsidian 사용자들은 로컬 Markdown, 이식성, 백링크, 검색, 플러그인 생태계를 칭찬한다. "가장 많은 것을 갖췄고, 로컬 우선이며, 글쓰기에 완벽하다" — [Reddit/r/PKMS](https://www.reddit.com/r/PKMS/comments/1pws1p2/a_review_of_all_pkms_apps_in_2025_which_is_your).
- Capacities 사용자는 "생각이 어디에 속하는지 고민하지 않고 캡처하고 태그 몇 개 붙인 뒤 나중에 정리(또는 안 함)"하는 흐름을 칭찬한다 — [Android Authority](https://www.androidauthority.com/capacities-vs-notion-3564829).
- Apple Notes는 "설치 없이 즉시, 동기화·검색·스캔·Pencil이 잘 된다"는 이유로 재평가된다 — [softwaremany](https://softwaremany.com/blog/2025-09-12-note-taking-apps-ranked).
- Heptabase 사용자는 "무한 화이트보드에 이미지와 아이디어를 한눈에 펼칠 수 있다"는 점을 높게 산다 — [Diane's Wonderland](https://dianeswonderland.com/heptabase-review-and-use-cases-2-years-zh).
- HN에서 반복되는 칭찬: "내가 실제로 쓰는 앱이 최고다", "간단한 앱이 매일 쓰는 앱이 복잡한 앱보다 낫다" — [HN 2024](https://news.ycombinator.com/item?id=41228758), [softwaremany](https://softwaremany.com/blog/2025-09-12-note-taking-apps-ranked).

**무시/포기되는 것**
- **전역 그래프**: "쓸모없지만 가끔 예쁘다", "30~40개 파일 넘으면 아무것도 못 찾는다", "로컬 그래프만 유용하다" — [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/1efesl5/graph_view_is_so_fucking_useless), [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/1rcfmaf/please_enlight_me_about_the_graph_view). Roam의 그래프도 "사용 불가" 평가 — [Try or Bye](https://www.tryorbye.com/products/roam-research).
- **플러그인 과잉**: 10,000개 플러그인 시대에 "같은 니치를 해결하는 반쯤 유지되는 플러그인 20개", "설치해도 작동하지 않고 문의할 곳도 없다"는 불만. 한 사용자는 "새 플러그인 설치를 거의 멈췄다"고 한다 — [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/1upqpbq/we_dont_need_20_halfmaintained_plugins_for_the). 2023년에도 "플러그인을 늘릴수록 워크플로가 복잡해지고 인지 부하가 커진다. 업데이트로 깨지고, 기기 간 동기화가 엉킨다"며 대부분을 제거했다는 글 — [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/13quloq/who_else_has_decided_to_get_rid_of_their_plugins).
- 플러그인 마켓 문제: 한 번만 리뷰, 중복, 방치된 플러그인, AI 생성 코드, 보안 스캔 부재 — [Reddit/r/ObsidianMD 플러그인 마켓 비판](https://www.reddit.com/r/ObsidianMD/comments/1kxjr2m/for_a_better_obsidian_plugin_market). "플러그인이 자체 포맷으로 데이터를 저장하면, 플러그인이 죽었을 때 노트를 읽을 수 없다"는 경고 — [Reddit/r/ObsidianMD 10,000 플러그인](https://www.reddit.com/r/ObsidianMD/comments/1xr9w1r/obsidian_just_passed_10000_community_plugins/).
- **과잉 정리**: 6개월간 Second Brain을 운영한 한 사용자의 시간 감사: 태깅 38.5시간(프로젝트 가속 0), 백링크 22시간(0), PARA 재구성 19.5시간(0), 원시 노트 캡처 14시간(프로젝트 2), 실행 항목 리뷰 9시간(3). 총 103시간, ROI -68%. 노트 1개당 23분(가치 8분 + 오버헤드 15분) — [Download Chaos](https://downloadchaos.com/blog/second-brain-productivity-paradox). ※ 개인 자기측정, 표본 1.
- "정교한 폴더·태그·템플릿을 만드는 것이 실사용을 미루는 procrastination이 된다. 단순한 폴더/태그 + 빠른 검색 + 좋은 링크가 낫다" — [softwaremany](https://softwaremany.com/blog/2025-09-12-note-taking-apps-ranked).
- PKM을 "유지해야 하는 시스템"으로 대하면 리팩터링·태깅·메타데이터 청소가 본업을 밀어낸다. "구조는 처음부터 정하는 게 아니라 재사용되면서 창발한다" — [Obsidian Forum: PKM without spare time](https://forum.obsidian.md/t/how-to-get-into-pkm-without-much-spare-time/113804).
- "수집가의 오류(collector's fallacy)": 저장 행위 자체가 심리적 보상을 주지만, 실제 사용은 없다. "완료 착각(completion illusion)": 저장하면 배운 것 같은 느낌 — [Myah](https://www.myah.dev/blog/second-brain-failed), [Silicon Opera](https://siliconopera.com/your-second-brain-is-making-your-first-one-lazy).
- "대부분의 second brain 시스템은 90일 안에 버려진다"는 주장 — [Ultrathink](https://tryultrathink.com/blog/second-brain-myth). ※ 출처가 마케팅 블로그이며 근거 통계는 제시되지 않음. 참고용.
- Reclaim 설문(2023) 인용: 지식 노동자의 82%가 여러 생산성 시스템을 시도했다가 모두 포기했고, 평균 3~5개를 10년간 전전했다 — [Myah](https://www.myah.dev/blog/second-brain-failed). ※ 원 설문을 직접 확인하지 못한 2차 인용.
- HN: "이 공간은 자기계발의 리브랜딩, productivity porn 시장이다. 우리는 노트를 관리하며 일하는 느낌을 받지만 실제로는 미루는 것" — [Hacker News](https://news.ycombinator.com/item?id=34036498). 강한 의견이지만 다수 공감을 받은 댓글.
- "Notes apps are where ideas go to die" — 캡처만 하고 참조하지 않는 노트의 무덤화 — [Hacker News 토론](https://news.ycombinator.com/item?id=36136179).

**태그 vs 폴더**
- "폴더는 나누기 위해, 태그는 연결하기 위해(folders are for dividing; tags are for joining)" — [Jorge Arango](https://jarango.com/2022/08/23/how-to-use-tags-to-manage-your-information). 다만 태그는 남용되기 쉽고, 항목당 1~3개를 권장.
- 태그 계층이 깊어지면 폴더처럼 단일 소속 구조로 퇴화한다. 폴더/태그는 내용을 담지 못해 중요한 객체 설명이 빠진다 — [Andrew Wang](https://medium.com/@andrew_wy/throw-folders-and-tags-into-the-trash-in-pkm-3a6179371835).
- 실무 권장: 안정적인 경계는 폴더, 가벼운 설명은 태그, 관계가 중요하면 링크. 과도한 중첩·태그·메타데이터 금지 — [AFFiNE](https://affine.pro/blog/how-to-organize-personal-knowledge-base).

### Inferences
- **기능 채택률은 "유지 비용"에 반비례한다.** 그래프·플러그인·데이터베이스는 데모에서 빛나지만, 매일의 캡처·검색 루프에 기여하지 않으면 버려진다. [추정]
- **정리의 정점은 "검색 가능한 최소 구조"다.** 폴더 2단계 + 태그 1~3개 + 링크 + 검색이 실사용에서 살아남는 조합. [추정]
- **이탈은 서서히 온다.** 흥분(1~2주) → 미끄러짐(3~4주) → 죄책감(5~8주) → 앱을 열지 않음. 캡처 inbox가 처리 속도를 앞지르는 순간 무너진다 — [Myah](https://www.myah.dev/blog/second-brain-failed). [추정/2차]

### Gaps
- "82%가 포기" 같은 수치는 원 설문을 확인하지 못했다. 2차 인용이며, 표본·질문 설계를 알 수 없다.
- 기능별 실제 사용률(예: 그래프 뷰 주간 활성 사용자)에 대한 공식 통계는 없다. Reddit 여론은 자기선택 표본이다.
- 플러그인 피로가 도구 이탈로 이어지는 인과관계를 측정한 연구는 없다.

## AI 기능: 채팅, 시맨틱 검색, 자동 링크, 자동 태깅, 요약 — 무엇이 통하고 무엇이 실망시키는가

### Takeaway
AI가 실제로 시간을 버는 지점은 **요약, 전사(transcription), 출처 인용이 있는 노트 Q&A, 시맨틱 검색, 관련 노트 표면화**다. 반면 **노트를 대신 써주는 생성형 글쓰기, 자동 태깅/자동 정리의 불투명한 결과, 페이지를 조작하지 못하는 채팅**은 실망을 만든다. 핵심 기술 조건은 ① 키워드+시맨틱 하이브리드 검색 ② 답변의 출처 표시 ③ 사용자가 결과를 검증·수정할 수 있는 통제권이다.

### Cited Findings

**통하는 것**
- 400개 노트를 대상으로 실제 절약 시간을 기록한 리뷰: 요약(2,000단어 → 6불릿, 8~12분 절약), 노트 Q&A/RAG(조회당 3~5분), 자동 태그·자동 링크(잊고 있던 관련 노트 표면화), 화자 라벨이 있는 오디오 전사, 시맨틱 검색. 나머지(AI 글쓰기, AI 템플릿, 챗봇 마스코트, 아무도 안 읽는 데일리 요약)는 "마케팅 표면적" — [Noteshik](https://noteshik.com/blog/note-app-with-ai-2026-which-features-actually-matter). ※ 벤더 블로그(Noteshik)이므로 이해관계 있음.
- Mem.ai 사용자: 구조화 없이 흩어진 노트에 "미완료/중요 업무", "미완료 보고서 표로" 같은 질의가 잘 작동하고 원문 링크를 준다. 웹클리퍼·이메일 입력·Markdown 내보내기도 강점. 아쉬운 점은 같은 시맨틱 쿼리를 반복 실행할 수 없다는 것 — [MPU Talk](https://talk.macpowerusers.com/t/semantic-searchable-unstructured-notes-mem-ai-vs-notion-vs/43042).
- Notion AI의 강점으로 회의 전사·요약, 대량 상태 변경, 워크스페이스 검색이 반복적으로 꼽힌다 — [Reddit/r/Notion](https://www.reddit.com/r/Notion/comments/1nrrp97/ai_agent_kinda_not_that_good), [Reddit/r/Notion](https://www.reddit.com/r/Notion/comments/1mucgt6/is_notion_ai_actually_useful_for_you/). "회의 노트만으로도 값어치를 한다"는 의견도 있다 — [Reddit/r/Notion](https://www.reddit.com/r/Notion/comments/1mucgt6/is_notion_ai_actually_useful_for_you/).
- Tana의 AI 음성 메모/회의 전사는 "네이티브"라는 평가. 다만 학습 곡선과 모바일 UX가 발목을 잡는다 — [Four Hour Freedom](https://fourhourfreedom.substack.com/p/i-left-tana-for-obsidian-after-recent).

**실망시키는 것**
- Notion AI: 47개 태스크 번호 매기기를 시키자 속성 생성에 실패하고, "했다"고 우기다가 결국 속성을 삭제. 단순 결정론적 작업에서 무너진다 — [Reddit/r/Notion](https://www.reddit.com/r/Notion/comments/1nrrp97/ai_agent_kinda_not_that_good). 인보이스 최고 번호를 찾으라는 요청에 "수를 지어냈다"는 리뷰 — [Macworld](https://www.macworld.com/article/2864423/notion-review-the-most-customizable-productivity-app-around.html). 2025년 시점 데이터베이스 속성을 직접 편집하지 못하고, 컨텍스트가 커지면 페이지가 얼고, 빈 페이지에도 요약을 생성 — [Reddit/r/Notion AI 한계](https://www.reddit.com/r/Notion/comments/1j1rlxd/notion_ai_and_its_limitations).
- Notion 3.0 AI 에이전트: 프로젝트 제안 초안 작성은 "몇 시간을 절약"했지만, 두 번이나 지시를 무시하고 페이지 서식·임베드 파일을 망가뜨렸다. "오븐에 더 넣어야 한다" — [Barnes Tech](https://barnes.tech/blog/notion-30-notion-ai-follow-up).
- "AI가 생성한 요약·아이디어는 일반적(generic)이고, 고치느라 직접 쓰는 것보다 오래 걸린다" — [Reddit/r/Notion](https://www.reddit.com/r/Notion/comments/1kmba8k/unpopular_opinion_ai_is_overhyped_in_notion_and). "AI가 내 스타일로 글을 쓰게 하는 것은 약하다" — [Reddit/r/Notion](https://www.reddit.com/r/Notion/comments/1mucgt6/is_notion_ai_actually_useful_for_you/).
- Mem의 자동 링크: 관련 없는 링크를 띄우거나 명백한 링크를 놓치고, 왜 연결했는지 통제할 수 없다 — [yaranga.net](https://yaranga.net/articles/ai-vs-manual-pkm-which-wins-retrieval-in-2026/). 자동 인덱싱은 조용히 틀릴 수 있다(예: 앨범을 Pink Floyd 1973으로 잘못 분류해도 경고 없음).
- "Chat with your notes"의 실패는 모델이 아니라 검색(retrieval)에서 온다. 유사도(similarity)는 관련성(relevance)과 다르고, 임베딩은 부정·최신성·진실값을 구분하지 못한다. "가격 인상을 결정했나?"라는 질문에 "인상 논의" 노트와 "인상하지 않기로 결정" 노트를 똑같이 끌어온다 — [Prompt20](https://blog.prompt20.com/posts/ai-note-taking-second-brain).
- 종단간 암호화(E2EE) 도구는 서버가 내용을 읽을 수 없어 서버측 AI 통합이 제한된다(Reflect 사례) — [yaranga.net](https://yaranga.net/articles/ai-vs-manual-pkm-which-wins-retrieval-in-2026/).
- 사용자는 "AI가 내가 나중에 어떻게 검색할지 알 수 없다"며 자동 분류를 회의적으로 본다. 구조화 도구(Tana 등)를 쓰지 않고도 Mem의 시맨틱 채팅이 잘 작동한다는 반례도 있다 — [MPU Talk](https://talk.macpowerusers.com/t/semantic-searchable-unstructured-notes-mem-ai-vs-notion-vs/43042).

**검색 품질: 하이브리드가 정답**
- T²-RAGBench에서 BM25 키워드 검색이 대부분 지표에서 dense 임베딩보다 우수: Recall@5 0.644 vs 0.587, MRR@3 0.411 vs 0.351. 하이브리드 RRF는 Recall@5 0.695, 리랭커 추가 시 0.816 — [yaranga.net](https://yaranga.net/articles/ai-vs-manual-pkm-which-wins-retrieval-in-2026/).
- 시맨틱 검색이 강한 것: 모호한 개념 질의, 바꿔 말한 표현, 다국어. 약한 것: 정확한 문자열(고유명사, 에러 코드, URL), 날짜 필터, 불리언. 정답은 하이브리드 — [Noteshik](https://noteshik.com/blog/note-app-with-ai-2026-which-features-actually-matter).
- Notion AI 검색은 시맨틱만 써서 정확 문자열 질의에서 눈에 띄게 놓친다는 지적 — [Noteshik](https://noteshik.com/blog/note-app-with-ai-2026-which-features-actually-matter). ※ 경쟁사 블로그.
- 노트가 검색되려면 ① 한 노트에 하나의 아이디어 ② 첫 줄에 결론 ③ 그 자체로 맥락이 서게 써야 한다. "그거", "이 수정" 같은 대명사가 검색 실패의 최대 원인 — [MemX](https://memx.app/blog/write-notes-ai-can-actually-find).

**신뢰·통제**
- 좋은 도구는 답변이 어떤 노트에서 왔는지 보여줘야 한다. "인용을 요구하라(demand citations)" — [Prompt20](https://blog.prompt20.com/posts/ai-note-taking-second-brain).
- 네 가지 검색 모달리티(키워드·메타데이터·그래프·시맨틱)는 각각 다른 실패 모드를 보완한다. 그래프는 인간의 판단, 시맨틱은 기계의 추론. 둘의 차이가 가장 신호가 큰 공간 — [Dave Brear](https://davebrear.ai/posts/the-fourth-search).

### Inferences
- **AI의 가치는 "대신 생각하기"보다 "찾기·압축·연결"에 있다.** 요약·전사·검색·관련 노트 제안은 검증 가능하고 시간이 절약된다. 생성형 글쓰기·자동 정리는 검증 비용이 커서 외면받는다. [추정]
- **자동 태깅/자동 링크는 "제안"이어야 하고 "결정"이면 안 된다.** 불투명한 자동 연결은 통제감을 잃게 만든다. [추정]
- **경량 앱에서 AI는 opt-in 보조 기능이 적합하다.** 캡처 경로에 AI를 끼워 넣으면 마찰이 늘고, 검색·회고 경로에 두면 가치가 크다. [추정]

### Gaps
- AI 기능의 실제 유지율·재사용률에 대한 정량 데이터가 없다. 대부분 리뷰어의 단기 체험.
- 한국어/다국어 노트에서 시맨틱 검색 품질을 비교한 자료는 확보하지 못했다.
- Tana·Capacities·Heptabase의 AI 기능을 동일 조건에서 비교한 벤치마크가 없다.

## 경량·오피니언이 강한 웹 앱이 잘해야 할 것 (아이디어 캡처 → 후일의 어셈블)

### Takeaway
경량 앱의 승부처는 기능 수가 아니라 **캡처의 0마찰, 한 곳의 inbox, 빠른 재발견, 그리고 "어셈블"으로 이어지는 승격 경로**다. 그래프·플러그인·데이터베이스·자동 정리는 첫 버전에서 넣지 말고, ① 즉시 캡처 ② 키워드 우선 검색 ③ 랜덤/주간 리서피싱 ④ 상태·next action ⑤ Markdown/JSON 내보내기 ⑥ 선택적 AI(출처 인용)로 시작하는 것이 합리적이다.

### Cited Findings
- 캡처 마찰이 실제 이탈 원인: "Obsidian 모바일은 빠른 캡처에 끔찍하다. Apple Notes는 1초도 안 걸리는데 Obsidian은 몇 초 걸린다" — [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/1kxs2zb/what_is_your_mobile_ios_workflow_and_how_do_you). "앱을 열고 인덱싱을 기다리는 사이 생각이 증발한다" — [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/1vnjopo/quick_capture).
- 캡처와 정리는 분리해야 한다: "캡처 단계는 최대한 마찰 없이, 하지만 재방문하지 않으면 무용지물" — [Reddit/r/ObsidianMD](https://www.reddit.com/r/ObsidianMD/comments/1vnjopo/quick_capture). 데일리 노트에 던져두고 나중에 링크로 승격하는 패턴 — 같은 스레드.
- 아이디어 inbox의 최소 구조: 유형 태그 + 30분 이내 next action. 60초 안에 캡처되지 않으면 필드를 줄여라 — [Koder.ai](https://koder.ai/blog/side-project-idea-inbox).
- 랜덤 재노출은 "20분 남았는데 뭘 할지 모를 때" 유용하다. 상태 필터와 함께 쓰면 잊힌 아이디어가 실행 후보가 된다 — [idea.log](https://mcginniscommawill.com/posts/2026-01-05-idea-log-an-iphone-app-for-capturing-ideas).
- "주 1회 랜덤 노트 하나"가 전부 리뷰하려는 부담을 없앤다 — [note.com](https://note.com/ottaka18/n/n03abd41cb9a4).
- 주간 리뷰 20분: 중복 삭제 → 태그별 묶음 → excitement/impact/effort 점수 → 1~3개만 터치 → 나머지 죄책감 없이 보관 — [Koder.ai](https://koder.ai/blog/side-project-idea-inbox).
- "간단한 앱이 매일 쓰는 앱이 복잡한 앱보다 낫다. 데모에서 좋아 보이는 앱이 일상에서 좌절을 준다" — [softwaremany](https://softwaremany.com/blog/2025-09-12-note-taking-apps-ranked).
- "도구가 아니라 워크플로를 고르라. 가장 강력한 앱도 자연스러운 작업 방식과 맞지 않으면 무용하다" — [softwaremany](https://softwaremany.com/blog/2025-09-12-note-taking-apps-ranked).
- 데이터 이식성은 신뢰의 기반: Obsidian은 로컬 파일, Capacities는 자동 Markdown/PDF/CSV 내보내기, Roam은 클라우드 종속으로 AI 시대에 불리 — [Medium 비교](https://medium.com/@ann_p/capacities-vs-obsidian-vs-notion-vs-logseq-2025-feature-comparison-72bff05e496c), [WenHao Yu](https://yu-wenhao.com/en/blog/roam-research-to-obsidian).
- 검색은 pull, 리서피싱은 push. 둘 다 필요하다 — [dsebastien](https://www.dsebastien.net/resurfacing-in-obsidian-find-the-notes-you-forgot-you-had).
- 시맨틱 검색은 키워드의 보완이지 대체가 아니다. 하이브리드가 정확 문자열과 개념 질의를 모두 잡는다 — [yaranga.net](https://yaranga.net/articles/ai-vs-manual-pkm-which-wins-retrieval-in-2026/), [Noteshik](https://noteshik.com/blog/note-app-with-ai-2026-which-features-actually-matter).
- AI 답변에는 출처가 필요하고, 사용자가 검증할 수 있어야 한다 — [Prompt20](https://blog.prompt20.com/posts/ai-note-taking-second-brain).
- "아이디어를 적는 것만으로는 쌓이고 스트레스가 된다. 작은 action item을 계획해야 한다" — [Hacker News](https://news.ycombinator.com/item?id=18837345).

### Inferences

**반드시 잘해야 할 7가지** [추정]
1. **0마찰 캡처**: 앱 열기 → 커서 포커스까지 1~2초. 제목·폴더·태그·속성 모두 선택 사항. 모바일 PWA/share target/음성 입력. 오프라인에서도 저장.
2. **단일 inbox + 타임라인**: 모든 캡처가 한 곳에 시간순으로 쌓이고, "오늘" 화면에서 바로 보인다. 분류는 캡처 후.
3. **빠른 검색**: 키워드 전문 검색을 기본으로, 태그/상태 필터. 시맨틱은 2단계로 추가하되 하이브리드로.
4. **재발견(resurfacing)**: 랜덤 1개, "작년 오늘", "6개월간 안 열린 노트", 주간 다이제스트. 알림이 아니라 이미 여는 화면(오늘/홈)에 embed.
5. **승격 경로(promotion)**: fleeting → note/idea → project. "이 아이디어를 프로젝트로" 버튼, next action 필드, 상태(new/exploring/building/parked/done).
6. **어셈블(assembly)**: 관련 노트/아이디어를 모아 한 문서로 묶는 "보드" 또는 "스티칭" 뷰. 링크·태그·검색으로 후보를 모으고, 드래그로 순서를 잡아 초안으로.
7. **이식성과 신뢰**: Markdown/JSON 전체 내보내기, 자동 백업, 로컬 우선 또는 최소한 오프라인 캡처 큐.

**피해야 할 것** [추정]
- 전역 그래프를 헤드라인 기능으로. 로컬 관계·고아 노트 탐지 정도가 실용적.
- 플러그인 마켓/무한 커스터마이징. 오피니언이 강한 앱은 "이렇게 쓰라"고 제안해야 한다.
- 캡처 시 필수 메타데이터(프로젝트·태그·상태). 마찰의 주범.
- 자동 태깅/자동 정리를 기본값으로. 제안은 하되 사용자가 승인.
- AI 채팅이 노트를 읽기만 하고 수정·이동·연결을 못 하는 것. "채팅 with notes"보다 "검색 + 인용 + 제안"이 신뢰가 높다.
- 과도한 대시보드/통계. 캡처율·완료율 정도의 가벼운 지표면 충분.

**포지셔닝 제안** [추정]
- "노트 앱"이 아니라 "아이디어 파이프라인"으로 정의: Capture → Resurface → Promote → Assemble.
- 첫 화면은 빈 에디터가 아니라 "오늘의 캡처 + 다시 만난 아이디어 1~3개 + 승격 후보".
- 차별점은 그래프가 아니라 **재방문 의식의 자동화**와 **어셈블 뷰**. PKM 도구들이 못 하는 "흩어진 아이디어를 한 편의 글로 묶는" 경험.

### Gaps
- "경량 앱이 어떤 기능을 먼저 넣어야 하는가"에 대한 직접적인 사용자 조사는 없다. 위 7가지는 관찰된 마찰·워크플로에서 도출한 설계 추론이다.
- 어셈블(assembly) UX의 구체적 패턴(예: 보드, 아웃라인, 카드 스티칭)을 비교한 자료는 부족하다. Heptabase 화이트보드가 가장 근접하지만 웹 경량 앱에 그대로 옮길 수 있는지는 미검증.
- 웹 앱의 오프라인 캡처·동기화 신뢰성에 대한 기술적 벤치마크는 이 조사 범위 밖이다.
