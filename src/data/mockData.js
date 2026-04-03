import { format, addDays } from 'date-fns'

const today = new Date()

export const INITIAL_USERS = [
  {
    id: 'user_admin',
    name: '관리자',
    email: 'admin@example.com',
    password: 'admin1234',
    role: 'admin',
    profile: { age: 35, gender: 'male', membership: true, reservationCount: 0 },
  },
  {
    id: 'user_1',
    name: '김철수',
    email: 'kim@example.com',
    password: 'user1234',
    role: 'user',
    profile: { age: 25, gender: 'male', membership: true, reservationCount: 2 },
  },
  {
    id: 'user_2',
    name: '이영희',
    email: 'lee@example.com',
    password: 'user1234',
    role: 'user',
    profile: { age: 32, gender: 'female', membership: false, reservationCount: 1 },
  },
  {
    id: 'user_3',
    name: '박민준',
    email: 'park@example.com',
    password: 'user1234',
    role: 'user',
    profile: { age: 45, gender: 'male', membership: true, reservationCount: 5 },
  },
]

export const INITIAL_CONDITIONS = [
  {
    id: 'cond_1',
    name: '30세 이하',
    description: '나이가 30세 이하인 사용자',
    logic: 'AND',
    rules: [{ field: 'age', operator: 'lte', value: 30 }],
  },
  {
    id: 'cond_2',
    name: '회원 전용',
    description: '멤버십 보유 사용자만 예약 가능',
    logic: 'AND',
    rules: [{ field: 'membership', operator: 'eq', value: true }],
  },
  {
    id: 'cond_3',
    name: '20~35세 여성 회원',
    description: '20~35세 사이의 여성 멤버십 보유자',
    logic: 'AND',
    rules: [
      { field: 'age', operator: 'gte', value: 20 },
      { field: 'age', operator: 'lte', value: 35 },
      { field: 'gender', operator: 'eq', value: 'female' },
      { field: 'membership', operator: 'eq', value: true },
    ],
  },
  {
    id: 'cond_4',
    name: '신규 회원',
    description: '예약 횟수 3회 미만',
    logic: 'AND',
    rules: [{ field: 'reservationCount', operator: 'lt', value: 3 }],
  },
]

const TIME_SLOTS = [
  { start: '09:00', end: '10:00' },
  { start: '10:00', end: '11:00' },
  { start: '11:00', end: '12:00' },
  { start: '14:00', end: '15:00' },
  { start: '15:00', end: '16:00' },
  { start: '16:00', end: '17:00' },
  { start: '18:00', end: '19:00' },
  { start: '19:00', end: '20:00' },
]

const CAPACITIES = [5, 8, 6, 10, 7, 5, 8, 6, 10, 7, 5, 8, 6, 10]
const RESERVED =   [2, 3, 0,  4, 7, 5, 1, 6,  3, 2, 4, 8, 6,  9]

export const INITIAL_SLOTS = Array.from({ length: 14 }, (_, i) => {
  const date = format(addDays(today, i), 'yyyy-MM-dd')
  return TIME_SLOTS.map((time, tIdx) => ({
    id: `slot_${i}_${tIdx}`,
    date,
    startTime: time.start,
    endTime: time.end,
    capacity: CAPACITIES[(i + tIdx) % CAPACITIES.length],
    reserved: RESERVED[(i + tIdx) % RESERVED.length] % CAPACITIES[(i + tIdx) % CAPACITIES.length],
    conditionIds:
      tIdx % 3 === 0 ? ['cond_1'] : tIdx % 3 === 1 ? ['cond_2'] : [],
  }))
}).flat()

export const INITIAL_RESERVATIONS = [
  {
    id: 'res_1',
    userId: 'user_1',
    slotId: INITIAL_SLOTS[0].id,
    status: 'confirmed',
    createdAt: new Date(today.getTime() - 2 * 86400000).toISOString(),
    notes: '',
  },
  {
    id: 'res_2',
    userId: 'user_2',
    slotId: INITIAL_SLOTS[2].id,
    status: 'confirmed',
    createdAt: new Date(today.getTime() - 86400000).toISOString(),
    notes: '',
  },
  {
    id: 'res_3',
    userId: 'user_3',
    slotId: INITIAL_SLOTS[4].id,
    status: 'pending',
    createdAt: today.toISOString(),
    notes: '특별 요청 있음',
  },
  {
    id: 'res_4',
    userId: 'user_1',
    slotId: INITIAL_SLOTS[8].id,
    status: 'cancelled',
    createdAt: new Date(today.getTime() - 3 * 86400000).toISOString(),
    notes: '',
  },
  {
    id: 'res_5',
    userId: 'user_3',
    slotId: INITIAL_SLOTS[16].id,
    status: 'confirmed',
    createdAt: new Date(today.getTime() - 86400000).toISOString(),
    notes: '',
  },
]
