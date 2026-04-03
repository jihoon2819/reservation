import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const FIELDS = [
  { key: 'name',            label: '이름',         type: 'text',     placeholder: '홍길동' },
  { key: 'email',           label: '이메일',       type: 'email',    placeholder: 'email@example.com' },
  { key: 'password',        label: '비밀번호',     type: 'password', placeholder: '6자 이상' },
  { key: 'confirmPassword', label: '비밀번호 확인', type: 'password', placeholder: '비밀번호 재입력' },
  { key: 'age',             label: '나이',         type: 'number',   placeholder: '예: 25', min: 1, max: 120 },
]

export default function RegisterPage() {
  const [form,  setForm]  = useState({ name: '', email: '', password: '', confirmPassword: '', age: '', gender: 'male' })
  const [error, setError] = useState('')
  const { register } = useAuth()
  const navigate     = useNavigate()

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirmPassword) { setError('비밀번호가 일치하지 않습니다.'); return }
    if (Number(form.age) < 1)                   { setError('올바른 나이를 입력하세요.'); return }
    const result = register(form.name, form.email, form.password, { age: Number(form.age), gender: form.gender })
    if (result.success) navigate('/')
    else setError(result.error)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">✏️</div>
          <h1 className="text-2xl font-bold text-gray-900">회원가입</h1>
          <p className="text-gray-500 mt-1 text-sm">새 계정을 만드세요</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          {FIELDS.map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              <input
                type={f.type} required
                value={form[f.key]} onChange={e => update(f.key, e.target.value)}
                placeholder={f.placeholder}
                min={f.min} max={f.max}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">성별</label>
            <select
              value={form.gender} onChange={e => update('gender', e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            >
              <option value="male">남성</option>
              <option value="female">여성</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">{error}</p>}

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            회원가입
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          이미 계정이 있으신가요?{' '}
          <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-semibold">로그인</Link>
        </p>
      </div>
    </div>
  )
}
