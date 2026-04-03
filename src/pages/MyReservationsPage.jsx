import { useMemo } from 'react'
import { useApp } from '../contexts/AppContext'
import { useAuth } from '../contexts/AuthContext'
import { formatKorDate } from '../utils/dateUtils'

const STATUS = {
  confirmed: { label: '확정',  cls: 'bg-green-100 text-green-700' },
  pending:   { label: '대기중', cls: 'bg-amber-100 text-amber-700' },
  cancelled: { label: '취소됨', cls: 'bg-gray-100 text-gray-500'  },
}

export default function MyReservationsPage() {
  const { reservations, slots, updateReservationStatus } = useApp()
  const { currentUser } = useAuth()

  const mine = useMemo(() =>
    reservations
      .filter(r => r.userId === currentUser?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [reservations, currentUser],
  )

  const getSlot = (id) => slots.find(s => s.id === id)

  const handleCancel = (id) => {
    if (window.confirm('예약을 취소하시겠습니까?')) updateReservationStatus(id, 'cancelled')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">내 예약</h1>

      {mine.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center text-gray-400 shadow-sm">
          <div className="text-5xl mb-3">📭</div>
          <p className="text-sm">예약 내역이 없습니다.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {mine.map(res => {
            const slot = getSlot(res.slotId)
            const s    = STATUS[res.status]
            return (
              <div key={res.id} className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center justify-between shadow-sm">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${s.cls}`}>
                      {s.label}
                    </span>
                    {slot && (
                      <span className="font-semibold text-gray-900 text-sm">
                        {formatKorDate(slot.date)}
                      </span>
                    )}
                  </div>
                  {slot && (
                    <p className="text-sm text-gray-600">
                      {slot.startTime} – {slot.endTime}
                    </p>
                  )}
                  {res.notes && <p className="text-xs text-gray-400">{res.notes}</p>}
                  <p className="text-xs text-gray-400">
                    예약일: {new Date(res.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>

                {res.status !== 'cancelled' && (
                  <button
                    onClick={() => handleCancel(res.id)}
                    className="text-sm text-red-400 hover:text-red-600 transition-colors font-medium ml-4 shrink-0"
                  >
                    취소
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
