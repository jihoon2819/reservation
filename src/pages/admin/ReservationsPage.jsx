import { useState, useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import { storage, KEYS } from '../../utils/storage'
import { formatDateTime } from '../../utils/dateUtils'

const STATUS = {
  confirmed: { label: '확정',  cls: 'bg-green-100 text-green-700' },
  pending:   { label: '대기',  cls: 'bg-amber-100 text-amber-700' },
  cancelled: { label: '취소',  cls: 'bg-gray-100  text-gray-500'  },
}

export default function AdminReservationsPage() {
  const { reservations, slots, updateReservationStatus } = useApp()
  const users = storage.get(KEYS.USERS) ?? []

  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')

  const getUser = (id) => users.find(u => u.id === id)
  const getSlot = (id) => slots.find(s => s.id === id)

  const filtered = useMemo(() =>
    reservations
      .filter(r => !filter || r.status === filter)
      .filter(r => {
        if (!search.trim()) return true
        const u = getUser(r.userId)
        return u?.name.includes(search) || u?.email.includes(search)
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [reservations, filter, search],
  )

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">예약 관리</h1>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* 필터 */}
        <div className="p-4 border-b border-gray-100 flex flex-wrap gap-3">
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="이름 또는 이메일 검색"
            className="flex-1 min-w-40 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />
          <select
            value={filter} onChange={e => setFilter(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          >
            <option value="">전체 상태</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <span className="flex items-center text-xs text-gray-400 px-2">
            {filtered.length}건
          </span>
        </div>

        {/* 테이블 */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['사용자', '날짜', '시간', '상태', '예약일', '메모', '관리'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(res => {
                const user = getUser(res.userId)
                const slot = getSlot(res.slotId)
                const s    = STATUS[res.status]
                return (
                  <tr key={res.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{user?.name ?? '-'}</p>
                      <p className="text-xs text-gray-400">{user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{slot?.date ?? '-'}</td>
                    <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                      {slot ? `${slot.startTime}–${slot.endTime}` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${s.cls}`}>
                        {s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                      {formatDateTime(res.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 max-w-36 truncate">
                      {res.notes || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {res.status !== 'confirmed' && res.status !== 'cancelled' && (
                          <button
                            onClick={() => updateReservationStatus(res.id, 'confirmed')}
                            className="text-xs px-2.5 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors font-medium"
                          >
                            확정
                          </button>
                        )}
                        {res.status !== 'cancelled' && (
                          <button
                            onClick={() => updateReservationStatus(res.id, 'cancelled')}
                            className="text-xs px-2.5 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors font-medium"
                          >
                            취소
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm">
                    조건에 맞는 예약이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
