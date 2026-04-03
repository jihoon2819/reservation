import { useState } from 'react'
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, isBefore, startOfDay } from 'date-fns'
import { ko } from 'date-fns/locale'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export default function Calendar({ selectedDate, onDateSelect, availableDates = [] }) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const today = startOfDay(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd   = endOfMonth(currentMonth)
  const days       = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPad   = getDay(monthStart)

  const isAvailable = (date) => availableDates.some(d => isSameDay(new Date(d), date))
  const isPast      = (date) => isBefore(date, today)
  const isSelected  = (date) => selectedDate && isSameDay(new Date(selectedDate), date)
  const isToday     = (date) => isSameDay(date, today)

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors text-gray-600 font-bold"
        >
          ‹
        </button>
        <h2 className="font-bold text-gray-900 text-sm">
          {format(currentMonth, 'yyyy년 MM월', { locale: ko })}
        </h2>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors text-gray-600 font-bold"
        >
          ›
        </button>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS.map((day, i) => (
          <div
            key={day}
            className={`text-center text-xs font-semibold py-1 ${
              i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-400'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* 날짜 */}
      <div className="grid grid-cols-7 gap-1">
        {Array(startPad).fill(null).map((_, i) => <div key={`pad_${i}`} />)}
        {days.map(date => {
          const dateStr  = format(date, 'yyyy-MM-dd')
          const past     = isPast(date)
          const avail    = isAvailable(date)
          const selected = isSelected(date)
          const todayF   = isToday(date)

          return (
            <button
              key={dateStr}
              disabled={past || !avail}
              onClick={() => onDateSelect(dateStr)}
              className={[
                'relative aspect-square flex items-center justify-center rounded-xl text-sm font-medium transition-all',
                selected                      ? 'bg-indigo-600 text-white shadow-md' : '',
                !selected && todayF           ? 'ring-2 ring-indigo-400 text-indigo-700' : '',
                !selected && avail && !past   ? 'hover:bg-indigo-50 text-gray-800 cursor-pointer' : '',
                past || !avail                ? 'text-gray-200 cursor-not-allowed' : '',
              ].filter(Boolean).join(' ')}
            >
              {format(date, 'd')}
              {avail && !past && !selected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-400" />
              )}
            </button>
          )
        })}
      </div>

      <p className="text-xs text-gray-400 mt-4 text-center">
        · 표시된 날짜에 예약 가능한 슬롯이 있습니다
      </p>
    </div>
  )
}
