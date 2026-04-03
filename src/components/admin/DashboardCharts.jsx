import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { format, subDays } from 'date-fns'
import { ko } from 'date-fns/locale'

const STATUS_COLOR = { confirmed: '#10b981', pending: '#f59e0b', cancelled: '#ef4444' }
const STATUS_LABEL = { confirmed: '확정', pending: '대기', cancelled: '취소' }

// ─── 최근 7일 일별 예약 건수 ───────────────────────────────
export function DailyReservationsChart({ reservations }) {
  const data = Array.from({ length: 7 }, (_, i) => {
    const date    = subDays(new Date(), 6 - i)
    const dateStr = format(date, 'yyyy-MM-dd')
    return {
      date: format(date, 'M/d', { locale: ko }),
      예약수: reservations.filter(r => r.createdAt.startsWith(dateStr)).length,
    }
  })

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <h3 className="font-bold text-gray-900 text-sm mb-4">최근 7일 예약 현황</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barSize={28}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 12 }}
          />
          <Bar dataKey="예약수" fill="#6366f1" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ─── 예약 상태 분포 파이차트 ───────────────────────────────
export function StatusPieChart({ reservations }) {
  const counts = reservations.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1
    return acc
  }, {})
  const data = Object.entries(STATUS_COLOR)
    .map(([key, color]) => ({ name: STATUS_LABEL[key], value: counts[key] ?? 0, color }))
    .filter(d => d.value > 0)

  if (!data.length) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex items-center justify-center text-gray-400 text-sm">
        데이터 없음
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <h3 className="font-bold text-gray-900 text-sm mb-4">예약 상태 분포</h3>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data} dataKey="value" nameKey="name"
            cx="50%" cy="45%" outerRadius={70} innerRadius={35}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

// ─── 시간대별 예약 현황 (수평 바) ─────────────────────────
export function TimeSlotTrendChart({ reservations, slots }) {
  const groups = [
    { label: '오전 (9–12시)', times: ['09:00', '10:00', '11:00'] },
    { label: '오후 (14–17시)', times: ['14:00', '15:00', '16:00'] },
    { label: '저녁 (18–20시)', times: ['18:00', '19:00'] },
  ]
  const data = groups.map(g => ({
    시간대: g.label,
    예약수: reservations.filter(r => {
      const slot = slots.find(s => s.id === r.slotId)
      return slot && g.times.includes(slot.startTime)
    }).length,
  }))

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <h3 className="font-bold text-gray-900 text-sm mb-4">시간대별 예약 현황</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} layout="vertical" barSize={24}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <YAxis type="category" dataKey="시간대" tick={{ fontSize: 11, fill: '#6b7280' }} width={100} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 12 }} />
          <Bar dataKey="예약수" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
