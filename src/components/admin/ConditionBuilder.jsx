import { useState } from 'react'
import { FIELDS, OPERATORS } from '../../utils/conditionEngine'

const DEFAULT_RULE = { field: 'age', operator: 'lte', value: 30 }

function makeDefaultRule(field = 'age') {
  const fieldDef = FIELDS[field]
  const ops      = OPERATORS[fieldDef?.type ?? 'number']
  let value
  if (fieldDef?.type === 'boolean') value = false
  else if (fieldDef?.type === 'select') value = fieldDef.options[0]?.value ?? ''
  else value = 0
  return { field, operator: ops[0]?.value ?? 'eq', value }
}

export default function ConditionBuilder({ initialCondition, onSave, onCancel }) {
  const [name,        setName]        = useState(initialCondition?.name        ?? '')
  const [description, setDescription] = useState(initialCondition?.description ?? '')
  const [logic,       setLogic]       = useState(initialCondition?.logic       ?? 'AND')
  const [rules,       setRules]       = useState(initialCondition?.rules       ?? [{ ...DEFAULT_RULE }])
  const [error,       setError]       = useState('')

  const fieldOptions = Object.entries(FIELDS).map(([k, v]) => ({ value: k, label: v.label }))

  const getOps = (field) => OPERATORS[FIELDS[field]?.type ?? 'number'] ?? []

  const addRule    = () => setRules(prev => [...prev, makeDefaultRule()])
  const removeRule = (i) => setRules(prev => prev.filter((_, idx) => idx !== i))

  const updateRule = (i, key, rawVal) => {
    setRules(prev => prev.map((r, idx) => {
      if (idx !== i) return r
      if (key === 'field') return makeDefaultRule(rawVal)
      if (key === 'value') {
        const fieldDef = FIELDS[r.field]
        let value = rawVal
        if (fieldDef?.type === 'number')  value = Number(rawVal)
        if (fieldDef?.type === 'boolean') value = rawVal === 'true'
        return { ...r, value }
      }
      return { ...r, [key]: rawVal }
    }))
  }

  const handleSave = () => {
    if (!name.trim())    { setError('조건 이름을 입력하세요.'); return }
    if (!rules.length)   { setError('규칙을 하나 이상 추가하세요.'); return }
    setError('')
    onSave({ name: name.trim(), description: description.trim(), logic, rules })
  }

  const ValueInput = ({ rule, i }) => {
    const fieldDef = FIELDS[rule.field]
    const cls = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none'
    if (fieldDef?.type === 'boolean') {
      return (
        <select value={String(rule.value)} onChange={e => updateRule(i, 'value', e.target.value)} className={cls}>
          <option value="true">예</option>
          <option value="false">아니오</option>
        </select>
      )
    }
    if (fieldDef?.type === 'select') {
      return (
        <select value={rule.value} onChange={e => updateRule(i, 'value', e.target.value)} className={cls}>
          {fieldDef.options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      )
    }
    return (
      <input
        type="number"
        value={rule.value}
        onChange={e => updateRule(i, 'value', e.target.value)}
        className={`w-24 ${cls}`}
      />
    )
  }

  return (
    <div className="space-y-5">
      {/* 이름 / 설명 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">조건 이름 *</label>
          <input
            type="text" value={name} onChange={e => setName(e.target.value)}
            placeholder="예: 30세 이하 회원"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">설명</label>
          <input
            type="text" value={description} onChange={e => setDescription(e.target.value)}
            placeholder="조건 설명 (선택)"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
        </div>
      </div>

      {/* AND / OR */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">규칙 결합 방식</label>
        <div className="flex gap-4">
          {[['AND', 'AND — 모든 규칙 충족'], ['OR', 'OR — 하나라도 충족']].map(([val, label]) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio" name="logic" value={val}
                checked={logic === val} onChange={() => setLogic(val)}
                className="accent-indigo-600"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 규칙 목록 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">규칙 목록</label>
          <button type="button" onClick={addRule} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
            + 규칙 추가
          </button>
        </div>
        <div className="space-y-2">
          {rules.map((rule, i) => (
            <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-xl p-3">
              <span className="text-xs font-bold text-gray-400 w-8 text-center">
                {i === 0 ? 'IF' : logic}
              </span>

              {/* 필드 */}
              <select
                value={rule.field}
                onChange={e => updateRule(i, 'field', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              >
                {fieldOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>

              {/* 연산자 */}
              <select
                value={rule.operator}
                onChange={e => updateRule(i, 'operator', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              >
                {getOps(rule.field).map(op => <option key={op.value} value={op.value}>{op.label}</option>)}
              </select>

              {/* 값 */}
              <ValueInput rule={rule} i={i} />

              {rules.length > 1 && (
                <button
                  type="button" onClick={() => removeRule(i)}
                  className="ml-auto text-gray-300 hover:text-red-400 transition-colors text-lg leading-none"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button" onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          취소
        </button>
        <button
          type="button" onClick={handleSave}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          저장
        </button>
      </div>
    </div>
  )
}
