import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Header() {
  const { currentUser, logout } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()

  const handleLogout = () => { logout(); navigate('/login') }

  const linkClass = (path, exact = false) => {
    const active = exact ? location.pathname === path : location.pathname.startsWith(path)
    return `text-sm font-medium transition-colors ${active ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-900'}`
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-bold text-indigo-600 text-lg tracking-tight">
            예약 시스템
          </Link>
          <nav className="flex items-center gap-5">
            <Link to="/" className={linkClass('/', true)}>예약하기</Link>
            <Link to="/my-reservations" className={linkClass('/my-reservations', true)}>내 예약</Link>
            {currentUser?.role === 'admin' && (
              <Link to="/admin" className={linkClass('/admin')}>관리자</Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {currentUser ? (
            <>
              <span className="text-sm text-gray-500">{currentUser.name}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-400 hover:text-gray-700 transition-colors"
              >
                로그아웃
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
