import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRole = null }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF5EA] p-6">
        <div className="rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-6 py-5 shadow-[0_5px_0_0_#DDD0B8]">
          <p className="font-fredoka text-lg font-bold text-[#1D63B8]">
            Memuat sesi Monsakun...
          </p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />;
  }

  return children;
}
