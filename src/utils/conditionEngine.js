// ─────────────────────────────────────────────────────────────
// Condition Engine — 재사용 가능한 조건 평가 엔진
// 새 필드 추가 → FIELDS에 항목 추가 → ConditionBuilder UI 자동 반영
// ─────────────────────────────────────────────────────────────

/** 지원 프로필 필드 정의 */
export const FIELDS = {
  age: { label: '나이', type: 'number' },
  gender: {
    label: '성별',
    type: 'select',
    options: [
      { value: 'male', label: '남성' },
      { value: 'female', label: '여성' },
    ],
  },
  membership: { label: '멤버십', type: 'boolean' },
  reservationCount: { label: '예약 횟수', type: 'number' },
}

/** 타입별 지원 연산자 */
export const OPERATORS = {
  number: [
    { value: 'lt', label: '미만 (<)' },
    { value: 'lte', label: '이하 (≤)' },
    { value: 'gt', label: '초과 (>)' },
    { value: 'gte', label: '이상 (≥)' },
    { value: 'eq', label: '같음 (=)' },
  ],
  select: [{ value: 'eq', label: '같음 (=)' }],
  boolean: [{ value: 'eq', label: '같음 (=)' }],
}

function evalRule(rule, profile) {
  const userVal = profile[rule.field]
  const ruleVal = rule.value
  switch (rule.operator) {
    case 'lt':  return userVal < ruleVal
    case 'lte': return userVal <= ruleVal
    case 'gt':  return userVal > ruleVal
    case 'gte': return userVal >= ruleVal
    case 'eq':  return userVal === ruleVal
    default:    return false
  }
}

/**
 * 단일 조건을 프로필에 대해 평가
 * @param {Object} condition - { logic: 'AND'|'OR', rules: Rule[] }
 * @param {Object} profile   - 사용자 프로필
 * @returns {boolean}
 */
export function evaluateCondition(condition, profile) {
  if (!condition.rules?.length) return true
  return condition.logic === 'OR'
    ? condition.rules.some(r => evalRule(r, profile))
    : condition.rules.every(r => evalRule(r, profile))
}

/**
 * 슬롯에 지정된 모든 조건을 사용자 프로필에 대해 평가
 * @param {string[]}  conditionIds   - 슬롯에 걸린 조건 ID 배열
 * @param {Object[]}  allConditions  - 전체 조건 목록
 * @param {Object}    profile        - 사용자 프로필
 * @returns {{ passed: boolean, failed: Object[] }}
 */
export function checkSlotConditions(conditionIds, allConditions, profile) {
  if (!conditionIds?.length) return { passed: true, failed: [] }
  const failed = conditionIds
    .map(id => allConditions.find(c => c.id === id))
    .filter(Boolean)
    .filter(cond => !evaluateCondition(cond, profile))
  return { passed: failed.length === 0, failed }
}

/** 규칙을 자연스러운 한국어로 변환 */
export function ruleToText(rule) {
  const field = FIELDS[rule.field]
  const fieldLabel = field?.label ?? rule.field

  // boolean: "멤버십 보유" / "멤버십 미보유"
  if (field?.type === 'boolean' && rule.operator === 'eq') {
    return rule.value ? `${fieldLabel} 보유` : `${fieldLabel} 없음`
  }

  // select: "성별이 여성"
  if (field?.type === 'select') {
    const valLabel = field.options?.find(o => o.value === rule.value)?.label ?? rule.value
    return `${fieldLabel}이 ${valLabel}`
  }

  // number: 단위 붙여서 자연어로
  const unitMap = { age: '세', reservationCount: '회' }
  const unit = unitMap[rule.field] ?? ''
  const opText = {
    lt:  `${rule.value}${unit} 미만`,
    lte: `${rule.value}${unit} 이하`,
    gt:  `${rule.value}${unit} 초과`,
    gte: `${rule.value}${unit} 이상`,
    eq:  `${rule.value}${unit}`,
  }[rule.operator] ?? String(rule.value)

  return `${fieldLabel} ${opText}`
}
