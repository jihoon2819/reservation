import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function AdminRoute({ children }) {
  const { currentUser, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">로딩 중...</div>
  if (!currentUser) return <Navigate to="/login" replace />
  if (currentUser.role !== 'admin') return <Navigate to="/" replace />
  return children
}
