import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'

const TIME_OPTIONS = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00']

const DEFAULT_FORM = { date: '', startTime: '09:00', endTime: '10:00', capacity: 5, conditionIds: [] }

function CapacityBar({ reserved, capacity }) {
  const pct = capacity === 0 ? 100 : Math.round((reserved / capacity) * 100)
  const color = pct >= 100 ? 'bg-red-400' : pct >= 70 ? 'bg-amber-400' : 'bg-green-400'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className={`text-xs font-semibold tabular-nums ${pct >= 100 ? 'text-red-500' : 'text-gray-700'}`}>
        {capacity - reserved}명 남음
      </span>
    </div>
  )
}

export default function AdminSlotsPage() {
  const { slots, conditions, addSlot, deleteSlot } = useApp()

  const [showModal,  setShowModal]  = useState(false)
  const [form,       setForm]       = useState(DEFAULT_FORM)
  const [error,      setError]      = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const toggleCondition = (id) =>
    setForm(prev => ({
      ...prev,
      conditionIds: prev.conditionIds.includes(id)
        ? prev.conditionIds.filter(c => c !== id)
        : [...prev.conditionIds, id],
    }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!form.date)                     { setError('날짜를 선택해주세요.'); return }
    if (form.startTime >= form.endTime) { setError('시작 시간이 종료 시간보다 앞서야 합니다.'); return }
    if (form.capacity < 1)              { setError('최대 인원은 1명 이상이어야 합니다.'); return }
    addSlot(form)
    setForm(DEFAULT_FORM)
    setShowModal(false)
  }

  const displayed = [...(dateFilter ? slots.filter(s => s.date === dateFilter) : slots)]
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">예약 가능 시간 관리</h1>
          <p className="text-sm text-gray-400 mt-0.5">예약을 받을 날짜·시간·인원을 등록하고 관리합니다.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
        >
          + 예약 시간 추가
        </button>
      </div>

      {/* 날짜 필터 */}
      <div className="my-5 flex items-center gap-3">
        <label className="text-sm text-gray-500 shrink-0">날짜 필터</label>
        <input
          type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        />
        {dateFilter && (
          <button onClick={() => setDateFilter('')} className="text-sm text-indigo-500 hover:text-indigo-700 font-medium">
            전체 보기
          </button>
        )}
        <span className="text-xs text-gray-400 ml-auto">총 {displayed.length}개 항목</span>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['날짜', '운영 시간', '예약 현황', '참가 조건', '관리'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayed.map((slot, idx) => {
              const conds         = (slot.conditionIds ?? []).map(id => conditions.find(c => c.id === id)).filter(Boolean)
              const isFirstOfDate = idx === 0 || displayed[idx - 1].date !== slot.date
              const dateCount     = displayed.filter(s => s.date === slot.date).length

              return (
                <tr
                  key={slot.id}
                  className={`hover:bg-indigo-50/30 transition-colors ${isFirstOfDate ? 'border-t-2 border-gray-200' : 'border-t border-gray-50'}`}
                >
                  {/* 날짜 셀 — 같은 날짜의 첫 행에만 렌더링하고 rowSpan으로 병합 */}
                  {isFirstOfDate && (
                    <td
                      rowSpan={dateCount}
                      className="px-4 py-3 align-top bg-indigo-50/60 border-r border-indigo-100 w-32"
                    >
                      <p className="font-bold text-indigo-700 text-sm leading-tight">
                        {slot.date.slice(5).replace('-', '/')}
                      </p>
                      <p className="text-xs text-indigo-400 font-medium mt-0.5">
                        {slot.date.slice(0, 4)}년
                      </p>
                      <p className="text-xs text-indigo-400 mt-1.5 bg-indigo-100 rounded-lg px-2 py-0.5 inline-block">
                        {dateCount}개 시간
                      </p>
                    </td>
                  )}

                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap font-medium">
                    {slot.startTime} – {slot.endTime}
                  </td>
                  <td className="px-4 py-3 w-44">
                    <CapacityBar reserved={slot.reserved} capacity={slot.capacity} />
                    <p className="text-xs text-gray-400 mt-1">
                      전체 {slot.capacity}명 중 {slot.reserved}명 예약
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {conds.length > 0
                      ? (
                        <div className="flex flex-wrap gap-1">
                          {conds.map(c => (
                            <span key={c.id} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                              {c.name}
                            </span>
                          ))}
                        </div>
                      )
                      : <span className="text-xs text-gray-400">제한 없음</span>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        if (window.confirm(`${slot.date} ${slot.startTime}~${slot.endTime} 예약 시간을 삭제하시겠습니까?\n이미 접수된 예약은 별도로 취소 처리해주세요.`))
                          deleteSlot(slot.id)
                      }}
                      className="text-xs text-red-400 hover:text-red-600 transition-colors font-medium"
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              )
            })}
            {displayed.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-14 text-center text-gray-400">
                  <p className="text-3xl mb-2">🕐</p>
                  <p className="text-sm">등록된 예약 시간이 없습니다.</p>
                  <p className="text-xs text-gray-300 mt-1">오른쪽 위 버튼으로 추가해보세요.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 예약 시간 추가 모달 */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-900">새 예약 시간 추가</h2>
              <p className="text-xs text-gray-400 mt-0.5">날짜, 시간, 최대 인원을 설정하세요.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">날짜 *</label>
                <input
                  type="date" value={form.date} onChange={e => update('date', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[['startTime', '시작 시간', TIME_OPTIONS.slice(0, -1)], ['endTime', '종료 시간', TIME_OPTIONS.slice(1)]].map(([key, label, opts]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    <select
                      value={form[key]} onChange={e => update(key, e.target.value)}
                      className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    >
                      {opts.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  최대 예약 인원 *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number" min={1} value={form.capacity}
                    onChange={e => update('capacity', Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                  <span className="text-sm text-gray-500 shrink-0">명</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  참가 자격 조건
                  <span className="text-gray-400 font-normal ml-1">(선택 — 없으면 누구나 예약 가능)</span>
                </label>
                <div className="space-y-2 max-h-36 overflow-y-auto border border-gray-200 rounded-xl p-3 bg-gray-50">
                  {conditions.length === 0
                    ? <p className="text-xs text-gray-400 py-1">등록된 조건이 없습니다. 먼저 조건 관리에서 추가하세요.</p>
                    : conditions.map(cond => (
                        <label key={cond.id} className="flex items-start gap-2.5 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={form.conditionIds.includes(cond.id)}
                            onChange={() => toggleCondition(cond.id)}
                            className="accent-indigo-600 w-4 h-4 mt-0.5 shrink-0"
                          />
                          <div>
                            <span className="text-sm font-medium text-gray-800 group-hover:text-indigo-700">{cond.name}</span>
                            {cond.description && (
                              <p className="text-xs text-gray-400">{cond.description}</p>
                            )}
                          </div>
                        </label>
                      ))
                  }
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setError(''); setForm(DEFAULT_FORM) }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  추가하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
