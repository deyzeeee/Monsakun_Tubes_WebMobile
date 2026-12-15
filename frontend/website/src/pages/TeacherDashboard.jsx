import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotebookLayout from '../components/NotebookLayout';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  getGuestQuestions,
  getGuestStudents,
  getGuestTeacherSummary,
  setGuestQuestions,
  setGuestStudents,
} from '../services/guestStore';
import trophyImg from '../assets/trophy.png';

const CARD_IDS = ['A', 'B', 'C', 'D', 'E', 'F'];

const EMPTY_CARDS = {
  A: '',
  B: '',
  C: '',
  D: '',
  E: '',
  F: '',
};

const DB_BADGE_MAP = {
  supabase: { label: 'Supabase Cloud', cls: 'border-[#237A45] bg-[#E8F7EE] text-[#237A45]' },
  json: { label: 'Penyimpanan Lokal', cls: 'border-[#1D63B8] bg-[#E6F1FC] text-[#144B8E]' },
  memory: { label: 'Memori Lokal', cls: 'border-[#1D63B8] bg-[#E6F1FC] text-[#144B8E]' },
  latihan: { label: 'Mode Latihan', cls: 'border-[#F5B82E] bg-[#FEF3D1] text-[#7A4F00]' },
};

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { user, token, isGuest, dbMode } = useAuth();

  const [activeTab, setActiveTab] = useState('students');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ text: '', isError: false });

  const [summary, setSummary] = useState({
    totalStudents: 0,
    totalQuestions: 0,
    totalAttempts: 0,
    overallAccuracyPercent: 0,
  });
  const [schoolInfo, setSchoolInfo] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [students, setStudents] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [serverDbMode, setServerDbMode] = useState(dbMode);

  // Tab 1: Students filter & add student form
  const [classFilter, setClassFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    username: '',
    password: '',
    className: '4A',
  });
  const [confirmDeleteStudentId, setConfirmDeleteStudentId] = useState(null);

  // Tab 2: Questions filter & add/edit form
  const [questionLevelFilter, setQuestionLevelFilter] = useState('lvl-1');
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [qForm, setQForm] = useState({
    levelId: 'lvl-1',
    instruction: '',
    explanation: '',
    cards: { ...EMPTY_CARDS },
    validAnswers: [['A', 'B', 'C']],
  });

  // Tab 3: Question analytics
  const [selectedStatQId, setSelectedStatQId] = useState('');
  const [questionStats, setQuestionStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);

  const showNotice = useCallback((text, isError = false) => {
    setBanner({ text, isError });
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    if (isGuest) {
      const sList = getGuestStudents();
      const qList = getGuestQuestions();

      setServerDbMode('latihan');
      setSchoolInfo(null);
      setStudents(sList);
      setQuestions(qList);
      setSummary(getGuestTeacherSummary());
      if (qList.length > 0 && !selectedStatQId) setSelectedStatQId(qList[0].id);
      setLoading(false);
      return;
    }

    try {
      const [dashRes, studentsRes, questionsRes] = await Promise.all([
        api.getAdminDashboard(token),
        api.getAdminStudents(token, { grade: 4 }),
        api.getQuestions(token, { grade: 4 }),
      ]);
      const dash = dashRes.data || {};
      const stList = studentsRes.data?.students || [];
      const qList = questionsRes.data?.questions || [];

      setServerDbMode(dash.databaseMode || dbMode);
      setSchoolInfo(dash.school || null);
      setSummary(
        dash.summary || {
          totalStudents: stList.length,
          totalQuestions: qList.length,
          totalAttempts: 0,
          overallAccuracyPercent: 0,
        }
      );
      setStudents(stList);
      setQuestions(qList);
      if (qList.length > 0 && !selectedStatQId) setSelectedStatQId(qList[0].id);
    } catch (err) {
      showNotice(err.message || 'Gagal memuat data dashboard guru.', true);
    } finally {
      setLoading(false);
    }
  }, [isGuest, token, dbMode, selectedStatQId, showNotice]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Muat analitik saat tab analitik dibuka atau soal dipilih
  useEffect(() => {
    if (activeTab !== 'analytics' || !selectedStatQId) return;
    let active = true;

    async function fetchStats() {
      if (isGuest) {
        const q = questions.find((item) => item.id === selectedStatQId);
        if (!q) return;
        setQuestionStats({
          questionId: q.id,
          targetEquation: q.targetEquation || q.instruction,
          totalAttempts: 5,
          correctAttempts: 4,
          accuracyPercent: 80,
          answerDistribution: (q.validAnswers || []).map((seq, idx) => ({
            answerIndex: idx,
            sequence: seq,
            timesChosen: idx === 0 ? 3 : 1,
          })),
        });
        return;
      }

      setLoadingStats(true);
      try {
        const res = await api.getQuestionStats(token, selectedStatQId);
        if (active) setQuestionStats(res.data);
      } catch {
        if (active) setQuestionStats(null);
      } finally {
        if (active) setLoadingStats(false);
      }
    }

    fetchStats();
    return () => {
      active = false;
    };
  }, [activeTab, selectedStatQId, isGuest, token, questions]);

  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        if (classFilter && String(s.className).toUpperCase() !== classFilter) return false;
        if (searchTerm.trim()) {
          const term = searchTerm.trim().toLowerCase();
          return (
            String(s.name || '').toLowerCase().includes(term) ||
            String(s.username || '').toLowerCase().includes(term)
          );
        }
        return true;
      })
      .slice()
      .sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
  }, [students, classFilter, searchTerm]);

  const filteredQuestions = useMemo(() => {
    if (!questionLevelFilter) return questions;
    return questions.filter((q) => q.levelId === questionLevelFilter);
  }, [questions, questionLevelFilter]);

  async function handleAddStudent(e) {
    e.preventDefault();
    const cleanName = newStudent.name.trim();
    const cleanUsername = newStudent.username.trim().toLowerCase();
    const finalPassword = newStudent.password.trim() || 'password123';

    if (!cleanName || !cleanUsername) {
      showNotice('Nama dan username wajib diisi.', true);
      return;
    }
    if (finalPassword.length < 6) {
      showNotice('Password minimal 6 karakter.', true);
      return;
    }

    if (isGuest) {
      const created = {
        id: `sandbox-${Date.now()}`,
        name: cleanName,
        username: cleanUsername,
        className: newStudent.className,
        totalScore: 0,
        solvedQuestionsCount: 0,
        totalAttempts: 0,
        accuracyPercent: 0,
        isLocked: false,
      };
      const updated = [...students, created];
      setGuestStudents(updated);
      setStudents(updated);
      setSummary(getGuestTeacherSummary());
      setNewStudent({ name: '', username: '', password: '', className: '4A' });
      setShowAddStudent(false);
      showNotice(`Akun ${created.name} (@${created.username}) dibuat · Password: ${finalPassword}`);
      return;
    }

    try {
      await api.createAdminStudent(token, {
        name: cleanName,
        username: cleanUsername,
        password: finalPassword,
        grade: 4,
        className: newStudent.className,
      });
      setNewStudent({ name: '', username: '', password: '', className: '4A' });
      setShowAddStudent(false);
      showNotice(`Akun ${cleanName} (@${cleanUsername}) dibuat · Password: ${finalPassword}`);
      await loadAllData();
    } catch (err) {
      showNotice(err.message || 'Gagal menambah siswa.', true);
    }
  }

  async function handleResetStudent(student) {
    if (isGuest) {
      const updated = students.map((s) =>
        s.id === student.id
          ? {
              ...s,
              isLocked: false,
              totalScore: 0,
              solvedQuestionsCount: 0,
              totalAttempts: 0,
              accuracyPercent: 0,
            }
          : s
      );
      setGuestStudents(updated);
      setStudents(updated);
      setSummary(getGuestTeacherSummary());
      showNotice(`Akses ${student.name} berhasil direset.`);
      return;
    }

    try {
      await api.resetStudentAttempts(token, student.id);
      showNotice(`Akses ${student.name} berhasil direset.`);
      await loadAllData();
    } catch (err) {
      showNotice(err.message || 'Gagal mereset akses siswa.', true);
    }
  }

  async function handleDeleteStudent(studentId) {
    if (isGuest) {
      const updated = students.filter((s) => s.id !== studentId);
      setGuestStudents(updated);
      setStudents(updated);
      setSummary(getGuestTeacherSummary());
      setConfirmDeleteStudentId(null);
      showNotice('Siswa berhasil dihapus.');
      return;
    }

    try {
      await api.deleteAdminStudent(token, studentId);
      setConfirmDeleteStudentId(null);
      showNotice('Siswa berhasil dihapus.');
      await loadAllData();
    } catch (err) {
      showNotice(err.message || 'Gagal menghapus siswa.', true);
    }
  }

  function handleExportCsv() {
    const header = ['Peringkat', 'Nama Siswa', 'Username', 'Kelas', 'Skor', 'Benar', 'Dikerjakan', 'Akurasi (%)'];
    const rows = filteredStudents.map((st, idx) => [
      idx + 1,
      `"${String(st.name || '').replace(/"/g, '""')}"`,
      st.username || '',
      st.className || '4A',
      st.totalScore || 0,
      st.solvedQuestionsCount || 0,
      st.totalAttempts || 0,
      st.accuracyPercent || 0,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rekap-nilai-monsakun.csv';
    link.click();
    URL.revokeObjectURL(url);
    showNotice('Rekap CSV berhasil diunduh.');
  }

  function startEditQuestion(q) {
    const cardMap = { ...EMPTY_CARDS };
    (q.cards || []).forEach((c) => {
      cardMap[c.id] = c.text || '';
    });
    setEditingQuestionId(q.id);
    setQForm({
      levelId: q.levelId || 'lvl-1',
      instruction: q.instruction || q.targetEquation || '',
      explanation: q.explanation || '',
      cards: cardMap,
      validAnswers:
        Array.isArray(q.validAnswers) && q.validAnswers.length > 0
          ? q.validAnswers.map((seq) => [...seq])
          : [['A', 'B', 'C']],
    });
    showNotice(`Mengedit soal: ${q.targetEquation || q.instruction}`);
  }

  function resetQuestionForm() {
    setEditingQuestionId(null);
    setQForm({
      levelId: questionLevelFilter || 'lvl-1',
      instruction: '',
      explanation: '',
      cards: { ...EMPTY_CARDS },
      validAnswers: [['A', 'B', 'C']],
    });
  }

  function updateAnswerKeyCell(keyIndex, stepIndex, cardId) {
    setQForm((prev) => {
      const nextKeys = prev.validAnswers.map((seq, idx) =>
        idx === keyIndex ? seq.map((val, sIdx) => (sIdx === stepIndex ? cardId : val)) : seq
      );
      return { ...prev, validAnswers: nextKeys };
    });
  }

  function addAlternativeKey() {
    setQForm((prev) => ({
      ...prev,
      validAnswers: [...prev.validAnswers, ['B', 'A', 'C']],
    }));
  }

  function removeAlternativeKey(keyIndex) {
    setQForm((prev) => ({
      ...prev,
      validAnswers: prev.validAnswers.filter((_, idx) => idx !== keyIndex),
    }));
  }

  async function handleSaveQuestion(e) {
    e.preventDefault();
    if (!qForm.instruction.trim()) {
      showNotice('Pertanyaan soal wajib diisi.', true);
      return;
    }

    const missingCard = CARD_IDS.find((cid) => !qForm.cards[cid].trim());
    if (missingCard) {
      showNotice(`Kartu ${missingCard} wajib diisi.`, true);
      return;
    }

    for (let i = 0; i < qForm.validAnswers.length; i += 1) {
      const seq = qForm.validAnswers[i];
      if (new Set(seq).size !== 3) {
        showNotice(`Kunci #${i + 1} tidak boleh memakai kartu yang sama.`, true);
        return;
      }
    }

    const cardsPayload = CARD_IDS.map((cid) => ({
      id: cid,
      text: qForm.cards[cid].trim(),
    }));
    const payload = {
      levelId: qForm.levelId,
      instruction: qForm.instruction.trim(),
      targetEquation: qForm.instruction.trim(),
      explanation: qForm.explanation.trim(),
      cards: cardsPayload,
      validAnswers: qForm.validAnswers,
      requiredCards: 3,
      points: qForm.levelId === 'lvl-3' ? 200 : qForm.levelId === 'lvl-2' ? 150 : 100,
    };

    if (isGuest) {
      let nextList;
      if (editingQuestionId) {
        nextList = questions.map((q) =>
          q.id === editingQuestionId
            ? { ...q, ...payload, totalValidAnswers: payload.validAnswers.length }
            : q
        );
        showNotice('Soal berhasil diperbarui.');
      } else {
        const created = {
          id: `sandbox-q-${Date.now()}`,
          order: questions.filter((q) => q.levelId === payload.levelId).length + 1,
          grade: 4,
          ...payload,
          totalValidAnswers: payload.validAnswers.length,
        };
        nextList = [...questions, created];
        showNotice('Soal berhasil ditambahkan.');
      }
      setGuestQuestions(nextList);
      setQuestions(nextList);
      setSummary(getGuestTeacherSummary());
      resetQuestionForm();
      return;
    }

    try {
      if (editingQuestionId) {
        await api.updateQuestion(token, editingQuestionId, payload);
        showNotice('Soal berhasil diperbarui.');
      } else {
        await api.createQuestion(token, payload);
        showNotice('Soal berhasil ditambahkan.');
      }
      resetQuestionForm();
      await loadAllData();
    } catch (err) {
      showNotice(err.message || 'Gagal menyimpan soal.', true);
    }
  }

  async function handleDeleteQuestion(questionId) {
    if (isGuest) {
      const next = questions.filter((q) => q.id !== questionId);
      setGuestQuestions(next);
      setQuestions(next);
      setSummary(getGuestTeacherSummary());
      if (selectedStatQId === questionId) {
        setSelectedStatQId(next[0]?.id || '');
      }
      showNotice('Soal berhasil dihapus.');
      return;
    }

    try {
      await api.deleteQuestion(token, questionId);
      showNotice('Soal berhasil dihapus.');
      await loadAllData();
    } catch (err) {
      showNotice(err.message || 'Gagal menghapus soal.', true);
    }
  }

  const dbBadge = DB_BADGE_MAP[serverDbMode] || DB_BADGE_MAP.json;
  const activeSchoolName = schoolInfo?.name || user?.schoolName || '';
  const activeSchoolCode = schoolInfo?.code || user?.schoolCode || '';

  async function handleCopySchoolCode() {
    if (!activeSchoolCode) return;
    try {
      await navigator.clipboard?.writeText(activeSchoolCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      showNotice(`Kode sekolah Anda: ${activeSchoolCode}`);
    }
  }

  return (
    <NotebookLayout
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
      <section className="mx-auto flex w-full max-w-[960px] flex-col gap-5">
        {/* Header Dashboard */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-fredoka text-3xl font-bold text-[#24201C] sm:text-[34px]">
              Dashboard Guru
            </h1>
            <p className="mt-1 font-nunito text-sm font-bold text-[#595147]">
              Masuk sebagai {user?.name || 'Guru'}
              {!isGuest && activeSchoolName ? ` · ${activeSchoolName}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-lg border px-3 py-1.5 font-nunito text-xs font-extrabold ${dbBadge.cls}`}>
              {dbBadge.label}
            </span>
          </div>
        </div>

        {/* Kartu Sekolah & Salin Kode Sekolah */}
        {!isGuest && activeSchoolCode && activeSchoolCode !== 'UMUM' && (
          <div className="flex flex-col justify-between gap-3 rounded-[18px] border-2 border-[#1D63B8] bg-[#E6F1FC] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-nunito text-xs font-extrabold tracking-wide text-[#144B8E] uppercase">
                Sekolah Terdaftar · {activeSchoolName}
              </p>
              <p className="mt-1 font-nunito text-sm font-bold text-[#24201C]">
                Bagikan kode sekolah ini kepada siswa Anda atau sesama guru di sekolah yang sama saat mendaftar.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <span className="rounded-xl border-2 border-[#12417A] bg-[#FFFDF8] px-3.5 py-2 font-mono text-sm font-extrabold text-[#144B8E]">
                {activeSchoolCode}
              </span>
              <button
                type="button"
                onClick={handleCopySchoolCode}
                className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-[#1D63B8] px-3.5 py-2 font-nunito text-xs font-extrabold text-white transition hover:brightness-105"
              >
                {copiedCode ? 'Tersalin!' : 'Salin Kode'}
              </button>
            </div>
          </div>
        )}

        {banner.text && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-[14px] border-2 px-4 py-3 font-nunito text-sm font-extrabold ${
              banner.isError
                ? 'border-[#C23B2B] bg-[#FDECEC] text-[#B42318]'
                : 'border-[#237A45] bg-[#E8F7EE] text-[#237A45]'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner({ text: '', isError: false })}
              className="cursor-pointer text-xs underline"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Statistik Ringkas */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total Siswa', value: summary.totalStudents },
            { label: 'Total Soal', value: summary.totalQuestions },
            { label: 'Total Pengerjaan', value: summary.totalAttempts },
            { label: 'Rata-rata Akurasi', value: `${summary.overallAccuracyPercent}%` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-5 py-4 shadow-[0_5px_0_0_#DDD0B8]"
            >
              <p className="font-nunito text-xs font-extrabold text-[#595147]">{item.label}</p>
              <p className="mt-1 font-fredoka text-[30px] font-bold text-[#1D63B8]">{item.value}</p>
            </div>
          ))}
        </section>

        {/* Tab Navigasi */}
        <div className="grid w-full max-w-[600px] grid-cols-3 gap-1.5 rounded-[14px] border-2 border-[#DDD0B8] bg-[#F2E9D8] p-1">
          {[
            { id: 'students', label: 'Data Siswa' },
            { id: 'questions', label: 'Bank Soal' },
            { id: 'analytics', label: 'Statistik Soal' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer rounded-[10px] px-3 py-2.5 font-nunito text-xs font-extrabold sm:text-sm ${
                activeTab === tab.id
                  ? 'border-2 border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E] shadow-[0_2px_0_0_#DDD0B8]'
                  : 'text-[#595147]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-8 text-center shadow-[0_5px_0_0_#DDD0B8]">
            <p className="font-fredoka text-lg font-bold text-[#1D63B8]">Memuat data...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: DATA SISWA & RANKING */}
            {activeTab === 'students' && (
              <section className="flex flex-col gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] sm:p-[26px]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-fredoka text-xl font-bold text-[#24201C]">
                      Hasil &amp; Peringkat Siswa
                    </h2>
                    {!isGuest && (
                      <p className="mt-0.5 font-nunito text-xs font-bold text-[#7A6E5D]">
                        Menampilkan khusus siswa yang terhubung ke akun Anda.
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddStudent((v) => !v)}
                      className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-[#1D63B8] px-3.5 py-2 font-nunito text-xs font-extrabold text-white"
                    >
                      {showAddStudent ? 'Tutup Form' : '+ Tambah Siswa'}
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2 font-nunito text-xs font-extrabold text-[#24201C] shadow-[0_2px_0_0_#DDD0B8]"
                    >
                      Unduh CSV
                    </button>
                  </div>
                </div>

                {/* Form Tambah Siswa */}
                {showAddStudent && (
                  <form
                    onSubmit={handleAddStudent}
                    className="grid grid-cols-1 gap-3 rounded-[16px] border-2 border-[#1D63B8] bg-[#E6F1FC] p-4 sm:grid-cols-2 lg:grid-cols-5"
                  >
                    <input
                      type="text"
                      placeholder="Nama siswa"
                      value={newStudent.name}
                      onChange={(e) => setNewStudent((p) => ({ ...p, name: e.target.value }))}
                      className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-semibold"
                    />
                    <input
                      type="text"
                      placeholder="Username"
                      value={newStudent.username}
                      onChange={(e) => setNewStudent((p) => ({ ...p, username: e.target.value }))}
                      className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-semibold"
                    />
                    <input
                      type="text"
                      placeholder="Password (default: password123)"
                      autoComplete="off"
                      value={newStudent.password}
                      onChange={(e) => setNewStudent((p) => ({ ...p, password: e.target.value }))}
                      className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-semibold"
                    />
                    <select
                      value={newStudent.className}
                      onChange={(e) => setNewStudent((p) => ({ ...p, className: e.target.value }))}
                      className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-bold"
                    >
                      <option value="4A">Kelas 4A</option>
                      <option value="4B">Kelas 4B</option>
                      <option value="4C">Kelas 4C</option>
                    </select>
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-[#1D63B8] px-4 py-2 font-nunito text-sm font-extrabold text-white sm:col-span-2 lg:col-span-1"
                    >
                      Simpan Siswa
                    </button>
                  </form>
                )}

                {/* Filter & Search */}
                <div className="flex flex-wrap gap-2.5">
                  <input
                    type="search"
                    placeholder="Cari nama atau username..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="min-w-[200px] flex-1 rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2 font-nunito text-sm font-semibold"
                  />
                  <select
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-extrabold"
                  >
                    <option value="">Semua Kelas</option>
                    <option value="4A">Kelas 4A</option>
                    <option value="4B">Kelas 4B</option>
                    <option value="4C">Kelas 4C</option>
                  </select>
                </div>

                {filteredStudents.length === 0 ? (
                  <p className="rounded-xl bg-[#F2E9D8] p-4 text-center font-nunito text-sm font-bold text-[#595147]">
                    Tidak ada data siswa yang cocok.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {filteredStudents.map((st, idx) => (
                      <div
                        key={st.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border-2 border-[#DDD0B8] bg-[#F2E9D8] px-4 py-3.5"
                      >
                        <div>
                          <p className="font-nunito text-[15px] font-extrabold text-[#24201C]">
                            #{idx + 1} {st.name} ({st.className}){' '}
                            <span className="text-xs font-bold text-[#595147]">@{st.username}</span>
                          </p>
                          <p className="mt-1 font-nunito text-xs font-bold text-[#595147]">
                            Skor: {st.totalScore || 0} poin · Benar: {st.solvedQuestionsCount || 0}/
                            {st.totalAttempts || 0} ({st.accuracyPercent || 0}%) · Status:{' '}
                            {st.isLocked || st.totalAttempts > 0 ? 'Sudah mengerjakan' : 'Belum mengerjakan'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={!st.isLocked && !(st.totalAttempts > 0)}
                            onClick={() => handleResetStudent(st)}
                            className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2 font-nunito text-xs font-extrabold text-[#24201C] shadow-[0_2px_0_0_#DDD0B8] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Reset 1×
                          </button>

                          {confirmDeleteStudentId === st.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDeleteStudent(st.id)}
                                className="cursor-pointer rounded-xl border-2 border-[#C23B2B] bg-[#C23B2B] px-3 py-2 font-nunito text-xs font-extrabold text-white"
                              >
                                Ya, Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteStudentId(null)}
                                className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-xs font-extrabold"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteStudentId(st.id)}
                              className="cursor-pointer rounded-xl border-2 border-[#C23B2B] bg-[#FDECEC] px-3 py-2 font-nunito text-xs font-extrabold text-[#B42318]"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* TAB 2: KELOLA SOAL */}
            {activeTab === 'questions' && (
              <div className="flex flex-col gap-5">
                <section className="flex flex-col gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] sm:p-[26px]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-fredoka text-xl font-bold text-[#24201C]">
                      Daftar Soal ({filteredQuestions.length})
                    </h2>

                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'lvl-1', label: 'Level 1 (Mudah)' },
                        { id: 'lvl-2', label: 'Level 2 (Sedang)' },
                        { id: 'lvl-3', label: 'Level 3 (Sulit)' },
                        { id: '', label: 'Semua' },
                      ].map((lvl) => (
                        <button
                          key={lvl.id || 'all'}
                          type="button"
                          onClick={() => setQuestionLevelFilter(lvl.id)}
                          className={`cursor-pointer rounded-xl border-2 px-3 py-1.5 font-nunito text-xs font-extrabold ${
                            questionLevelFilter === lvl.id
                              ? 'border-[#12417A] bg-[#1D63B8] text-white'
                              : 'border-[#DDD0B8] bg-[#F2E9D8] text-[#595147]'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    {filteredQuestions.map((q, idx) => {
                      const canEditQuestion = isGuest || Boolean(q.canManage);
                      return (
                        <div
                          key={q.id}
                          className="rounded-[14px] border-2 border-[#DDD0B8] bg-[#F2E9D8] p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex flex-wrap items-center gap-2">
                                {!isGuest && (
                                  <span
                                    className={`rounded-md border px-2 py-0.5 font-nunito text-[11px] font-extrabold ${
                                      canEditQuestion
                                        ? 'border-[#237A45] bg-[#E8F7EE] text-[#237A45]'
                                        : 'border-[#DDD0B8] bg-[#FFFDF8] text-[#595147]'
                                    }`}
                                  >
                                    {canEditQuestion ? 'Soal Saya' : 'Soal Bawaan'}
                                  </span>
                                )}
                              </div>
                              <p className="font-nunito text-sm font-extrabold text-[#144B8E]">
                                #{idx + 1} ({q.levelId.toUpperCase()} · {q.points} poin) —{' '}
                                {q.instruction || q.targetEquation}
                              </p>
                            </div>
                            {canEditQuestion && (
                              <div className="flex shrink-0 gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEditQuestion(q)}
                                  className="cursor-pointer rounded-lg border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-1.5 font-nunito text-xs font-extrabold"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteQuestion(q.id)}
                                  className="cursor-pointer rounded-lg border-2 border-[#C23B2B] bg-[#FDECEC] px-3 py-1.5 font-nunito text-xs font-extrabold text-[#B42318]"
                                >
                                  Hapus
                                </button>
                              </div>
                            )}
                          </div>

                        <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          {(q.cards || []).map((c) => (
                            <p
                              key={c.id}
                              className="rounded-lg bg-[#FFFDF8] px-2.5 py-1.5 font-nunito text-xs font-bold text-[#24201C]"
                            >
                              <span className="text-[#1D63B8]">{c.id}.</span> {c.text}
                            </p>
                          ))}
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {(q.validAnswers || []).map((seq, kIdx) => (
                            <span
                              key={kIdx}
                              className="rounded-lg border border-[#237A45] bg-[#E8F7EE] px-2.5 py-1 font-nunito text-xs font-extrabold text-[#237A45]"
                            >
                              Kunci {kIdx + 1}: {seq.join(' → ')}
                            </span>
                          ))}
                        </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Form Tambah / Edit Soal Lengkap (6 Kartu + Multi-Kunci) */}
                <form
                  onSubmit={handleSaveQuestion}
                  className="flex flex-col gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] sm:p-[26px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-fredoka text-xl font-bold text-[#144B8E]">
                      {editingQuestionId ? 'Edit Soal' : 'Tambah Soal Baru'}
                    </h2>
                    {editingQuestionId && (
                      <button
                        type="button"
                        onClick={resetQuestionForm}
                        className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-1.5 font-nunito text-xs font-extrabold"
                      >
                        Batal Edit
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <label className="flex flex-col gap-1 font-nunito text-sm font-extrabold text-[#24201C]">
                      Level
                      <select
                        value={qForm.levelId}
                        onChange={(e) => setQForm((p) => ({ ...p, levelId: e.target.value }))}
                        className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2.5 font-bold"
                      >
                        <option value="lvl-1">Level 1 (Mudah · 100 poin)</option>
                        <option value="lvl-2">Level 2 (Sedang · 150 poin)</option>
                        <option value="lvl-3">Level 3 (Sulit · 200 poin)</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-1 font-nunito text-sm font-extrabold text-[#24201C] sm:col-span-3">
                      Pertanyaan / Soal
                      <input
                        type="text"
                        value={qForm.instruction}
                        onChange={(e) => setQForm((p) => ({ ...p, instruction: e.target.value }))}
                        className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-semibold"
                      />
                    </label>
                  </div>

                  <div>
                    <p className="mb-2 font-nunito text-sm font-extrabold text-[#24201C]">
                      Kartu Kalimat (A–F)
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {CARD_IDS.map((cid) => (
                        <label
                          key={cid}
                          className="flex flex-col gap-1 font-nunito text-xs font-extrabold text-[#595147]"
                        >
                          Kartu {cid}
                          <input
                            type="text"
                            value={qForm.cards[cid]}
                            onChange={(e) =>
                              setQForm((p) => ({
                                ...p,
                                cards: { ...p.cards, [cid]: e.target.value },
                              }))
                            }
                            placeholder={`Isi kalimat kartu ${cid}...`}
                            className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2.5 text-sm font-semibold text-[#24201C]"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Multi-Answer Builder */}
                  <div className="rounded-[16px] border-2 border-[#1D63B8] bg-[#E6F1FC] p-4">
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <p className="font-nunito text-sm font-extrabold text-[#144B8E]">
                        Kunci Jawaban
                      </p>
                      <button
                        type="button"
                        onClick={addAlternativeKey}
                        className="cursor-pointer rounded-lg border border-[#144B8E] bg-[#FFFDF8] px-3 py-1 font-nunito text-xs font-extrabold text-[#144B8E]"
                      >
                        + Tambah Alternatif
                      </button>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {qForm.validAnswers.map((seq, kIdx) => (
                        <div key={kIdx} className="flex flex-wrap items-center gap-2">
                          <span className="font-nunito text-xs font-extrabold text-[#144B8E]">
                            Kunci {kIdx + 1}:
                          </span>
                          {[0, 1, 2].map((stepIdx) => (
                            <select
                              key={stepIdx}
                              value={seq[stepIdx]}
                              onChange={(e) => updateAnswerKeyCell(kIdx, stepIdx, e.target.value)}
                              className="rounded-lg border-2 border-[#7A6E5D] bg-[#FFFDF8] px-2.5 py-1.5 font-nunito text-xs font-extrabold"
                            >
                              {CARD_IDS.map((cid) => (
                                <option key={cid} value={cid}>
                                  Kartu {cid}
                                </option>
                              ))}
                            </select>
                          ))}
                          {qForm.validAnswers.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeAlternativeKey(kIdx)}
                              className="cursor-pointer rounded-lg border border-[#C23B2B] bg-[#FDECEC] px-2.5 py-1 font-nunito text-xs font-extrabold text-[#B42318]"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <label className="flex flex-col gap-1 font-nunito text-sm font-extrabold text-[#24201C]">
                    Catatan / Penjelasan (Opsional)
                    <input
                      type="text"
                      value={qForm.explanation}
                      onChange={(e) => setQForm((p) => ({ ...p, explanation: e.target.value }))}
                      className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-semibold"
                    />
                  </label>

                  <button
                    type="submit"
                    className="w-fit cursor-pointer rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 font-nunito text-[15px] font-extrabold text-white shadow-[0_4px_0_0_#12417A]"
                  >
                    {editingQuestionId ? 'Simpan Perubahan Soal' : 'Simpan Soal Baru'}
                  </button>
                </form>
              </div>
            )}

            {/* TAB 3: ANALITIK SOAL */}
            {activeTab === 'analytics' && (
              <section className="flex flex-col gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] sm:p-[26px]">
                <h2 className="font-fredoka text-xl font-bold text-[#24201C]">
                  Statistik Jawaban per Soal
                </h2>

                <select
                  value={selectedStatQId}
                  onChange={(e) => setSelectedStatQId(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-sm font-bold"
                >
                  {questions.map((q, idx) => (
                    <option key={q.id} value={q.id}>
                      {idx + 1}. [{q.levelId.toUpperCase()}] {q.instruction || q.targetEquation}
                    </option>
                  ))}
                </select>

                {loadingStats ? (
                  <p className="font-nunito text-sm font-bold text-[#595147]">Memuat statistik...</p>
                ) : questionStats ? (
                  <div className="flex flex-col gap-4 rounded-[16px] border-2 border-[#DDD0B8] bg-[#F2E9D8] p-4">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-xl bg-[#FFFDF8] p-3">
                        <p className="font-nunito text-xs font-bold text-[#595147]">Total Percobaan</p>
                        <p className="font-fredoka text-2xl font-bold text-[#24201C]">
                          {questionStats.totalAttempts}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FFFDF8] p-3">
                        <p className="font-nunito text-xs font-bold text-[#595147]">Jawaban Benar</p>
                        <p className="font-fredoka text-2xl font-bold text-[#237A45]">
                          {questionStats.correctAttempts}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FFFDF8] p-3">
                        <p className="font-nunito text-xs font-bold text-[#595147]">Akurasi</p>
                        <p className="font-fredoka text-2xl font-bold text-[#1D63B8]">
                          {questionStats.accuracyPercent}%
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <p className="font-nunito text-sm font-extrabold text-[#24201C]">
                        Pilihan Jawaban Benar Siswa:
                      </p>
                      {(questionStats.answerDistribution || []).map((item) => {
                        const pct =
                          questionStats.correctAttempts > 0
                            ? Math.round((item.timesChosen / questionStats.correctAttempts) * 100)
                            : 0;
                        return (
                          <div key={item.answerIndex} className="rounded-xl bg-[#FFFDF8] p-3">
                            <div className="mb-1 flex justify-between font-nunito text-xs font-extrabold">
                              <span>
                                Kunci #{item.answerIndex + 1}: {(item.sequence || []).join(' → ')}
                              </span>
                              <span className="text-[#1D63B8]">
                                {item.timesChosen} siswa ({pct}%)
                              </span>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-[#E6F1FC]">
                              <div
                                className="h-full rounded-full bg-[#1D63B8]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="font-nunito text-sm font-bold text-[#595147]">
                    Statistik soal tidak tersedia.
                  </p>
                )}
              </section>
            )}
          </>
        )}
      </section>
    </NotebookLayout>
  );
}
