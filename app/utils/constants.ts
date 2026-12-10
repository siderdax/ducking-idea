import type { AssemblyStatus, NoteStatus, NoteType } from '~~/shared/types'

export const TYPE_LABELS: Record<NoteType, string> = {
  idea: '아이디어',
  app: '앱',
  game: '게임',
  mechanic: '메커닉',
  content: '콘텐츠',
  link: '링크',
  other: '기타'
}

export const TYPE_COLORS: Record<NoteType, string> = {
  idea: 'amber',
  app: 'sky',
  game: 'violet',
  mechanic: 'orange',
  content: 'rose',
  link: 'emerald',
  other: 'neutral'
}

export const TYPE_OPTIONS = Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label }))

export const STATUS_LABELS: Record<NoteStatus, string> = {
  seed: '씨앗',
  incubating: '숙성 중',
  validating: '검증 중',
  building: '제작 중',
  archived: '보관'
}

export const STATUS_COLORS: Record<NoteStatus, string> = {
  seed: 'neutral',
  incubating: 'amber',
  validating: 'sky',
  building: 'emerald',
  archived: 'neutral'
}

export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))

export const ASSEMBLY_STATUS_LABELS: Record<AssemblyStatus, string> = {
  draft: '초안',
  active: '진행 중',
  archived: '보관'
}

export const ASSEMBLY_STATUS_COLORS: Record<AssemblyStatus, string> = {
  draft: 'neutral',
  active: 'emerald',
  archived: 'neutral'
}

export const ASSEMBLY_STATUS_OPTIONS = Object.entries(ASSEMBLY_STATUS_LABELS).map(([value, label]) => ({ value, label }))

export const SORT_OPTIONS = [
  { value: 'updated_desc', label: '최근 수정순' },
  { value: 'created_desc', label: '최근 생성순' },
  { value: 'title_asc', label: '제목순' }
]

export const BRIEF_TEMPLATE = `## 문제
어떤 불편이나 욕구를 해결하는가?

## 대상 사용자
누가 이 제품을 쓸 것인가?

## 핵심 루프
사용자가 반복해서 경험하는 핵심 흐름은?

## 차별점
기존 대안과 무엇이 다른가?

## 리스크
가장 먼저 검증해야 할 가정과 위험은?

## 다음 단계
이번 주에 할 수 있는 가장 작은 실험은?
`
