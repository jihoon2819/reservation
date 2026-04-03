import { format, parseISO, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns'
import { ko } from 'date-fns/locale'

export const formatDate      = (date, fmt = 'yyyy-MM-dd') => format(new Date(date), fmt)
export const formatKorDate   = (date) => format(new Date(date), 'yyyy년 MM월 dd일 (E)', { locale: ko })
export const formatDateTime  = (isoStr) => format(parseISO(isoStr), 'yyyy-MM-dd HH:mm')
export const isSameDayUtil   = (d1, d2) => isSameDay(new Date(d1), new Date(d2))
export const todayStr        = () => format(new Date(), 'yyyy-MM-dd')
export const getDayOfWeek    = (date) => getDay(new Date(date))

export function getMonthDays(year, month) {
  const start = startOfMonth(new Date(year, month))
  const end   = endOfMonth(new Date(year, month))
  return eachDayOfInterval({ start, end })
}
