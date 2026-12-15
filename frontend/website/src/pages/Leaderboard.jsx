import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import NotebookLayout from '../components/NotebookLayout';
import WeeklyCountdownBanner from '../components/WeeklyCountdownBanner';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  getLeaderboardCache,
  mergeOfflineQueueIntoLeaderboard,
  saveLeaderboardCache,
} from '../services/offlineSync';
import { mergeGuestIntoLeaderboard } from '../services/guestStore';
import trophyImg from '../assets/trophy.png';

export default function Leaderboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, isOnline, setIsOnline } = useAuth();

  const sessionSummary = location.state?.sessionSummary || null;

  const [scope, setScope] = useState('teacher');
  const [classFilter, setClassFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [rankings, setRankings] = useState([]);
  const [snapshotAt, setSnapshotAt] = useState('');
  const [lbMeta, setLbMeta] = useState({
    scope: 'teacher',
    isGeneral: false,
    schoolName: '',
    teacherName: '',
    weeklyCycle: null,
    periodKey: null,
  });
  const [reloadTick, setReloadTick] = useState(0);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSummary, setShowSummary] = useState(false);

  const isSchoolUser = Boolean(user && !user.isGuest && !user.isGeneral);
  const effectiveScope = isSchoolUser ? scope : 'general';
  const effectiveClassFilter = isSchoolUser || user?.isGuest ? classFilter : '';

  useEffect(() => {
    let active = true;

    async function loadLeaderboard() {
      setLoading(true);
      const filters = {
        userId: user?.id || 'public',
        scope: effectiveScope,
        grade: 4,
        className: effectiveClassFilter,
        levelId: levelFilter,
      };
      const cached = getLeaderboardCache(filters);
      const applyLocalRankings = (rows, periodKey) =>
        user?.isGuest
          ? mergeGuestIntoLeaderboard(rows, user, {
              className: effectiveClassFilter,
              levelId: levelFilter,
            })
          : mergeOfflineQueueIntoLeaderboard(rows, user, periodKey || null);

      const syncMeta = (snapshot) => {
        setLbMeta({
          scope: snapshot?.scope || effectiveScope,
          isGeneral: snapshot?.isGeneral ?? !isSchoolUser,
          schoolName: snapshot?.schoolName || user?.schoolName || '',
          teacherName: snapshot?.teacherName || user?.teacherName || '',
          weeklyCycle: snapshot?.weeklyCycle || null,
          periodKey: snapshot?.periodKey || null,
        });
      };

      try {
        const res = await api.getLeaderboard({
          token: user?.isGuest ? null : token,
          grade: 4,
          className: effectiveClassFilter,
          levelId: levelFilter,
          scope: effectiveScope,
          limit: 50,
          etag: cached?.etag || null,
        });
        if (!active) return;
        setIsOnline(true);

        const snapshot = res.notModified && cached ? cached : res.data;
        if (!res.notModified && res.data) {
          saveLeaderboardCache(filters, res.data, res.etag);
        }

        syncMeta(snapshot);
        const merged = applyLocalRankings(snapshot?.rankings || [], snapshot?.periodKey);
        setRankings(merged);
        setSnapshotAt(snapshot?.snapshotAt || new Date().toISOString());
        setFromCache(false);
      } catch {
        if (!active) return;
        setIsOnline(false);
        if (cached) {
          syncMeta(cached);
          const merged = applyLocalRankings(cached.rankings || [], cached.periodKey);
          setRankings(merged);
          setSnapshotAt(cached.snapshotAt || cached.cachedAt || '');
          setFromCache(true);
        } else {
          setRankings(applyLocalRankings([], null));
          setFromCache(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLeaderboard();
    return () => {
      active = false;
    };
  }, [
    token,
    effectiveScope,
    effectiveClassFilter,
    levelFilter,
    isSchoolUser,
    user,
    setIsOnline,
    reloadTick,
  ]);

  const backTarget =
    user?.role === 'student' ? '/student' : user?.role === 'teacher' ? '/teacher' : '/';

  const headingTitle = user?.isGuest
    ? 'Papan Peringkat Kelas 4'
    : isSchoolUser
      ? `Papan Peringkat ${lbMeta.schoolName || user?.schoolName || 'Sekolah'}`
      : 'Papan Peringkat Umum (Pekan Ini)';

  const scopeCaption = isSchoolUser
    ? lbMeta.scope === 'school'
      ? 'Semua Guru di Sekolah'
      : `Murid ${lbMeta.teacherName || (user?.role === 'teacher' ? user?.name : 'Guruku')}`
    : null;

  return (
    <NotebookLayout
      extraNav={
        <button
          type="button"
          onClick={() => navigate(backTarget)}
          className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5"
        >
          Kembali
        </button>
      }
    >
      <section className="mx-auto flex w-full max-w-[880px] flex-col items-center gap-5">
        {/* Ringkasan Sesi bila baru menyelesaikan level */}
        {sessionSummary && (
          <>
            <div className="flex w-full flex-col items-center gap-2.5 text-center">
              <img
                src={trophyImg}
                alt="Piala"
                className="h-[118px] w-[118px] object-contain drop-shadow-[0_4px_10px_rgba(36,32,28,0.12)]"
              />

              <h1 className="font-fredoka text-3xl font-bold text-[#1D63B8] md:text-[42px]">
                Hebat, {user?.name || 'Teman'}!
              </h1>
              <p className="font-nunito text-[15px] font-bold text-[#595147]">
                Semua soal di level ini selesai dikerjakan.
              </p>
            </div>

            <div className="grid w-full max-w-[520px] grid-cols-2 gap-4">
              <div className="flex flex-col items-center gap-1 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-4 py-5 shadow-[0_5px_0_0_#DDD0B8]">
                <p className="font-nunito text-sm font-extrabold text-[#595147]">Skor Sesi</p>
                <p className="font-fredoka text-[38px] font-bold text-[#1D63B8]">
                  {sessionSummary.score}
                </p>
                <p className="font-nunito text-[13px] font-extrabold text-[#595147]">poin</p>
              </div>

              <div className="flex flex-col items-center gap-1 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-4 py-5 shadow-[0_5px_0_0_#DDD0B8]">
                <p className="font-nunito text-sm font-extrabold text-[#595147]">Jawaban Benar</p>
                <p className="font-fredoka text-[38px] font-bold text-[#1D63B8]">
                  {sessionSummary.correctCount}/{sessionSummary.totalQuestions}
                </p>
                <p className="font-nunito text-[13px] font-extrabold text-[#595147]">soal</p>
              </div>
            </div>

            {showSummary && (
              <div className="w-full rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] md:p-7">
                <h2 className="mb-4 font-fredoka text-xl font-bold text-[#24201C]">
                  Ringkasan Jawaban
                </h2>
                <div className="flex flex-col gap-3">
                  {(sessionSummary.reviews || []).map((item, idx) => (
                    <div
                      key={item.questionId || idx}
                      className="flex flex-col gap-1.5 rounded-xl border border-[#DDD0B8] bg-[#F2E9D8] p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-nunito text-sm font-extrabold text-[#24201C]">
                          {idx + 1}. {item.prompt}
                        </span>
                        <span
                          className={`font-nunito text-sm font-extrabold ${
                            item.isCorrect ? 'text-[#237A45]' : 'text-[#C23B2B]'
                          }`}
                        >
                          {item.isCorrect ? `Benar · +${item.scoreEarned} poin` : 'Salah · 0 poin'}
                        </span>
                      </div>
                      {item.correctAnswers?.length > 0 && (
                        <p className="font-nunito text-xs font-bold text-[#595147]">
                          Jawaban benar: {item.correctAnswers[0].join(' → ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Papan Peringkat */}
        <div className="flex w-full flex-col gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-4 py-6 shadow-[0_5px_0_0_#DDD0B8] md:px-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-fredoka text-2xl font-bold text-[#24201C]">
                <span>{headingTitle}</span>
                <img src={trophyImg} alt="" aria-hidden="true" className="h-7 w-7 object-contain" />
              </h2>
              {(scopeCaption || snapshotAt) && (
                <p className="mt-0.5 font-nunito text-xs font-bold text-[#7A6E5D]">
                  {scopeCaption ? `${scopeCaption} · ` : ''}
                  {fromCache || !isOnline ? 'Data offline · ' : ''}
                  {snapshotAt ? `Diperbarui: ${new Date(snapshotAt).toLocaleString('id-ID')}` : ''}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {isSchoolUser && (
                <select
                  aria-label="Cakupan peringkat"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="rounded-xl border-2 border-[#1D63B8] bg-[#E6F1FC] px-3 py-2 font-nunito text-xs font-extrabold text-[#144B8E]"
                >
                  <option value="teacher">Kelas Guruku</option>
                  <option value="school">Satu Sekolah</option>
                </select>
              )}

              {(isSchoolUser || user?.isGuest) && (
                <select
                  aria-label="Filter kelas"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-xs font-extrabold text-[#24201C]"
                >
                  <option value="">Semua Kelas</option>
                  <option value="4A">Kelas 4A</option>
                  <option value="4B">Kelas 4B</option>
                  <option value="4C">Kelas 4C</option>
                </select>
              )}

              <select
                aria-label="Filter level"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-xs font-extrabold text-[#24201C]"
              >
                <option value="">Semua Level</option>
                <option value="lvl-1">Level 1 (Mudah)</option>
                <option value="lvl-2">Level 2 (Sedang)</option>
                <option value="lvl-3">Level 3 (Sulit)</option>
              </select>
            </div>
          </div>

          {!isSchoolUser && !user?.isGuest && lbMeta.weeklyCycle && (
            <WeeklyCountdownBanner
              compact
              weeklyCycle={lbMeta.weeklyCycle}
              onResetReached={() => setReloadTick((n) => n + 1)}
            />
          )}

          {loading ? (
            <p className="py-6 text-center font-nunito text-sm font-bold text-[#595147]">
              Memuat peringkat...
            </p>
          ) : rankings.length === 0 ? (
            <p className="rounded-xl bg-[#F2E9D8] p-4 text-center font-nunito text-sm font-bold text-[#595147]">
              Belum ada data peringkat.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {rankings.map((studentRow) => {
                const isCurrent =
                  user &&
                  (studentRow.userId === user.id || studentRow.username === user.username);

                return (
                  <div
                    key={studentRow.userId || studentRow.rank}
                    className={`flex items-center gap-3 overflow-hidden rounded-xl border-2 px-3.5 py-[11px] ${
                      isCurrent
                        ? 'border-[#1D63B8] bg-[#E6F1FC]'
                        : 'border-[#DDD0B8] bg-[#F2E9D8]'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border-[1.5px] font-nunito text-sm font-extrabold ${
                        studentRow.rank === 1
                          ? 'border-[#24201C] bg-[#F5B82E] text-[#24201C]'
                          : 'border-[#DDD0B8] bg-[#FFFDF8] text-[#24201C]'
                      }`}
                    >
                      {studentRow.rank}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-nunito text-sm font-extrabold text-[#24201C] md:text-[15px]">
                        {studentRow.name} ({studentRow.className}){' '}
                        {isCurrent ? '· Kamu' : ''}
                      </p>
                      <p className="font-nunito text-xs font-bold text-[#595147]">
                        Benar {studentRow.solvedQuestions} soal · Akurasi {studentRow.accuracyPercent}%
                        {studentRow.hasPendingSync ? ' · Belum terkirim' : ''}
                      </p>
                    </div>

                    <p className="shrink-0 font-nunito text-sm font-extrabold text-[#144B8E] md:text-[15px]">
                      {studentRow.totalScore} poin
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex w-full flex-wrap justify-center gap-3">
          {sessionSummary && (
            <button
              type="button"
              onClick={() => setShowSummary((s) => !s)}
              className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-[18px] py-3 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8]"
            >
              {showSummary ? 'Tutup Ringkasan' : 'Lihat Ringkasan'}
            </button>
          )}

          {user?.role === 'student' && (
            <button
              type="button"
              onClick={() => navigate('/student')}
              className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 font-nunito text-[15px] font-extrabold text-white shadow-[0_4px_0_0_#12417A]"
            >
              Kembali
            </button>
          )}
        </div>
      </section>
    </NotebookLayout>
  );
}
