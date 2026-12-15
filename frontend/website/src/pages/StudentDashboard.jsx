import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotebookLayout from '../components/NotebookLayout';
import WeeklyCountdownBanner from '../components/WeeklyCountdownBanner';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { api } from '../services/api';
import {
  fetchAndCacheBundle,
  getCachedBundle,
  getOfflineQueue,
  getPracticeLevels,
} from '../services/offlineSync';
import { getGuestLevelsWithProgress } from '../services/guestStore';
import trophyImg from '../assets/trophy.png';

const DIFFICULTY_STYLES = {
  mudah: 'border-[#237A45] bg-[#E8F7EE] text-[#237A45]',
  sedang: 'border-[#D97706] bg-[#FEF3D1] text-[#9A5B00]',
  sulit: 'border-[#C23B2B] bg-[#FDECEC] text-[#C23B2B]',
};

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user, token, isGuest, isOnline, setIsOnline, pendingSyncCount, syncNow } = useAuth();
  const { startChillBgm } = useAudio();

  const [levels, setLevels] = useState([]);
  const [totalScore, setTotalScore] = useState(0);
  const [attemptedTotal, setAttemptedTotal] = useState(0);
  const [availableTotal, setAvailableTotal] = useState(30);
  const [weeklyCycle, setWeeklyCycle] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    startChillBgm();
  }, [startChillBgm]);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      if (isGuest) {
        const guestData = getGuestLevelsWithProgress();
        if (!active) return;
        setLevels(guestData.levels);
        setAvailableTotal(guestData.availableTotal);
        setAttemptedTotal(guestData.attemptedTotal);
        setTotalScore(guestData.totalScore);
        setWeeklyCycle(null);
        setLoading(false);
        return;
      }

      try {
        const [lvlRes, progRes] = await Promise.all([
          api.getLevels(token, 4),
          api.getProgress(token),
        ]);
        if (!active) return;
        setIsOnline(true);
        setLevels(lvlRes.data?.levels || []);
        setTotalScore(progRes.data?.totalScore || 0);
        setAttemptedTotal(progRes.data?.attemptedQuestionsCount || 0);
        setAvailableTotal(progRes.data?.totalAvailableQuestions ?? 30);
        setWeeklyCycle(lvlRes.data?.weeklyCycle || progRes.data?.weeklyCycle || null);
        // Perbarui cache bundle untuk berjaga bila nanti offline
        fetchAndCacheBundle(token, user?.id, false).catch(() => {});
      } catch {
        // Fallback offline dari bundle cache
        if (!active) return;
        setIsOnline(false);
        const cached = getCachedBundle(user?.id);
        if (cached) {
          const queue = getOfflineQueue(user?.id, cached.periodKey || null);
          const cachedLevels = (cached.levels || []).map((lvl) => {
            const qsInLvl = (cached.questions || []).filter((q) => q.levelId === lvl.id);
            const queuedInLvl = queue.filter((a) =>
              qsInLvl.some((q) => q.id === a.questionId)
            );
            const attemptedSet = new Set([
              ...qsInLvl.filter((q) => q.isAttempted).map((q) => q.id),
              ...queuedInLvl.map((a) => a.questionId),
            ]);
            const solvedSet = new Set([
              ...qsInLvl.filter((q) => q.isSolved).map((q) => q.id),
              ...queuedInLvl.filter((a) => a.localIsCorrect).map((a) => a.questionId),
            ]);
            const totalQ = qsInLvl.length;
            return {
              ...lvl,
              totalQuestions: totalQ,
              progress: {
                totalQuestions: totalQ,
                attemptedQuestions: attemptedSet.size,
                solvedQuestions: solvedSet.size,
                completionPercent: totalQ > 0 ? Math.round((attemptedSet.size / totalQ) * 100) : 0,
              },
            };
          });
          setLevels(cachedLevels);
          const extraScore = queue.reduce((s, a) => s + (a.scoreEarned || 0), 0);
          setTotalScore((cached.studentProgress?.totalScore || 0) + extraScore);
          const totalAttempted = cachedLevels.reduce(
            (s, l) => s + (l.progress?.attemptedQuestions || 0),
            0
          );
          setAttemptedTotal(totalAttempted);
          setAvailableTotal((cached.questions || []).length || 30);
          setWeeklyCycle(cached.weeklyCycle || cached.studentProgress?.weeklyCycle || null);
        } else {
          setLevels(getPracticeLevels());
          setWeeklyCycle(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [isGuest, token, user?.id, setIsOnline, reloadTick]);

  async function handleManualSync() {
    setSyncMessage('Mengirim...');
    const res = await syncNow();
    if (res) {
      setSyncMessage(`${res.synced} jawaban berhasil dikirim.`);
      if (res.latestProgress) {
        setTotalScore(res.latestProgress.totalScore || 0);
        setAttemptedTotal(res.latestProgress.attemptedQuestionsCount || 0);
      }
    } else {
      setSyncMessage('Belum ada koneksi. Jawaban tetap tersimpan di perangkat.');
    }
  }

  const identityLabel = isGuest
    ? 'Mode Latihan'
    : user?.isGeneral
      ? 'Akun Umum · Latihan Mingguan'
      : `${user?.schoolName || 'Sekolah'} · Kelas ${user?.className || '4A'}${
          user?.teacherName ? ` · ${user.teacherName}` : ''
        }`;

  const identitySubtitle = isGuest
    ? 'Progres tidak disimpan.'
    : user?.isGeneral
      ? 'Setiap soal dikerjakan 1× per minggu. Soal & skor direset otomatis tiap Senin 00:00 WIB.'
      : 'Setiap soal hanya bisa dikerjakan 1 kali.';

  return (
    <NotebookLayout
      playBgmOnUnmute
      extraNav={
        <button
          type="button"
          onClick={() => navigate('/leaderboard')}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5"
        >
          <img src={trophyImg} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
          <span>Peringkat</span>
        </button>
      }
    >
      <section className="mx-auto flex w-full max-w-[900px] flex-col gap-5">
        {/* Banner Identitas & Ringkasan Skor */}
        <div className="flex flex-col justify-between gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="font-nunito text-xs font-extrabold tracking-wider text-[#1D63B8] uppercase">
              {identityLabel}
            </p>
            <h1 className="mt-1 font-fredoka text-3xl font-bold text-[#24201C] sm:text-[34px]">
              Halo, {user?.name || 'Siswa'}!
            </h1>
            <p className="mt-1 font-nunito text-sm font-bold text-[#595147]">
              {identitySubtitle}
            </p>
          </div>

          <div className="flex shrink-0 gap-3">
            <div className="rounded-[16px] border-2 border-[#F5B82E] bg-[#FEF3D1] px-4 py-3 text-center">
              <p className="font-nunito text-xs font-extrabold text-[#7A4F00]">Total Skor</p>
              <p className="font-fredoka text-2xl font-bold text-[#24201C]">{totalScore}</p>
            </div>
            <div className="rounded-[16px] border-2 border-[#1D63B8] bg-[#E6F1FC] px-4 py-3 text-center">
              <p className="font-nunito text-xs font-extrabold text-[#144B8E]">Progres</p>
              <p className="font-fredoka text-2xl font-bold text-[#1D63B8]">
                {attemptedTotal}/{availableTotal}
              </p>
            </div>
          </div>
        </div>

        {/* Countdown Reset Mingguan (Khusus Siswa Umum) */}
        {!isGuest && user?.isGeneral && weeklyCycle && (
          <WeeklyCountdownBanner
            weeklyCycle={weeklyCycle}
            onResetReached={() => setReloadTick((n) => n + 1)}
          />
        )}

        {/* Banner Sinkronisasi Offline */}
        {!isGuest && (pendingSyncCount > 0 || !isOnline || syncMessage) && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border-2 border-[#F5B82E] bg-[#FEF3D1] px-4 py-3">
            <p className="font-nunito text-sm font-extrabold text-[#7A4F00]">
              {syncMessage ||
                (pendingSyncCount > 0
                  ? `${pendingSyncCount} jawaban belum terkirim.`
                  : 'Sedang offline. Jawaban disimpan dulu di perangkat.')}
            </p>
            {pendingSyncCount > 0 && (
              <button
                type="button"
                onClick={handleManualSync}
                className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-[#1D63B8] px-3.5 py-2 font-nunito text-xs font-extrabold text-white"
              >
                Kirim Sekarang
              </button>
            )}
          </div>
        )}

        {/* Daftar 3 Level Bertingkat */}
        {loading ? (
          <div className="rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-8 text-center shadow-[0_5px_0_0_#DDD0B8]">
            <p className="font-fredoka text-lg font-bold text-[#1D63B8]">Memuat level...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {levels.map((lvl) => {
              const totalQ = lvl.totalQuestions || 10;
              const attemptedQ = lvl.progress?.attemptedQuestions || 0;
              const solvedQ = lvl.progress?.solvedQuestions || 0;
              const isLockedCompleted = totalQ > 0 && attemptedQ >= totalQ;
              const pct = totalQ > 0 ? Math.round((attemptedQ / totalQ) * 100) : 0;
              const badgeCls =
                DIFFICULTY_STYLES[lvl.difficulty] || DIFFICULTY_STYLES.mudah;

              return (
                <article
                  key={lvl.id}
                  className="flex flex-col justify-between gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-lg border px-2.5 py-1 font-nunito text-xs font-extrabold uppercase ${badgeCls}`}
                      >
                        {lvl.difficulty || 'mudah'}
                      </span>
                      <span className="font-nunito text-xs font-extrabold text-[#595147]">
                        +{lvl.pointsPerQuestion || 100} poin
                      </span>
                    </div>

                    <h2 className="mt-3 font-fredoka text-xl font-bold text-[#24201C]">
                      {lvl.title}
                    </h2>
                    <p className="mt-1.5 font-nunito text-sm font-semibold leading-relaxed text-[#595147]">
                      {lvl.description}
                    </p>
                  </div>

                  <div>
                    <div className="mb-3">
                      <div className="mb-1 flex justify-between font-nunito text-xs font-extrabold text-[#595147]">
                        <span>
                          {attemptedQ}/{totalQ} soal · Benar {solvedQ}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full border border-[#DDD0B8] bg-[#F2E9D8]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#1D63B8] to-[#4D90D4]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isLockedCompleted}
                      onClick={() => navigate(`/quiz/${lvl.id}`)}
                      className={`w-full rounded-xl border-2 px-4 py-3 font-nunito text-sm font-extrabold transition ${
                        isLockedCompleted
                          ? 'cursor-not-allowed border-[#DDD0B8] bg-[#F2E9D8] text-[#7A6E5D]'
                          : 'cursor-pointer border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] text-white shadow-[0_4px_0_0_#12417A] hover:brightness-105 active:translate-y-1 active:shadow-none'
                      }`}
                    >
                      {isLockedCompleted
                        ? 'Sudah Selesai'
                        : attemptedQ > 0
                          ? `Lanjutkan (${totalQ - attemptedQ} tersisa)`
                          : `Mulai (${totalQ} Soal)`}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </NotebookLayout>
  );
}