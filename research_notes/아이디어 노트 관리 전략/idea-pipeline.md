# 아이디어 파이프라인과 제품 발견 전략: 솔로 크리에이터용 (2026)

> 조사 범위: 아이디어 수집(inbox)에서 build/kill 결정까지의 단계, 우선순위 프레임워크, 리뷰 루틴, 포트폴리오 사고, 아이디어 조합, 실패 모드, AI 활용. 솔로 크리에이터(1인) 기준으로 기업용 관행을 번역하고 overkill을 표시한다.
>
> 출처 성격: Torres/Cooper/Cagan/Ries/Intercom 같은 1차 practitioner 자료와 PM·indie hacker 블로그/에세이를 혼합했다. 학술적 실증 연구는 드물며, 각 섹션의 Gaps에 근거의 한계를 명시했다.

## 1. 어떤 단계별 파이프라인이 존재하는가: capture/inbox → triage → incubate → validate → build/kill

### Takeaway
솔로 크리에이터에게 필요한 것은 5단계 안팎의 가벼운 stage-gate다. 기업용 Stage-Gate의 산출물·회의·포트폴리오 거버넌스를 복제하지 말고, "관문(gate)의 질문"과 "학습 속도(learning velocity)"만 가져온다. 핵심 원칙은 모든 아이디어가 상태(state)와 다음 행동(next action)을 갖게 하는 것이다.

### Cited Findings
- Stage-Gate는 원래 신제품 개발(NPD)을 위한 governance process로, 특히 제조업 맥락에서 발전했으며 각 gate에서 go/no-go를 결정한다. Cooper의 2026 next-gen Stage-Gate는 "more bureaucracy or better prediction"이 아니라 "gates designed to maximize learning velocity through conditional Go decisions, rapid feedback loops, and dynamic, real-time governance"를 강조한다. 같은 글은 "AI가 개발 주기를 압축하고 고객 피드백이 즉각적"인데도 많은 기업이 여전히 정적인 혁신 거버넌스를 쓴다고 지적한다. — [Cooper, Next Generation Stage-Gate (2026)](http://bobcooper.ca/articles/next-generation-stage-gate-and-whats-next-after-stage-gate)
- 전통 Stage-Gate는 "too linear, too rigid, too planned"라서 더 혁신적이고 역동적인 프로젝트를 다루기 어렵고 "not adaptive enough"라는 비판을 받아왔다. Cooper는 Agile/Lean 요소를 통합한 next-gen 모델을 제안한다. — [Cooper, Beyond Stage-Gate & Agile (PDF)](https://bobcooper.ca/images/files/articles/2/11-Beyond%20Stage-Gate-&-Agile.pdf)
- Lean Startup의 핵심은 build-measure-learn feedback loop, MVP, validated learning, innovation accounting, pivot or persevere다. "Too many startups begin with an idea... spend months, sometimes years, perfecting that product without ever showing the product... to the prospective customer"이며, 고객의 무관심(indifference)이 확인될 때 실패한다. — [The Lean Startup, Principles](https://www.theleanstartup.com/principles)
- Marty Cagan의 four big risks: value risk(고객이 사거나 쓰려는가), usability risk(사용법을 이해하는가), feasibility risk(팀이 만들 수 있는가), business viability risk(비즈니스에 맞는가). 강한 제품 팀은 특히 value와 viability risk를 early에 다룬다. — [SVPG, The Four Big Risks](https://www.svpg.com/four-big-risks/)
- Teresa Torres의 Opportunity Solution Tree(OST): 맨 위 desired outcome → opportunity space(unmet needs, pain points, desires) → solution space → assumption tests. 전제 조건은 target customer/value proposition 가설, 명확한 outcome, 3-4개의 story-based customer interviews다. — [Product Talk, Opportunity Solution Trees](https://www.producttalk.org/opportunity-solution-trees)
- Torres는 "one small opportunity at a time"을 권하고, target opportunity에 대해 3개 solution을 비교하며, 가장 risky한 assumption부터 test하라고 한다. 또한 3-4개 interview마다 opportunity space를 갱신하고, "crummy first draft"를 받아들여 analysis paralysis를 피하라고 조언한다. — [Product Talk, Opportunity Solution Trees](https://www.producttalk.org/opportunity-solution-trees)
- Torres의 continuous discovery는 최소 주 1회 고객 touchpoint를 기준으로 한다. 이는 제품을 이미 만들고 있는 팀의 cadence다. — [Product Talk, Opportunity Solution Trees](https://www.producttalk.org/opportunity-solution-trees); [GetPerspective, AI Customer Discovery 2026](https://getperspective.ai/blog/ai-customer-discovery-in-2026-running-continuous-discovery-at-scale)

### Inferences
- **솔로용 5단계 파이프라인** (기업용 5-stage를 축소한 "stage-gate lite"):

  | Stage | 목적 | Timebox | Exit gate |
  |---|---|---|---|
  | Inbox (capture) | 떠오른 아이디어를 한 곳에 적는다 | 60초 이내 | 없음. 판단 금지 |
  | Triage | Kill / Park / Incubate / Promote 중 하나로 분류 | 주 15-20분 | "이 아이디어에 1시간을 쓸 가치가 있는가?" |
  | Incubate | target user, 관찰된 문제, core promise, riskiest assumption, cheapest test를 1페이지로 정의 | 1-4주 | "값싸게 반증할 수 있는가?" |
  | Validate | interview, landing page, pre-sale, prototype, concierge MVP 등으로 value/viability를 test | 1-2주 | "build에 2-6주를 쓸 만한 증거가 있는가?" |
  | Build | smallest coherent product를 만들어 ship | 2-6주 | "초기 traction이 있는가?" |
  | Live / Archive | traction이 있으면 main bet으로 운영, 없으면 kill 후 archive | 지속 | kill criteria 또는 traction |
- **관문(gate)은 점수가 아니라 질문이다.** 각 gate에 3-5개의 binary question을 둔다. 예: Gate 1(worth an hour?) — 최근 1개월 안에 이 문제를 겪는 사람을 직접 봤/들었는가? 이 아이디어가 내가 가진 audience/distribution과 맞는가? 이미 하고 있는 것과 중복되지 않는가? Gate 2(testable?) — target user를 한 문장으로 정의할 수 있는가? riskiest assumption이 무엇인지 말할 수 있는가? 2주 안에 falsifiable test를 설계할 수 있는가? Gate 3(build?) — 인터뷰 5-10명 중 절반 이상이 문제를 unprompted로 설명했는가? pre-order/LOI/대기명단 등 행동 증거가 있는가? 6주 안에 v1을 ship할 수 있는가? Gate 4(traction?) — launch 후 4주 안에 활성 사용자 10명 또는 유료 고객 3명이 있는가? retention/재사용 신호가 있는가?
- **Continuous discovery의 솔로 번역:** 주 1회 touchpoint는 이미 build 중인 제품의 cadence다. 아직 선택되지 않은 아이디어 인벤토리 전체에 적용할 필요는 없고, Validate 단계에 들어간 아이디어에만 주 1-2회 interview/playtest를 붙이면 충분하다.
- **프레임워크 조합:** Stage-Gate는 "언제 멈추고 언제 다음 단계로 갈지"를 정하는 decision layer로, Lean Startup은 "어떤 test를 어떤 순서로 할지"를 정하는 experiment layer로, OST는 "opportunity와 solution을 혼동하지 않게" 만드는 mapping layer로 쓴다. 셋을 모두 ceremonially 운영하면 솔로에게는 과하다. 실제로는 OST 1장 + 4개 gate 질문 + 1개의 active test면 충분하다.
- **게임 아이디어의 경우:** MVP는 full game이 아니라 "playable vertical slice"(core loop 1개, 10-15분 플레이)다. Build gate 전에 5-10명 playtest, "다시 하고 싶은가/친구에게 추천하겠는가"를 행동으로 확인한다. Demand signal은 Steam wishlist, itch.io page, demo 참여, community 반응으로 본다. App/product 아이디어는 landing page, pre-sale, concierge MVP, clickable prototype이 더 싸다. 게임은 제작비와 취향(taste) 리스크가 크므로 "만들기 전에 재미를 증명할 수 있는가"를 별도 gate로 둔다. — [Lean Startup 원리](https://www.theleanstartup.com/principles)와 [smallest coherent product](https://etienne.saveourstartup.org/guides/idea-to-shippable-product)를 게임에 적용한 추론.
- **Overkill for one person:** 5단계 Stage-Gate의 formal deliverable(시장조사 보고서, 재무 모델, gate review meeting), portfolio governance board, stage별 RACI, full OST를 모든 아이디어에 만드는 것, 아직 선택하지 않은 아이디어에 대해 매주 고객 인터뷰를 돌리는 것. 솔로에게 필요한 것은 "gate 질문 + WIP limit + review cadence"이지 "innovation bureaucracy"가 아니다.

### Gaps
- Stage-Gate를 솔로 크리에이터 규모로 적용한 canonical source는 찾지 못했다. 위 5단계 번역은 Cooper의 next-gen 원리와 Lean Startup/OST를 결합한 추론이다.
- 솔로 크리에이터의 최적 review cadence에 대한 실증 연구는 없다. 대부분 practitioner advice다.
- 게임 장르별(예: narrative, roguelike, simulation) validation 방법의 차이는 이 노트의 범위 밖이며, 별도 조사가 필요하다.

## 2. 우선순위·점수화 프레임워크: RICE, ICE, impact/effort matrix, weighted scoring — 언제 유용하고 언제 해로운가

### Takeaway
점수화는 "비교 가능한 옵션이 여러 개 있고, 입력 데이터가 어느 정도 있을 때" 유용하다. 솔로의 초기 아이디어 단계에서는 RICE/ICE의 정밀도가 허구가 되기 쉽다. 점수는 결정자가 아니라 "가정을 드러내는 대화 도구"로만 쓰고, 최종 결정은 constraint와 evidence로 한다.

### Cited Findings
- RICE = Reach × Impact × Confidence ÷ Effort. Reach는 일정 기간당 영향을 받는 사람 수, Impact는 3(massive)/2(high)/1(medium)/0.5(low)/0.25(minimal), Confidence는 100%/80%/50%, Effort는 person-months로 추정한다. — [Intercom, RICE](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers)
- Intercom은 "RICE scores shouldn't be used as a hard and fast rule"이라고 명시한다. dependency, table stakes, 의도적인 out-of-order 작업이 있을 수 있다. — [Intercom, RICE](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers)
- RICE가 겨냥하는 편향은 pet ideas(내가 쓸 제품), clever ideas(영리한 아이디어), new ideas(새로운 것), effort discounting(노력 과소평가)이다. — [Intercom, RICE](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers)
- 실무 비판: "Teams that treat the score as the decision, rather than as a structured way to surface the disagreement underneath, end up shipping the wrong things." — [Product Pieces, Issue 24](https://productpieces.io/the-read/issue-24-rice)
- RICE에 대한 practitioner 이탈을 보여주는 글들이 있다: "Why did I stop using the RICE Model?" — [VentureHQ/Medium](https://medium.com/venturehq/why-did-i-stop-using-the-rice-model-24b14aa6b16f); "RICE Ain't So Nice" — [Honest PM](https://honestpm.substack.com/p/rice-aint-so-nice)
- ICE = Impact × Confidence × Ease, 각 1-10. Sean Ellis가 growth experiment 우선순위를 위해 대중화했다. 빠르고 ceremony가 적다. — [Helio/ZURB, ICE Scoring Model](https://helio.zurb.com/product-discovery/product-management-frameworks/ice-scoring-model/)
- Impact/effort matrix는 2x2 grid로, quick wins / big bets / fill-ins / drop(또는 not now)으로 분류한다. 빠른 시각적 triage에는 유용하지만 nuance를 잃는다. — [Whimsical, Prioritization Matrix](https://whimsical.com/learn/guides/prioritization-matrix); [Lucas Hubert, Impact Effort Matrix](https://lucashubert.me/writing/impact-effort-matrix)

### Inferences
- **언제 유용한가:**
  - 하나의 제품 안에서 비교 가능한 5-15개의 feature/growth experiment를 다룰 때.
  - reach/usage data가 최소한 일부 있을 때.
  - 이해관계자(혹은 미래의 나)에게 trade-off를 설명해야 할 때.
  - 점수를 "결정"이 아니라 "가정 목록"으로 쓸 때. 각 입력값에 근거와 "what would change my mind"를 붙인다.
- **언제 해로운가:**
  - Pre-launch/zero-data: Reach는 발명되고, Confidence는 느낌이며, Effort(person-months)는 1인의 calendar time·energy·context switching을 반영하지 못한다.
  - 서로 다른 유형/단계의 아이디어를 비교할 때: feature, 신제품, content bet은 같은 scale이 아니다.
  - 1인 capacity: RICE는 opportunity cost, maintenance burden, distribution leverage를 무시한다.
  - 점수가 결정이 될 때: false precision, anchoring, gaming, analysis paralysis.
  - Impact/effort의 "quick wins" 편향: 작고 안전한 일이 의미 있는 bet을 밀어낸다.
- **솔로용 대안: constraint-first filter → evidence.** 점수 대신 6개 질문:
  1. **Distribution:** 2주 안에 target user 20명을 이 제품 앞에 데려올 수 있는가? (내 audience/channel advantage)
  2. **Observed problem:** 최근 1개월 안에 이 문제를 실제로 본/들은 적이 있는가, 아니면 가설인가?
  3. **Time-to-test:** 2주 안에 falsifiable test를 돌릴 수 있는가?
  4. **Time-to-v1:** 6주 안에 usable v1을 ship할 수 있는가?
  5. **Fit:** 12개월 동안 이걸 유지/지원하고 싶은가? 내 skill/audience/asset을 compounding하는가?
  6. **Reversibility:** 틀렸을 때 비용은 얼마인가? reusable asset이 남는가?
  이 filter를 통과한 3-5개만 shortlist로 두고, 그중 "learning per week"와 "distribution leverage"가 큰 것을 고른다.
- **점수를 꼭 써야 한다면:** Reach를 "이번 달에 실제로 도달 가능한 audience 수"로, Effort를 "내 calendar weeks"로 바꾼다. Strategic fit과 maintenance burden은 multiplier가 아니라 veto(탈락 조건)로 둔다. Weighted scoring(10개 기준, 가중치, sensitivity analysis)은 아이디어 10개 미만인 솔로에게 overkill이다. 단순 rank + rationale이면 충분하다.
- **가장 큰 위험은 정밀해 보이는 착시다:** RICE/ICE의 입력값이 추측인데도 점수가 소수점으로 나오면, 근거 없는 숫자가 결정을 정당화한다. Confidence 80%는 근거가 아니라 느낌일 수 있으므로, 숫자 옆에 "왜 이 값인지" 한 줄을 반드시 적는다.
- **Weighted scoring의 솔로용 사용처:** 후보가 2-3개로 좁혀졌고 기준 간 trade-off가 분명할 때만 쓴다. 예: distribution fit 40%, personal fit 30%, time-to-v1 20%, revenue potential 10%. 가중치는 "내 상황"에서 나와야 하며, 남의 template을 그대로 쓰지 않는다.
- **아이디어 단계의 metric:** "impact per effort"보다 "learning per week"가 낫다. 어떤 test가 value/viability/distribution에 대해 가장 많은 것을 가르쳐 주는가? 점수는 shortlist 이후에만, 그것도 "대화를 위한 구조"로 쓴다.
- **Overkill for one person:** 10개 이상의 weighted criteria, 가중치 최적화, sensitivity analysis, scoring dashboard, RICE를 모든 inbox 아이디어에 적용하는 것. 솔로에게는 "6-question filter + 1-page rationale"이면 충분하다.

### Gaps
- RICE vs ICE vs human judgment를 솔로 크리에이터 population에서 비교한 rigorous study는 찾지 못했다. 대부분 practitioner opinion이다.
- Weighted scoring의 솔로-specific guide는 찾지 못했다. 위 대안은 RICE/ICE의 구조적 한계에 대한 추론이다.
- RICE가 실제로 Intercom에서 폐기되었는지에 대한 상반된 주장이 있다. "Allegedly, Intercom has stopped using RICE"라는 2차 주장이 있으나, Intercom의 공식 글(2018)은 RICE를 소개하고 있으므로 "현재 폐기되었다"고 단정하지 않는다. — [Honest PM](https://honestpm.substack.com/p/rice-aint-so-nice); [Intercom](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers)

## 3. 리뷰 루틴: weekly/monthly review, someday/maybe, idea graveyard/archive, kill criteria, zombie ideas

### Takeaway
리뷰의 목적은 "아이디어를 정리하는 것"이 아니라 "결정을 내리는 것"이다. 주간 triage, 월간 portfolio review, 분기별 cull의 3단 리듬이면 충분하다. 모든 아이디어는 active / parked(with date) / dead 중 하나여야 하며, limbo(어디에도 속하지 않은 채 계속 신경 쓰이는 상태)는 허용하지 않는다.

### Cited Findings
- GTD(Getting Things Done)에서 someday/maybe list는 weekly review의 "Get Creative" 섹션에서 매주 검토하는 것이 권장된다(David Allen). — [FaceDragons, How Often Should I Review the Someday Maybe List?](https://facedragons.com/productivity/how-often-should-i-review-the-someday-maybe/)
- Someday/maybe list는 검토하지 않으면 "black hole"이 된다. tag, smart writing, review date로 관리해야 한다. — [Facilethings, The Someday/Maybe List: How to Keep It from Becoming a Black Hole](https://facilethings.com/blog/en/the-someday-maybe-list-how-to-keep-it-from-becoming-a-black-hole)
- Idea debt는 "the accumulated mental burden of all the ideas and unfinished projects you've already emotionally invested in, and that you're planning to get to someday, somehow"다. 단순 wishlist가 아니라, notes/research/half-finished drafts까지 들어간 것들이다. — [Jessica Abel, What is Idea Debt? (2026 update)](https://jessicaabel.com/idea-debt)
- Idea debt는 capacity를 소모한다: "Maintaining a backlog of ideas and half-finished projects over the long term steals your capacity to do, really, any of it at all." — [Jessica Abel](https://jessicaabel.com/idea-debt)
- Type P(perfectionism/procrastination)와 Type N(nostalgia/sunk cost)가 있다. Collect phase는 무한히 지속될 수 있고, Decide phase로의 의도적 전환이 없으면 모든 것이 쌓인다. 오래 방치된 아이디어는 Type P를 거쳐 Type N으로 변한다. — [Jessica Abel](https://jessicaabel.com/idea-debt)
- Zombie project는 성과가 나쁜데도 kill하지 못하는 프로젝트다. 핵심 원인은 sunk cost fallacy로, 이미 투자한 시간/자원 때문에 계속 투자한다. — [IdeaToValue, Zombie ideas and Vampire ideas](https://ideatovalue.com/inno/nickskillicorn/2022/01/zombie-ideas-and-vampire-ideas); [Unbounded Thinking, Innovation Portfolio Management](https://unboundedthinking.com/foundations/innovation-portfolio-management/)
- Kill criteria를 upfront에 정하는 것이 sunk cost fallacy에 맞선다. "objective kill criteria before spending" / "upfront kill criteria and the zero-base test" 같은 practitioner 권고가 있다. — [Deeney Enterprises, Define Kill Criteria to Avoid Zombie Projects](https://deeneyenterprises.com/qdd/podcast/define-kill-criteria-to-avoid-zombie-projects/); [Medium, The Sunk-Cost Trap](https://medium.com/@aslam.iit.ju41/the-sunk-cost-trap-how-smart-people-waste-years-on-projects-they-should-have-quit-in-week-two-325cbd223237)
- Torres는 3-4개 interview면 opportunity mapping을 시작하기에 충분하고, single story에 over-index하거나 analysis paralysis에 빠지지 말라고 한다. — [Product Talk](https://www.producttalk.org/opportunity-solution-trees)

### Inferences
- **리뷰 cadence (솔로 기준):**

  | 주기 | 시간 | 하는 일 |
  |---|---|---|
  | Daily | 2분 | capture만. 정리/판단 금지 |
  | Weekly | 20-30분 | inbox clear; 새 아이디어 Kill/Park/Incubate/Promote; active bet의 "what did I learn / next test / kill criteria hit?" 확인 |
  | Monthly | 60분 | stage별 portfolio review; incubating 아이디어의 age 확인; stale/zombie check; someday/maybe 검토; 0-2개 activate, 0-2개 kill |
  | Quarterly | 2시간 | parked ideas의 10-20% cull; backlog cap 초과 시 "idea bankruptcy"; main bet 재평가; 다음 experiment 선택 |
  | Annual | 반나절 | archive cleanup; pattern 추출; kill을 celebrate; skill/asset inventory |
- **모든 아이디어에 상태를 부여한다:** `Inbox → Incubating → Validating → Building → Live → Archived/Killed`. "Someday"는 상태가 아니라 **review date/trigger가 있는 Parked**다. 예: "audience 1k 되면 revisit", "API X 나오면 revisit", "2026-Q3에 재검토". Review date가 없으면 zombie다.
- **Someday/Maybe 운영:** 모든 아이디어를 매주 검토하지 않는다. 주간 review에서는 "due item"만 확인하고, 전체 목록은 월간에 본다. 각 parked item에 trigger를 적어 두면 "black hole"을 피할 수 있다.
- **Idea graveyard/archive:** 삭제하지 말고 "kill, don't delete"로 보관한다. 필드: 한 줄 아이디어, 왜 죽였는지, 어떤 증거가 있었는지, 무엇이 바뀌면 revive할지, 재사용 가능한 asset(code, audience, content, design). 이렇게 하면 loss aversion이 줄고, 나중에 같은 실수를 반복하지 않는다. 분기별로 graveyard를 읽으며 pattern을 추출한다.
- **Kill criteria는 test 전에 정한다.** Specific, time-bound, behavioral. 예:

  | Risk | Cheap test | Kill criterion (예시) |
  |---|---|---|
  | Value | 10 story-based interviews | 10명 중 5명 미만이 문제를 unprompted로 설명 |
  | Reach | landing page + targeted 200 visits | signup < 2% |
  | Willingness to pay | 30명에게 직접 ask / pre-sale | pre-order/LOI 0건 |
  | Feasibility | 1-week prototype / vertical slice | first usable version까지 20시간 초과 |
  | Distribution | 100명 target launch | 4주 내 activated 10명 미만 |
  | Personal fit | 2주 작업 | 2주 연속으로 하기 싫음 → park/kill |
- **Kill vs pivot:** "opportunity는 진짜인데 solution이 틀렸다"면 solution을 pivot한다. "opportunity 자체가 가설이고 증거가 없다"면 idea를 kill한다. Kill criteria는 idea와 solution을 구분해서 설계한다.
- **Zombie check:** next action도 없고 review date도 없는 아이디어는 zombie다. 강제로 activate / park(with date) / archive 중 하나를 고른다. "일단 보류"는 상태가 아니다.
- **Overkill for one person:** 매일 모든 아이디어를 review하는 것, 10단계 pipeline, 복잡한 tag taxonomy, weekly portfolio meeting, 모든 아이디어에 scoring. 솔로에게 필요한 것은 "달력 알림 3개 + 상태 5개 + kill criteria 1장"이다.

### Gaps
- 솔로 크리에이터의 review cadence에 대한 실증 데이터는 없다. GTD, idea debt, practitioner advice를 종합한 추론이다.
- "Idea graveyard"라는 named practice의 canonical source는 찾지 못했다. Jessica Abel의 sunsetting/idea bankruptcy 개념을 운영 방식으로 번역한 것이다.
- Kill criteria의 실제 hit rate나 최적 threshold에 대한 연구는 찾지 못했다. 위 수치는 illustrative example이며, domain별로 조정해야 한다.

## 4. 여러 작은 아이디어를 하나의 일관된 제품으로 어셈블하기: idea portfolio management, adjacent ideas

### Takeaway
솔로에게 맞는 포트폴리오는 "one main bet + 1-2 small bets"이다. 아이디어를 합치는 기준은 기술적 유사성이 아니라 "같은 사용자, 같은 job, 같은 유통 채널, 같은 데이터"다. 합친 제품은 하나의 core promise와 하나의 critical flow로 설명되어야 하며, 그렇지 않으면 합치지 말아야 한다.

### Cited Findings
- One Main Bet Strategy: part-time solo founder는 하나의 significant bet에 집중하는 것이 현실적이고, full-time solo founder는 one main bet + 1-2 much smaller bets까지 가능하다. Small bets는 main bet을 strengthen/validate/fund해야 하며, side bet이 자체 brand, audience, strategy, message, customer research, marketing rhythm, delivery system을 요구하기 시작하면 "side quest"다. — [Before Takeoff, The One Main Bet Strategy (2026)](https://beforetakeoff.substack.com/p/the-one-main-bet-strategy-for-solo-bootstrapped-founders)
- "More than that, you'll risk becoming busy everywhere and impactful nowhere." — [Before Takeoff](https://beforetakeoff.substack.com/p/the-one-main-bet-strategy-for-solo-bootstrapped-founders)
- 아이디어에서 commercially ready product까지는 3-9개월이 걸릴 수 있다: first useful version, private beta/pilot, GTM channel, user testing, offer/pricing/message, launch, proof. "Finished does not mean commercially ready." — [Before Takeoff](https://beforetakeoff.substack.com/p/the-one-main-bet-strategy-for-solo-bootstrapped-founders)
- Smallest coherent product: primary user, core promise, one critical flow를 정하고, 그 flow에 필요 없는 것은 모두 제거한다. Vertical slice로 build하고, "architect only as far as the next safe build requires", "advance from evidence, not excitement." — [Etienne Sean, From Idea to Shippable Product (2026)](https://etienne.saveourstartup.org/guides/idea-to-shippable-product)
- All-in-one product는 실행이 어렵다: "Combining three products into one means understanding three problem areas and designing, developing, and improving three solutions. You spread..." — [Brano Sandala, All-in-One Product Ideas Are Difficult To Execute](https://branosandala.medium.com/all-in-one-product-ideas-are-difficult-to-execute-here-are-reasons-why-5db72ed02577)
- Indie Hackers/Reddit 논의: solo creator가 여러 프로젝트를 동시에 하는 것은 흔한 딜레마다. Indie Hackers 글은 "At some point, a lot of us end up with more than one project. A main product, a small side tool, maybe an idea that started as a weekend experiment and never got shut down."라고 말하고, Reddit r/indiehackers에서는 "If, after a couple iterations, you don't see traction, move on"이라는 조언이 나온다. — [Indie Hackers](https://indiehackers.com/post/running-multiple-projects-at-once-smart-or-a-mistake-YF02i3jtW4Ox0v176Ee2); [Reddit](https://reddit.com/r/indiehackers/comments/1ov1cu7/do_you_focus_on_one_project_or_launch_something)

### Inferences
- **솔로 포트폴리오 구조:**
  - **Main bet:** capacity의 70-80%. 하나의 product/business direction, 3-9개월 horizon. build + distribution + support를 포함한다.
  - **Small bets:** 20-30%, 최대 1-2개. main bet과 같은 audience/distribution/tech를 공유하고, 2-4주 timebox. signal이 없으면 kill.
  - **Exploration:** capture only. build time 0. promote되기 전까지는 inbox/parked에 둔다.
  - **Maintenance:** traction이 있는 shipped product는 support time을 먹는다. "free"가 아니라 main bet의 일부로 계산한다.
- **Adjacent idea clustering:** 아이디어를 technology가 아니라 job-to-be-done/context로 묶는다. 예: "personal knowledge capture", "solo game dev workflow", "small-team async communication". 한 cluster 안에서 하나의 **cluster bet**(product)을 고르고, 나머지는 **satellite**(feature, content, integration, future version)로 둔다. 이렇게 하면 10개의 separate product가 아니라 1개의 product + roadmap이 된다.
- **합쳐도 되는 조건 (AND):**
  1. 같은 primary user/segment.
  2. 같은 core promise(한 문장으로 설명 가능).
  3. shared data/context(예: notes + tasks + calendar가 같은 context를 공유).
  4. 같은 distribution channel(audience, community, marketplace).
  5. 하나의 onboarding path, 하나의 pricing model.
  6. 합쳤을 때 support burden이 줄거나 같다.
  하나라도 크게 어긋나면 separate product로 둔다.
- **어셈블 패턴:**
  1. 한 문장 promise를 쓴다: "For [user] who [job], [product] does [outcome] without [pain]."
  2. 그 promise를 end-to-end로 전달하는 **one critical flow**를 정의한다.
  3. Adjacent ideas를 v1 feature / v2 roadmap / satellite content / separate product로 분류한다.
  4. Critical flow에 필요 없는 것은 v1에서 자른다. Vertical slice로 ship한다.
  5. Traction 이후에 adjacency map을 따라 확장한다. 처음부터 all-in-one을 만들지 않는다.
- **Wedge vs platform vs bundle:** Wedge는 특정 audience가 실제로 쓰거나 살 좁은 use case다. "Wedge then expand"가 솔로에게 안전하다. Platform/bundle은 shared data/network effect가 defensibility를 만들 때만 정당화된다. 그렇지 않으면 bundle은 scope creep이다. 게임의 경우 "one core loop + one strong hook"이 wedge이고, 추가 mechanic은 expansion이다.
- **Portfolio health metrics:** stage distribution, incubating ideas의 age, conversion rate(captured→tested→built→traction), kill rate(실제로 kill하고 있는가), time concentration(한 bet에 충분한 시간을 주고 있는가). 분기별로 한 페이지로 확인한다. 점수 dashboard는 필요 없다.
- **Overkill for one person:** 10개 이상의 portfolio를 동시에 관리하는 것, enterprise portfolio management(three horizons, 70/20/10, strategic buckets)를 그대로 도입하는 것, 모든 아이디어를 하나의 거대한 platform으로 통합하려는 것, portfolio optimization software. 솔로에게는 "1 main + 1-2 small + stage view"면 충분하다.

### Gaps
- 솔로 크리에이터를 위한 canonical "idea portfolio management" framework는 찾지 못했다. 기업 portfolio literature와 practitioner essay를 솔로 규모로 번역한 추론이다.
- 아이디어를 합치는 것이 언제 성과를 내는지에 대한 비교 연구는 찾지 못했다. "smallest coherent product"와 "all-in-one difficulty"는 practitioner guidance이지 empirical evidence가 아니다.
- 게임 아이디어의 "combination" (mechanic + theme + audience)에 특화된 framework는 별도 조사가 필요하다.

## 5. 흔한 실패 모드: idea hoarding, never reviewing, over-organizing, premature commitment, analysis paralysis

### Takeaway
대부분의 실패는 "아이디어가 부족해서"가 아니라 "결정을 미루고, 수집/정리에 에너지를 쓰며, 검증 없이 만들거나, 죽여야 할 것을 못 죽여서" 발생한다. 시스템은 이 다섯 가지 실패 모드를 직접 겨냥해야 하며, 특히 "no limbo" 규칙과 "kill criteria"가 핵심이다.

### Cited Findings
- Idea debt: "too much time picturing what a project is going to be like... and way too little time actually making the thing." backlog를 유지하는 것 자체가 capacity를 훔친다. — [Jessica Abel](https://jessicaabel.com/idea-debt)
- Type P(perfectionism/procrastination): 프로젝트를 과대평가하고, 현재 능력이 부족하다고 느껴 시작하지 못하거나 90%에서 멈춘다. Type N(nostalgia): 이미 투자한 시간 때문에 sunset하지 못하고, 과거의 나에게 빚을 진 것처럼 느낀다. — [Jessica Abel](https://jessicaabel.com/idea-debt)
- Collect phase는 무한히 지속될 수 있다. "The longer projects sit in the Collect phase, the harder it will be to get them moving." Decide phase로의 의도적 전환이 필요하다. — [Jessica Abel](https://jessicaabel.com/idea-debt)
- Lean Startup: 많은 startup이 고객에게 보여주지도 않고 몇 달/몇 년을 제품을 완성하는 데 쓴다. 고객의 무관심이 확인될 때 실패한다. — [The Lean Startup](https://www.theleanstartup.com/principles)
- Cagan: value와 viability risk를 early에 다뤄야 한다. 고객이 사랑해도 비즈니스에 맞지 않으면 안 된다. — [SVPG](https://www.svpg.com/four-big-risks/)
- Torres: opportunity를 머릿속에서 만들어내지 말고 real customer story에서 시작해야 한다. 3-4개 interview면 충분하고, single story에 over-index하거나 analysis paralysis에 빠지지 말아야 한다. — [Product Talk](https://www.producttalk.org/opportunity-solution-trees)
- Zombie project는 sunk cost fallacy 때문에 kill되지 않는다. "The inability to kill a Zombie Project is rarely a failure of logic; it is a failure of biology." — [Unbounded Thinking](https://unboundedthinking.com/foundations/innovation-portfolio-management/); [IdeaToValue](https://ideatovalue.com/inno/nickskillicorn/2022/01/zombie-ideas-and-vampire-ideas)
- 여러 개의 unrelated bet을 juggling하면 learning이 fragmented되고 "busy everywhere and impactful nowhere"가 된다. — [Before Takeoff](https://beforetakeoff.substack.com/p/the-one-main-bet-strategy-for-solo-bootstrapped-founders)

### Inferences
- **실패 모드 → 설계 fix:**

  | Failure mode | 증상 | Fix |
  |---|---|---|
  | Idea hoarding | inbox/parked list가 계속 커지고, "언젠가" 아이디어가 수백 개 | inbox/parked cap; monthly cull; one-in-one-out; idea bankruptcy |
  | Never reviewing | inbox를 2주 이상 안 열어봄; someday/maybe가 black hole | 고정 calendar cadence; 모든 parked item에 review date/trigger |
  | Over-organizing | Notion/Obsidian taxonomy, tag, dashboard를 계속 만짐; test는 안 함 | 상태 5개, tool 1개, setup 30분 timebox; "조직화 > test"면 stop |
  | Premature commitment | solution에 먼저 빠지고 opportunity 검증을 건너뜀; 몇 달 build 후 launch | build 전 validation artifact 요구; kill criteria; sell/pre-sale/LOI |
  | Analysis paralysis | interview/competitor scan을 끝없이 함; 결정을 못 함 | research timebox(5 interviews/2 weeks); target opportunity 선택; "what would have to be true" |
  | Zombie idea | kill도 activate도 못 하고 계속 신경 쓰임 | no limbo; kill criteria; quarterly graveyard review |
  | Context switching | active build 2개 이상; 둘 다 진도 없음 | WIP limit: 1 build + 1-2 tests |
  | Builder's bias | build는 즐겁고 distribution/sales는 미룸 | launch/distribution을 build 전에 schedule; weekly user contact |
  | Perfectionism | ship을 미루고 polish만 함 | crummy first draft; hard ship date; one critical flow |
  | Nostalgia | 과거의 나의 아이디어를 계속 붙듦 | "would I start this today?"; sunset; idea bankruptcy |
- **Warning signs checklist (practical):**
  - Inbox > 50개이고 2주 넘게 triage 안 함.
  - Incubating 아이디어 > 3개인데 next action이 없음.
  - Active build > 1개.
  - 최근 분기에 kill한 아이디어가 0개.
  - Notion/Obsidian 구조를 바꾼 횟수 > user interview 횟수.
  - 아이디어를 test하지 않고 scoring만 하고 있음.
  - 하기 싫은 프로젝트를 "열어 둔 채" 몇 달째 방치.
- **Overkill for one person:** formal risk register, RACI, stage-gate governance, portfolio dashboard, OKR cascade, "innovation accounting"을 full로 도입하는 것. 솔로에게는 one-page dashboard + calendar reminder + kill criteria 1장이면 충분하다.
- **핵심 원칙:** "Decide를 미루는 것"이 가장 큰 비용이다. 완벽한 분류 체계보다 "이번 주에 무엇을 kill했는가"가 시스템의 건강을 보여준다.

### Gaps
- 솔로 크리에이터의 failure mode에 대한 empirical study는 찾지 못했다. 위 목록은 practitioner literature와 추론을 종합한 것이다.
- 아이디어 → shipped product의 base rate, 또는 "kill rate"의 benchmark는 이 population에서 찾지 못했다.
- 게임 개발 특유의 failure mode(scope creep, engine/tool rabbit hole, art pipeline)는 별도 조사가 필요하다.

## 6. AI를 triage/review에 활용하되 판단을 대체하지 않기

### Takeaway
AI는 "서기(clerk)"와 "레드팀(red team)"으로 쓰고, "심판(judge)"으로 쓰지 않는다. 아이디어 정리, 인터뷰 합성, 반대 논리 생성, 사전 부검(pre-mortem)에 강하지만, 최종 go/kill은 근거와 맥락을 가진 사람이 한다. AI의 가장 좋은 역할은 "판단을 더 빠르게 만들기"가 아니라 "판단할 거리를 더 선명하게 만들기"다.

### Cited Findings
- Torres(2026): AI가 각 interview에서 key moments/opportunities를 따로 추출한 뒤, 같은 outcome에 대한 3개 interview를 cross-interview로 합성해 draft OST를 만든다. 사람은 그 draft를 review/refine/reorganize한다. — [Product Talk, From Customer Interviews to an OST—In Minutes (2026)](https://www.producttalk.org/ai-opportunity-solution-trees/)
- 대부분의 AI 도구는 첫 단계(per-interview synthesis)를 건너뛰고 바로 cross-interview analysis로 가서 nuance/context를 잃는다. Torres는 두 단계 synthesis를 강조한다. — [Product Talk](https://www.producttalk.org/ai-opportunity-solution-trees/)
- "One-click opportunity solution trees"는 made-up data로 만들어지면 쓸모없다. OST의 목적은 real customer learning을 합성하는 것이지, tree 자체를 갖는 것이 아니다. — [Product Talk](https://www.producttalk.org/ai-opportunity-solution-trees/)
- Torres의 Claude 실험: AI가 그녀가 놓친 opportunity를 잡았지만, 그녀는 AI가 놓친 것을 잡았다. "The highest-quality synthesis came from combining both perspectives." — [Product Talk](https://www.producttalk.org/ai-opportunity-solution-trees/)
- Torres가 인용한 연구: "Experts working with AI outperform both experts working alone and AI working alone." — [Product Talk](https://www.producttalk.org/ai-opportunity-solution-trees/) (원문은 OpenAI GDPval PDF와 OSF preprint를 링크)
- "A draft OST you actually refine is better than a perfect process you never get to." — [Product Talk](https://www.producttalk.org/ai-opportunity-solution-trees/)
- Torres는 AI가 discovery를 대신하는 것에 mixed feelings을 가지고 있으며, synthesis를 직접 하는 것의 가치를 여전히 믿는다. — [Product Talk](https://www.producttalk.org/ai-opportunity-solution-trees/)
- Cooper(2026): AI가 development cycle을 압축하고 customer feedback이 즉각적이면서, innovation governance는 "more bureaucracy or better prediction"이 아니라 learning velocity를 최대화해야 한다. — [Cooper](http://bobcooper.ca/articles/next-generation-stage-gate-and-whats-next-after-stage-gate)

### Inferences
- **AI workflow for solo triage/review:**

  | Step | AI does | You decide | Guardrail |
  |---|---|---|---|
  | Capture | inbox 아이디어를 job/theme로 cluster·dedupe; one-line promise 추출; duplicate flag | keep/park/kill | AI가 새 아이디어를 "발명"하지 않게, 내 원문만 입력 |
  | Triage | "what would have to be true" 질문 생성; cheapest falsification test 제안; rough effort 추정 | promote/park | effort는 내 calendar 기준으로 수정; AI 숫자를 그대로 쓰지 않음 |
  | Review | 주간 capture digest; stale/zombie list; review agenda 초안 | activate/kill | decision log에 내 판단을 기록 |
  | Validate | interview guide 초안; per-interview synthesis → cross-interview synthesis; draft OST | refine/decide | 두 단계 synthesis; quote/evidence link 요구 |
  | Pre-mortem | "왜 실패할까" 반대 논리; disconfirming evidence; skeptical customer/investor simulation | weigh | AI에게 opposite를 steelman하게 시킴 |
- **AI를 쓰면 안 되는 곳:** AI가 invented data로 RICE/ICE score를 매기는 것, AI에게 "이 아이디어를 build해야 하나?"라고 묻는 것, AI의 generic SaaS 아이디어를 내 portfolio로 삼키는 것, AI가 customer interview를 "요약"만 하고 원문 맥락을 버리는 것.
- **Sycophancy/homogenization 방지:** prompt에 내 결론을 넣지 말고 neutral brief를 준다. "이 아이디어를 지지하는 이유 3개"보다 "이 아이디어가 틀렸다는 증거 5개"를 먼저 묻는다. AI가 만든 아이디어는 내 원문 아이디어와 섞지 않고 별도 "AI suggestions"로 둔다.
- **Decision log:** date, decision(go/kill/park), evidence, kill criteria, "what would change my mind"를 남긴다. AI가 초안을 쓰되, 내가 sign-off한다. 이 log가 나중에 pattern을 찾는 asset이 된다.
- **2026 context:** AI가 prototyping/synthesis 비용을 낮추면서 bottleneck은 distribution, trust, willingness to pay로 이동한다. AI로 test throughput을 높이되, idea inventory를 더 불리는 데 쓰지 않는다. "attention is the scarce resource, not code."
- **Overkill for one person:** custom AI agent/pipeline, fine-tuning, automated scoring dashboard, multi-agent discovery system. prompt 3-5개 + spreadsheet/Notion database + decision log면 충분하다.

### Gaps
- 솔로 크리에이터의 AI triage/review에 대한 independent peer-reviewed study는 찾지 못했다. Torres의 practitioner experiment와 Torres가 인용한 expert+AI 연구가 주요 근거다.
- AI synthesis가 장기적으로 사람의 judgment/learning에 미치는 영향은 unknown이다. Torres herself가 mixed feelings을 표시한다.
- AI scoring의 bias/calibration에 대한 solo-specific data는 없다. 따라서 이 노트는 "AI에게 score를 맡기지 말라"는 보수적 권고를 취한다.
