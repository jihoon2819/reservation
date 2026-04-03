import { createContext, useContext, useState, useEffect } from 'react'
import { storage, KEYS } from '../utils/storage'
import { INITIAL_SLOTS, INITIAL_RESERVATIONS, INITIAL_CONDITIONS } from '../data/mockData'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [slots,        setSlots]        = useState([])
  const [reservations, setReservations] = useState([])
  const [conditions,   setConditions]   = useState([])

  useEffect(() => {
    if (!storage.get(KEYS.SLOTS))        storage.set(KEYS.SLOTS,        INITIAL_SLOTS)
    if (!storage.get(KEYS.RESERVATIONS)) storage.set(KEYS.RESERVATIONS, INITIAL_RESERVATIONS)
    if (!storage.get(KEYS.CONDITIONS))   storage.set(KEYS.CONDITIONS,   INITIAL_CONDITIONS)
    setSlots(storage.get(KEYS.SLOTS))
    setReservations(storage.get(KEYS.RESERVATIONS))
    setConditions(storage.get(KEYS.CONDITIONS))
  }, [])

  // ── Slots ──────────────────────────────────────────
  function addSlot(slot) {
    const newSlot  = { ...slot, id: `slot_${Date.now()}`, reserved: 0 }
    const updated  = [...(storage.get(KEYS.SLOTS) ?? []), newSlot]
    setSlots(updated)
    storage.set(KEYS.SLOTS, updated)
    return newSlot
  }

  function updateSlot(id, changes) {
    const updated = (storage.get(KEYS.SLOTS) ?? []).map(s => s.id === id ? { ...s, ...changes } : s)
    setSlots(updated)
    storage.set(KEYS.SLOTS, updated)
  }

  function deleteSlot(id) {
    const updated = (storage.get(KEYS.SLOTS) ?? []).filter(s => s.id !== id)
    setSlots(updated)
    storage.set(KEYS.SLOTS, updated)
  }

  // ── Reservations ───────────────────────────────────
  function createReservation(userId, slotId, notes = '') {
    const currentSlots = storage.get(KEYS.SLOTS) ?? []
    const slot = currentSlots.find(s => s.id === slotId)
    if (!slot || slot.reserved >= slot.capacity)
      return { success: false, error: '예약 가능한 자리가 없습니다.' }

    const currentRes = storage.get(KEYS.RESERVATIONS) ?? []
    if (currentRes.find(r => r.userId === userId && r.slotId === slotId && r.status !== 'cancelled'))
      return { success: false, error: '이미 예약한 슬롯입니다.' }

    const newRes = {
      id: `res_${Date.now()}`,
      userId, slotId,
      status: 'pending',
      createdAt: new Date().toISOString(),
      notes,
    }
    const updatedRes = [...currentRes, newRes]
    setReservations(updatedRes)
    storage.set(KEYS.RESERVATIONS, updatedRes)

    const updatedSlots = currentSlots.map(s =>
      s.id === slotId ? { ...s, reserved: s.reserved + 1 } : s
    )
    setSlots(updatedSlots)
    storage.set(KEYS.SLOTS, updatedSlots)

    // 사용자 예약 횟수 갱신
    const users = storage.get(KEYS.USERS) ?? []
    storage.set(KEYS.USERS, users.map(u =>
      u.id === userId
        ? { ...u, profile: { ...u.profile, reservationCount: (u.profile.reservationCount ?? 0) + 1 } }
        : u
    ))

    return { success: true, reservation: newRes }
  }

  function updateReservationStatus(id, status) {
    const currentRes = storage.get(KEYS.RESERVATIONS) ?? []
    const res = currentRes.find(r => r.id === id)
    if (!res) return

    const updated = currentRes.map(r => r.id === id ? { ...r, status } : r)
    setReservations(updated)
    storage.set(KEYS.RESERVATIONS, updated)

    if (status === 'cancelled' && res.status !== 'cancelled') {
      const currentSlots = storage.get(KEYS.SLOTS) ?? []
      const updatedSlots = currentSlots.map(s =>
        s.id === res.slotId ? { ...s, reserved: Math.max(0, s.reserved - 1) } : s
      )
      setSlots(updatedSlots)
      storage.set(KEYS.SLOTS, updatedSlots)
    }
  }

  // ── Conditions ─────────────────────────────────────
  function addCondition(condition) {
    const newCond = { ...condition, id: `cond_${Date.now()}` }
    const updated = [...(storage.get(KEYS.CONDITIONS) ?? []), newCond]
    setConditions(updated)
    storage.set(KEYS.CONDITIONS, updated)
    return newCond
  }

  function updateCondition(id, changes) {
    const updated = (storage.get(KEYS.CONDITIONS) ?? []).map(c => c.id === id ? { ...c, ...changes } : c)
    setConditions(updated)
    storage.set(KEYS.CONDITIONS, updated)
  }

  function deleteCondition(id) {
    const updated = (storage.get(KEYS.CONDITIONS) ?? []).filter(c => c.id !== id)
    setConditions(updated)
    storage.set(KEYS.CONDITIONS, updated)
  }

  return (
    <AppContext.Provider value={{
      slots, reservations, conditions,
      addSlot, updateSlot, deleteSlot,
      createReservation, updateReservationStatus,
      addCondition, updateCondition, deleteCondition,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
