import { useState, useMemo } from 'react'
import { useApp } from '../contexts/AppContext'
import { useAuth } from '../contexts/AuthContext'
import Calendar from '../components/reservation/Calendar'
import TimeSlotGrid from '../components/reservation/TimeSlotGrid'
import ConditionChecker from '../components/reservation/ConditionChecker'
import { checkSlotConditions } from '../utils/conditionEngine'
import { formatKorDate } from '../utils/dateUtils'

export default function ReservationPage() {
  const { slots, conditions, createReservation } = useApp()
  const { currentUser } = useAuth()

  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [notes,        setNotes]        = useState('')
  const [message,      setMessage]      = useState(null) // { type, text }

  const availableDates = useMemo(
    () => [...new Set(slots.filter(s => s.reserved < s.capacity).map(s => s.date))],
    [slots],
  )

  const conditionResult = useMemo(() => {
    if (!selectedSlot) return { passed: true, failed: [] }
    return checkSlotConditions(selectedSlot.conditionIds, conditions, currentUser?.profile ?? {})
  }, [selectedSlot, conditions, currentUser])

  const handleDateSelect = (date) => {
    setSelectedDate(date)
    setSelectedSlot(null)
    setMessage(null)
  }

  const handleReserve = () => {
    if (!selectedSlot || !currentUser) return
    const result = createReservation(currentUser.id, selectedSlot.id, notes)
    if (result.success) {
      setMessage({ type: 'success', text: '예약이 완료되었습니다! 관리자 확인 후 확정됩니다.' })
      setSelectedSlot(null)
      setNotes('')
    } else {
      setMessage({ type: 'error', text: result.error })
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">예약하기</h1>
        <p className="text-sm text-gray-500 mt-1">날짜를 선택한 후 시간대를 고르세요.</p>
      </div>

      {/* 알림 메시지 */}
      {message && (
        <div className={`mb-5 rounded-xl px-4 py-3 text-sm font-medium border ${
          message.type === 'success'
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-red-50 text-red-600 border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 달력 */}
        <Calendar
          selectedDate={selectedDate}
          onDateSelect={handleDateSelect}
          availableDates={availableDates}
        />

        {/* 오른쪽 패널 */}
        <div className="space-y-4">
          {selectedDate ? (
            <>
              <TimeSlotGrid
                date={selectedDate}
                selectedSlot={selectedSlot}
                onSlotSelect={(slot) => { setSelectedSlot(slot); setMessage(null) }}
              />

              {selectedSlot && (
                <>
                  <ConditionChecker
                    slot={selectedSlot}
                    userProfile={currentUser?.profile ?? {}}
                  />

                  {/* 예약 확인 폼 */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
                    <h3 className="font-bold text-gray-900 text-sm">예약 확인</h3>
                    <div className="bg-gray-50 rounded-xl p-3 text-sm space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-gray-500">날짜</span>
                        <span className="font-semibold text-gray-900">{formatKorDate(selectedDate)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">시간</span>
                        <span className="font-semibold text-gray-900">
                          {selectedSlot.startTime} – {selectedSlot.endTime}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">잔여</span>
                        <span className="font-semibold text-green-600">
                          {selectedSlot.capacity - selectedSlot.reserved}자리
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">메모 (선택)</label>
                      <textarea
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        rows={2}
                        placeholder="특별 요청이 있으시면 입력하세요"
                        className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                      />
                    </div>

                    <button
                      onClick={handleReserve}
                      disabled={!conditionResult.passed}
                      className="w-full bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {conditionResult.passed ? '예약하기' : '조건 미충족 — 예약 불가'}
                    </button>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400 shadow-sm">
              <div className="text-5xl mb-3">📅</div>
              <p className="text-sm">왼쪽에서 날짜를 선택해주세요</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
