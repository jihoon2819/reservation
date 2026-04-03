// ─────────────────────────────────────────────────────────────
// Storage 추상화 레이어
// 실제 서비스 전환 시 이 파일의 get/set/remove만 API 호출로 교체하세요.
// ─────────────────────────────────────────────────────────────

export const KEYS = {
  USERS: 'res_users',
  SLOTS: 'res_slots',
  RESERVATIONS: 'res_reservations',
  CONDITIONS: 'res_conditions',
  AUTH: 'res_auth',
}

export const storage = {
  get(key) {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch {
      return null
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },
  remove(key) {
    localStorage.removeItem(key)
  },
}
