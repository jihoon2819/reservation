import { useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import { storage, KEYS } from '../../utils/storage'
import { DailyReservationsChart, StatusPieChart, TimeSlotTrendChart } from '../../components/admin/DashboardCharts'

function StatCard({ label, value, sub, color }) {
  const colors = {
    indigo: 'text-indigo-600 bg-indigo-50',
    amber:  'text-amber-600  bg-amber-50',
    green:  'text-green-600  bg-green-50',
    blue:   'text-blue-600   bg-blue-50',
  }
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${colors[color].split(' ')[0]}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-1">{sub}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { reservations, slots, conditions } = useApp()
  const users = storage.get(KEYS.USERS) ?? []

  const stats = useMemo(() => ({
    total:      reservations.length,
    confirmed:  reservations.filter(r => r.status === 'confirmed').length,
    pending:    reservations.filter(r => r.status === 'pending').length,
    cancelled:  reservations.filter(r => r.status === 'cancelled').length,
    users:      users.filter(u => u.role !== 'admin').length,
    slots:      slots.length,
    available:  slots.filter(s => s.reserved < s.capacity).length,
    conditions: conditions.length,
  }), [reservations, slots, conditions, users])

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">대시보드</h1>

      {/* 요약 카드 */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="전체 예약"  value={stats.total}     sub={`확정 ${stats.confirmed}건`}   color="indigo" />
        <StatCard label="대기중"     value={stats.pending}   sub="처리 필요"                      color="amber"  />
        <StatCard label="총 사용자"  value={stats.users}     sub={`조건 ${stats.conditions}개`}  color="blue"   />
        <StatCard label="가용 슬롯"  value={stats.available} sub={`전체 ${stats.slots}개`}        color="green"  />
      </div>

      {/* 차트 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
        <div className="xl:col-span-2">
          <DailyReservationsChart reservations={reservations} />
        </div>
        <StatusPieChart reservations={reservations} />
      </div>
      <TimeSlotTrendChart reservations={reservations} slots={slots} />
    </div>
  )
}
