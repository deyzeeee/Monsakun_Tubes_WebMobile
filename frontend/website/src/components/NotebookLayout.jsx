import { useNavigate } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';
import { useAuth } from '../context/AuthContext';

export default function NotebookLayout({
  children,
  showLogout = true,
  playBgmOnUnmute = false,
  extraNav = null,
}) {
  const navigate = useNavigate();
  const { soundOn, toggleSound, stopChillBgm } = useAudio();
  const { isOnline, isGuest, pendingSyncCount, logout } = useAuth();

  function handleLogout() {
    stopChillBgm();
    logout();
    navigate('/');
  }

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#FAF5EA] px-4 pt-5 pb-8 sm:px-6 sm:pt-[22px]">
      {/* Garis merah buku tulis */}
      <div
        className="pointer-events-none fixed bottom-0 left-[39px] top-0 hidden border-l border-[#C23B2B] opacity-25 sm:block"
        aria-hidden="true"
      />

      {/* Garis-garis horizontal biru buku tulis */}
      <div
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, #1D63B8 28px)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1120px] flex-col gap-[22px]">
        <header className="flex w-full flex-wrap items-center justify-between gap-3">
          {/* Logo Monsakun */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex w-fit cursor-pointer items-center gap-2.5 text-left"
            aria-label="Monsakun beranda"
          >
            <div className="relative h-[38px] w-[38px] shrink-0">
              <svg viewBox="0 0 26 28" className="absolute left-1 top-2 h-6 w-[22px]" fill="none">
                <path
                  d="M16.0685 1.05924L6.16584 2.45097C2.88438 2.91215 0.598087 5.94616 1.05927 9.22762L2.72934 21.1108C3.19052 24.3923 6.22453 26.6786 9.50599 26.2174L19.4087 24.8257C22.6901 24.3645 24.9764 21.3305 24.5152 18.049L22.8452 6.16581C22.384 2.88435 19.35 0.598062 16.0685 1.05924Z"
                  fill="#F5B82E"
                  stroke="#24201C"
                  strokeWidth="2"
                />
              </svg>
              <svg viewBox="0 0 23 26" className="absolute left-[13px] top-1.5 h-6 w-[21px]" fill="none">
                <path
                  d="M16 1H7C3.68629 1 1 3.68629 1 7V19C1 22.3137 3.68629 25 7 25H16C19.3137 25 22 22.3137 22 19V7C22 3.68629 19.3137 1 16 1Z"
                  fill="#1D63B8"
                  stroke="#24201C"
                  strokeWidth="2"
                />
              </svg>
              <svg viewBox="0 0 12 8" className="absolute left-[19px] top-[15px] h-[5px] w-[9px]" fill="none">
                <path
                  d="M1.10001 1.09998H10.1M1.10001 6.09998H7.10001"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  stroke="#FFFDF8"
                />
              </svg>
            </div>
            <p className="font-fredoka text-[26px] font-bold tracking-[-0.0192em] text-[#1D63B8]">
              monsakun.
            </p>
          </button>

          {/* Actions: Network Status, Extra Nav, Sound, Logout */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isGuest ? (
              <span className="rounded-lg border border-[#F5B82E] bg-[#FEF3D1] px-2.5 py-1.5 font-nunito text-xs font-extrabold text-[#7A4F00]">
                Mode Latihan
              </span>
            ) : (
              <span
                className={`rounded-lg border px-2.5 py-1.5 font-nunito text-xs font-extrabold ${
                  pendingSyncCount > 0
                    ? 'border-[#F5B82E] bg-[#FEF3D1] text-[#7A4F00]'
                    : isOnline
                      ? 'border-[#237A45] bg-[#E8F7EE] text-[#237A45]'
                      : 'border-[#C23B2B] bg-[#FDECEC] text-[#C23B2B]'
                }`}
              >
                {pendingSyncCount > 0
                  ? `Antrean Sync (${pendingSyncCount})`
                  : isOnline
                    ? 'Online'
                    : 'Mode Offline'}
              </span>
            )}

            {extraNav}

            <button
              type="button"
              onClick={() => toggleSound(playBgmOnUnmute)}
              aria-label={soundOn ? 'Matikan suara' : 'Nyalakan suara'}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none"
            >
              <span>{soundOn ? '🔊' : '🔇'}</span>
              <span>Suara</span>
            </button>

            {showLogout && (
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-[18px] py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none"
              >
                Keluar
              </button>
            )}
          </div>
        </header>

        {children}

        <footer className="py-3 text-center">
          <p className="font-nunito text-[13px] font-bold text-[#595147]">
            Monsakun • Latihan Soal Cerita Matematika Kelas 4 SD
          </p>
        </footer>
      </div>
    </main>
  );
}
