import { useApp } from '../../contexts/AppContext'
import { useAuth } from '../../contexts/AuthContext'
import { checkSlotConditions } from '../../utils/conditionEngine'

const TIME_GROUPS = [
  { label: '오전', times: ['09:00', '10:00', '11:00'] },
  { label: '오후', times: ['14:00', '15:00', '16:00'] },
  { label: '저녁', times: ['18:00', '19:00'] },
]

export default function TimeSlotGrid({ date, selectedSlot, onSlotSelect }) {
  const { slots, conditions } = useApp()
  const { currentUser }       = useAuth()
  const profile = currentUser?.profile ?? {}

  const dateSlots = slots.filter(s => s.date === date)

  if (dateSlots.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-400 text-sm shadow-sm">
        이 날짜에 예약 가능한 슬롯이 없습니다.
      </div>
    )
  }

  const getStatus = (slot) => {
    if (slot.reserved >= slot.capacity) return { type: 'full', label: '마감' }
    const { passed, failed } = checkSlotConditions(slot.conditionIds, conditions, profile)
    if (!passed) return { type: 'cond', label: '조건 불충족', failed }
    return { type: 'ok', label: `${slot.capacity - slot.reserved}자리 남음` }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-5">
      <h3 className="font-bold text-gray-900 text-sm">{date} — 시간대 선택</h3>

      {TIME_GROUPS.map(group => {
        const groupSlots = dateSlots.filter(s => group.times.includes(s.startTime))
        if (!groupSlots.length) return null
        return (
          <div key={group.label}>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              {group.label}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {groupSlots.map(slot => {
                const status     = getStatus(slot)
                const isSelected = selectedSlot?.id === slot.id
                const disabled   = status.type !== 'ok'

                return (
                  <button
                    key={slot.id}
                    disabled={disabled}
                    onClick={() => onSlotSelect(slot)}
                    className={[
                      'p-3 rounded-xl border text-left transition-all',
                      isSelected  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200 shadow-sm' : '',
                      !isSelected && !disabled ? 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50 cursor-pointer' : '',
                      disabled    ? 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-50' : '',
                    ].filter(Boolean).join(' ')}
                  >
                    <p className="font-semibold text-sm text-gray-900">
                      {slot.startTime} – {slot.endTime}
                    </p>
                    <p className={`text-xs mt-0.5 ${
                      status.type === 'ok'   ? 'text-green-600' :
                      status.type === 'full' ? 'text-red-500'   : 'text-amber-600'
                    }`}>
                      {status.label}
                    </p>
                    {slot.conditionIds?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {slot.conditionIds.map(id => {
                          const cond = conditions.find(c => c.id === id)
                          return cond ? (
                            <span key={id} className="text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded font-medium">
                              {cond.name}
                            </span>
                          ) : null
                        })}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
