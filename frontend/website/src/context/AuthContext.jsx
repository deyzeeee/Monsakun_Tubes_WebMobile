import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { safeStorage } from '../utils/storage';
import {
  clearUserOfflineBundle,
  fetchAndCacheBundle,
  flushOfflineQueue,
  getOfflineQueue,
} from '../services/offlineSync';
import { resetGuestStore } from '../services/guestStore';

const SESSION_KEY = 'monsakun_auth_session_v2';
const AuthContextValue = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const saved = safeStorage.getJSON(SESSION_KEY, null);
    if (saved?.user?.isGuest) {
      safeStorage.remove(SESSION_KEY);
      return null;
    }
    return saved;
  });
  const [loading, setLoading] = useState(() => {
    const saved = safeStorage.getJSON(SESSION_KEY, null);
    return Boolean(saved?.token && !saved?.user?.isGuest);
  });
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [dbMode, setDbMode] = useState('checking');
  const [pendingSyncCount, setPendingSyncCount] = useState(() => {
    const saved = safeStorage.getJSON(SESSION_KEY, null);
    return !saved?.user?.isGuest && saved?.user?.id ? getOfflineQueue(saved.user.id).length : 0;
  });

  const persistSession = useCallback((nextSession) => {
    setSession(nextSession);
    if (nextSession && !nextSession.user?.isGuest) {
      safeStorage.setJSON(SESSION_KEY, nextSession);
    } else {
      safeStorage.remove(SESSION_KEY);
    }
  }, []);

  const refreshPendingCount = useCallback(
    (userIdOverride = null) => {
      const uid = userIdOverride || session?.user?.id;
      setPendingSyncCount(uid ? getOfflineQueue(uid).length : 0);
    },
    [session?.user?.id]
  );

  const syncNow = useCallback(async () => {
    if (!session?.token || !session?.user || session.user.isGuest) return null;
    try {
      const res = await flushOfflineQueue(session.token, session.user.id);
      await fetchAndCacheBundle(session.token, session.user.id, true);
      refreshPendingCount(session.user.id);
      setIsOnline(true);
      return res;
    } catch (err) {
      if (err.isNetworkError) setIsOnline(false);
      return null;
    }
  }, [session, refreshPendingCount]);

  // Cek koneksi backend + validasi sesi tersimpan saat pertama dimuat
  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const health = await api.health();
        if (!active) return;
        setIsOnline(true);
        setDbMode(health.data?.databaseMode || 'json');

        if (session?.token && !session?.user?.isGuest) {
          try {
            const me = await api.me(session.token);
            if (!active) return;
            const updated = { ...session, user: { ...me.data, isGuest: false } };
            persistSession(updated);
            await flushOfflineQueue(session.token, me.data.id).catch(() => {});
            await fetchAndCacheBundle(session.token, me.data.id, true).catch(() => {});
            refreshPendingCount(me.data.id);
          } catch (err) {
            if (!err.isNetworkError && err.status === 401) {
              persistSession(null);
            }
          }
        }
      } catch {
        if (!active) return;
        setIsOnline(false);
        setDbMode('offline');
      } finally {
        if (active) setLoading(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pantau status online/offline browser & auto-flush antrean offline saat sinyal kembali
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      syncNow();
    }
    function handleOffline() {
      setIsOnline(false);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncNow]);

  const login = useCallback(
    async ({ identifier, password, expectedRole }) => {
      const res = await api.login({ identifier, password });
      const { token, user } = res.data;

      if (expectedRole && user.role !== expectedRole) {
        throw new Error(
          expectedRole === 'teacher'
            ? 'Akun ini terdaftar sebagai Siswa. Pindah ke tab Siswa.'
            : 'Akun ini terdaftar sebagai Guru. Pindah ke tab Guru.'
        );
      }

      const nextSession = { token, user: { ...user, isGuest: false } };
      persistSession(nextSession);
      setIsOnline(true);

      if (user.role === 'student') {
        await fetchAndCacheBundle(token, user.id, true).catch(() => {});
        refreshPendingCount(user.id);
      }
      return nextSession.user;
    },
    [persistSession, refreshPendingCount]
  );

  const register = useCallback(
    async ({
      name,
      username,
      password,
      role = 'student',
      className = '4A',
      inviteCode = '',
      schoolMode = '',
      schoolName = '',
      schoolCode = '',
      teacherId = '',
    }) => {
      const res = await api.register({
        name,
        username,
        password,
        role,
        grade: 4,
        className,
        inviteCode,
        schoolMode,
        schoolName,
        schoolCode,
        teacherId,
      });
      const { token, user } = res.data;
      const nextSession = { token, user: { ...user, isGuest: false } };
      persistSession(nextSession);
      setIsOnline(true);

      if (user.role === 'student') {
        await fetchAndCacheBundle(token, user.id, true).catch(() => {});
        refreshPendingCount(user.id);
      }
      return nextSession.user;
    },
    [persistSession, refreshPendingCount]
  );

  const enterGuest = useCallback(
    (role = 'student', customName = '') => {
      resetGuestStore();
      const cleanName = String(customName || '').trim();
      const guestUser =
        role === 'teacher'
          ? {
              id: 'guest-teacher',
              username: 'guru_latihan',
              name: cleanName || 'Guru',
              role: 'teacher',
              grade: null,
              className: 'Latihan',
              isGuest: true,
            }
          : {
              id: 'guest-student',
              username: 'siswa_latihan',
              name: cleanName || 'Siswa',
              role: 'student',
              grade: 4,
              className: 'Latihan',
              isGuest: true,
            };
      persistSession({ token: null, user: guestUser });
      setPendingSyncCount(0);
      return guestUser;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    resetGuestStore();
    clearUserOfflineBundle();
    persistSession(null);
    setPendingSyncCount(0);
  }, [persistSession]);

  return (
    <AuthContextValue.Provider
      value={{
        user: session?.user || null,
        token: session?.token || null,
        isGuest: Boolean(session?.user?.isGuest),
        isAuthenticated: Boolean(session?.user),
        loading,
        isOnline,
        setIsOnline,
        dbMode,
        pendingSyncCount,
        refreshPendingCount,
        syncNow,
        login,
        register,
        enterGuest,
        logout,
      }}
    >
      {children}
    </AuthContextValue.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContextValue);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
