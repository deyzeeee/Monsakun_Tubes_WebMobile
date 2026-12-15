import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotebookLayout from '../components/NotebookLayout';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { api } from '../services/api';
import loginIllustration from '../assets/loginillustration.png';

function buildSchoolCodePreview(name) {
  const slug = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 24);
  return `${slug || 'SEKOLAH'}_MONSAKUN25`;
}

export default function Login() {
  const navigate = useNavigate();
  const { login, register, enterGuest, user, isAuthenticated } = useAuth();
  const { startChillBgm, playPlaceSfx } = useAudio();

  const [role, setRole] = useState('student');
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('4A');
  const [inviteCode, setInviteCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Multi-school & general registration state
  const [studentSchoolMode, setStudentSchoolMode] = useState('school'); // 'school' | 'general'
  const [teacherSchoolMode, setTeacherSchoolMode] = useState('create_school'); // 'create_school' | 'join_school'
  const [schoolName, setSchoolName] = useState('');
  const [schoolCodeInput, setSchoolCodeInput] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [lookupStatus, setLookupStatus] = useState({
    loading: false,
    school: null,
    teachers: [],
    error: '',
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [practiceRole, setPracticeRole] = useState(null);
  const [practiceName, setPracticeName] = useState('');
  const [practiceError, setPracticeError] = useState('');

  useEffect(() => {
    if (!practiceRole) return undefined;
    function handleEsc(event) {
      if (event.key === 'Escape') {
        setPracticeRole(null);
        setPracticeName('');
        setPracticeError('');
      }
    }
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [practiceRole]);

  function clearLookup() {
    setLookupStatus({ loading: false, school: null, teachers: [], error: '' });
    setSelectedTeacherId('');
  }

  function handleSchoolCodeChange(rawVal) {
    const upper = rawVal.toUpperCase();
    setSchoolCodeInput(upper);
    if (lookupStatus.school && lookupStatus.school.code !== upper.trim()) {
      clearLookup();
    } else if (lookupStatus.error) {
      setLookupStatus((prev) => ({ ...prev, error: '' }));
    }
  }

  async function verifySchoolCode(codeToCheck) {
    const clean = String(codeToCheck || '').trim().toUpperCase();
    if (!clean) {
      setLookupStatus({
        loading: false,
        school: null,
        teachers: [],
        error: 'Masukkan kode sekolah terlebih dahulu.',
      });
      setSelectedTeacherId('');
      return null;
    }

    setLookupStatus((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const res = await api.lookupSchool(clean);
      const foundSchool = res.data?.school || null;
      const foundTeachers = res.data?.teachers || [];
      setLookupStatus({
        loading: false,
        school: foundSchool,
        teachers: foundTeachers,
        error: '',
      });
      if (foundTeachers.length === 1) {
        setSelectedTeacherId(foundTeachers[0].id);
      } else {
        setSelectedTeacherId((prev) =>
          foundTeachers.some((t) => t.id === prev) ? prev : ''
        );
      }
      return { school: foundSchool, teachers: foundTeachers };
    } catch (err) {
      setLookupStatus({
        loading: false,
        school: null,
        teachers: [],
        error: err.message || 'Kode sekolah tidak ditemukan.',
      });
      setSelectedTeacherId('');
      return null;
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim() || !password) {
      setErrorMsg('Username dan password wajib diisi.');
      return;
    }
    if (mode === 'register' && fullName.trim().length < 2) {
      setErrorMsg('Nama minimal 2 karakter.');
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }

    if (mode === 'register' && role === 'teacher') {
      if (!inviteCode.trim()) {
        setErrorMsg('Kode undangan guru wajib diisi.');
        return;
      }
      if (teacherSchoolMode === 'create_school' && schoolName.trim().length < 3) {
        setErrorMsg('Nama sekolah minimal 3 karakter.');
        return;
      }
      if (teacherSchoolMode === 'join_school' && !schoolCodeInput.trim()) {
        setErrorMsg('Kode sekolah wajib diisi.');
        return;
      }
    }

    let registerExtras = {};
    if (mode === 'register') {
      if (role === 'teacher') {
        registerExtras = {
          schoolMode: teacherSchoolMode,
          schoolName: teacherSchoolMode === 'create_school' ? schoolName.trim() : '',
          schoolCode:
            teacherSchoolMode === 'join_school' ? schoolCodeInput.trim().toUpperCase() : '',
        };
      } else if (studentSchoolMode === 'general') {
        registerExtras = {
          schoolMode: 'general',
        };
      } else {
        const cleanCode = schoolCodeInput.trim().toUpperCase();
        if (!cleanCode) {
          setErrorMsg('Masukkan kode sekolah atau pilih Daftar Umum (Mandiri).');
          return;
        }

        let verified =
          lookupStatus.school && lookupStatus.school.code === cleanCode
            ? { school: lookupStatus.school, teachers: lookupStatus.teachers }
            : null;

        if (!verified) {
          verified = await verifySchoolCode(cleanCode);
          if (!verified) {
            return;
          }
          if (verified.teachers.length > 1) {
            setErrorMsg('Kode sekolah valid! Silakan pilih guru pembimbing Anda di atas.');
            return;
          }
        }

        if (!verified.teachers || verified.teachers.length === 0) {
          setErrorMsg('Sekolah ini belum memiliki guru terdaftar.');
          return;
        }

        const resolvedTeacherId =
          selectedTeacherId || (verified.teachers.length === 1 ? verified.teachers[0].id : '');
        if (!resolvedTeacherId) {
          setErrorMsg('Silakan pilih guru pembimbing Anda.');
          return;
        }

        registerExtras = {
          schoolMode: 'school',
          schoolCode: verified.school.code,
          teacherId: resolvedTeacherId,
          className,
        };
      }
    }

    setSubmitting(true);
    try {
      let loggedUser;
      if (mode === 'login') {
        loggedUser = await login({
          identifier: username.trim(),
          password,
          expectedRole: role,
        });
      } else {
        loggedUser = await register({
          name: fullName.trim(),
          username: username.trim(),
          password,
          role,
          className,
          inviteCode: inviteCode.trim(),
          ...registerExtras,
        });
      }

      setSuccessMsg(`Berhasil masuk sebagai ${loggedUser.name}!`);
      if (loggedUser.role === 'student') {
        startChillBgm();
        navigate('/student');
      } else {
        navigate('/teacher');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal masuk. Cek lagi username dan password.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleTraining(selectedRole) {
    setErrorMsg('');
    setPracticeRole(selectedRole);
    setPracticeName('');
    setPracticeError('');
  }

  function handleStartPractice(e) {
    e.preventDefault();
    const trimmed = practiceName.trim();
    if (trimmed.length < 2) {
      setPracticeError('Nama minimal 2 karakter.');
      return;
    }

    const guest = enterGuest(practiceRole, trimmed);
    setPracticeRole(null);
    setPracticeName('');
    setPracticeError('');
    playPlaceSfx();
    if (guest.role === 'student') {
      startChillBgm();
      navigate('/student');
    } else {
      navigate('/teacher');
    }
  }

  return (
    <NotebookLayout showLogout={false}>
      {isAuthenticated && user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border-2 border-[#1D63B8] bg-[#E6F1FC] px-4 py-3">
          <p className="font-nunito text-sm font-extrabold text-[#144B8E]">
            Masuk sebagai <span>{user.name}</span> (
            {user.isGuest
              ? `${user.role === 'teacher' ? 'Guru' : 'Siswa'} · Latihan`
              : user.role === 'teacher'
                ? `Guru · ${user.schoolName || 'Sekolah'}`
                : user.isGeneral
                  ? 'Siswa · Umum'
                  : `${user.schoolName || 'Sekolah'} · Kelas ${user.className}`}
            )
          </p>
          <button
            type="button"
            onClick={() => navigate(user.role === 'teacher' ? '/teacher' : '/student')}
            className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-[#1D63B8] px-4 py-2 font-nunito text-xs font-extrabold text-white"
          >
            Ke Dashboard
          </button>
        </div>
      )}

      {/* Login Card */}
      <section className="flex w-full flex-col items-center gap-6 overflow-hidden rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-4 shadow-[0_5px_0_0_#DDD0B8] sm:p-6 lg:flex-row lg:items-center lg:gap-9 lg:px-[42px] lg:py-9">
        {/* Ilustrasi Halaman Masuk */}
        <div className="flex w-full max-w-[380px] shrink-0 items-center justify-center rounded-[18px] border-2 border-[#DDD0B8] bg-[#FEF3D1] p-5 sm:p-6 lg:h-[430px] lg:w-[390px]">
          <img
            src={loginIllustration}
            alt="Ilustrasi Monsakun"
            className="max-h-[260px] w-auto object-contain drop-shadow-[0_6px_12px_rgba(36,32,28,0.12)] sm:max-h-[320px] lg:max-h-[370px]"
          />
        </div>

        {/* Form Content */}
        <div className="flex w-full min-w-0 flex-1 flex-col items-start">
          <div className="flex w-full flex-col items-start gap-3 pb-4">
            <h1 className="w-full font-fredoka text-3xl font-bold leading-[1.1] tracking-[-0.0167em] text-[#1D63B8] sm:text-4xl lg:text-5xl">
              Susun cerita,
              <br />
              temukan jawaban!
            </h1>
            <p className="w-full font-nunito text-sm font-semibold leading-[1.6] text-[#595147] sm:text-base">
              Latihan menyusun soal cerita matematika kelas 4 SD.
            </p>
          </div>

          {/* Pilihan Role: Siswa / Guru */}
          <div
            className="mb-3 grid w-full grid-cols-2 gap-1.5 rounded-[14px] border-2 border-[#DDD0B8] bg-[#F2E9D8] p-1"
            role="tablist"
            aria-label="Pilih peran"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              onClick={() => {
                setRole('student');
                setErrorMsg('');
                clearLookup();
              }}
              className={`cursor-pointer rounded-[10px] px-3 py-2 font-nunito text-sm font-extrabold transition ${
                role === 'student'
                  ? 'border-2 border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E] shadow-[0_2px_0_0_#DDD0B8]'
                  : 'text-[#595147]'
              }`}
            >
              Siswa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'teacher'}
              onClick={() => {
                setRole('teacher');
                setErrorMsg('');
                clearLookup();
              }}
              className={`cursor-pointer rounded-[10px] px-3 py-2 font-nunito text-sm font-extrabold transition ${
                role === 'teacher'
                  ? 'border-2 border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E] shadow-[0_2px_0_0_#DDD0B8]'
                  : 'text-[#595147]'
              }`}
            >
              Guru
            </button>
          </div>

          {/* Mode Toggle: Masuk / Daftar */}
          <div className="mb-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`cursor-pointer font-nunito text-sm font-extrabold ${
                mode === 'login'
                  ? 'text-[#144B8E] underline underline-offset-4'
                  : 'text-[#595147]'
              }`}
            >
              Masuk
            </button>
            <span className="font-nunito text-sm font-bold text-[#595147]">/</span>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`cursor-pointer font-nunito text-sm font-extrabold ${
                mode === 'register'
                  ? 'text-[#144B8E] underline underline-offset-4'
                  : 'text-[#595147]'
              }`}
            >
              Daftar Akun Baru
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex w-full flex-col items-start gap-3">
            {/* Sub-mode Sekolah / Umum saat Daftar */}
            {mode === 'register' && role === 'student' && (
              <div className="w-full rounded-[14px] border-2 border-[#DDD0B8] bg-[#FAF5EA] p-3">
                <div className="grid grid-cols-2 gap-1.5 rounded-[10px] border border-[#DDD0B8] bg-[#F2E9D8] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStudentSchoolMode('school');
                      setErrorMsg('');
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-nunito text-xs font-extrabold transition ${
                      studentSchoolMode === 'school'
                        ? 'border border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E]'
                        : 'text-[#595147]'
                    }`}
                  >
                    Pakai Kode Sekolah
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentSchoolMode('general');
                      setErrorMsg('');
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-nunito text-xs font-extrabold transition ${
                      studentSchoolMode === 'general'
                        ? 'border border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E]'
                        : 'text-[#595147]'
                    }`}
                  >
                    Daftar Umum (Mandiri)
                  </button>
                </div>

                {studentSchoolMode === 'school' ? (
                  <div className="mt-3 flex flex-col gap-2.5">
                    <div className="flex flex-col gap-[5px]">
                      <label htmlFor="studentSchoolCode" className="font-nunito text-xs font-extrabold text-[#24201C]">
                        Kode Sekolah dari Guru
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="studentSchoolCode"
                          type="text"
                          value={schoolCodeInput}
                          onChange={(e) => handleSchoolCodeChange(e.target.value)}
                          placeholder="Contoh: SDNUJICOBA_MONSAKUN25"
                          className="min-w-0 flex-1 rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-bold uppercase text-[#24201C] outline-none placeholder:normal-case placeholder:font-semibold placeholder:text-[#8E8579] focus:border-[#1D63B8]"
                        />
                        <button
                          type="button"
                          disabled={lookupStatus.loading}
                          onClick={() => verifySchoolCode(schoolCodeInput)}
                          className="shrink-0 cursor-pointer rounded-xl border-2 border-[#12417A] bg-[#1D63B8] px-3 py-2 font-nunito text-xs font-extrabold text-white disabled:opacity-60"
                        >
                          {lookupStatus.loading ? 'Cek...' : 'Cek Kode'}
                        </button>
                      </div>
                    </div>

                    {lookupStatus.error && (
                      <p className="font-nunito text-xs font-extrabold text-[#B42318]">
                        {lookupStatus.error}
                      </p>
                    )}

                    {lookupStatus.school && (
                      <div className="flex flex-col gap-2.5 rounded-xl border border-[#237A45] bg-[#E8F7EE] p-3">
                        <p className="font-nunito text-xs font-extrabold text-[#237A45]">
                          Sekolah terverifikasi: {lookupStatus.school.name}
                        </p>

                        {lookupStatus.teachers.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            <label htmlFor="teacherSelect" className="font-nunito text-xs font-extrabold text-[#24201C]">
                              Pilih Guru Pembimbing
                            </label>
                            <select
                              id="teacherSelect"
                              value={selectedTeacherId}
                              onChange={(e) => setSelectedTeacherId(e.target.value)}
                              className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-bold text-[#24201C] outline-none focus:border-[#1D63B8]"
                            >
                              {lookupStatus.teachers.length > 1 && (
                                <option value="">-- Pilih guru kamu --</option>
                              )}
                              {lookupStatus.teachers.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <p className="font-nunito text-xs font-extrabold text-[#B42318]">
                            Sekolah ini belum memiliki guru terdaftar.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="mt-2.5 font-nunito text-xs font-bold leading-relaxed text-[#595147]">
                    Akun Umum tidak terhubung ke sekolah uji coba mana pun. Soal bergilir dari bank soal guru &amp; skor direset otomatis tiap Senin pukul 00:00 WIB.
                  </p>
                )}
              </div>
            )}

            {mode === 'register' && role === 'teacher' && (
              <div className="w-full rounded-[14px] border-2 border-[#DDD0B8] bg-[#FAF5EA] p-3">
                <div className="grid grid-cols-2 gap-1.5 rounded-[10px] border border-[#DDD0B8] bg-[#F2E9D8] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setTeacherSchoolMode('create_school');
                      setErrorMsg('');
                      clearLookup();
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-nunito text-xs font-extrabold transition ${
                      teacherSchoolMode === 'create_school'
                        ? 'border border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E]'
                        : 'text-[#595147]'
                    }`}
                  >
                    Daftarkan Sekolah Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTeacherSchoolMode('join_school');
                      setErrorMsg('');
                      clearLookup();
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-nunito text-xs font-extrabold transition ${
                      teacherSchoolMode === 'join_school'
                        ? 'border border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E]'
                        : 'text-[#595147]'
                    }`}
                  >
                    Gabung Sekolah
                  </button>
                </div>

                {teacherSchoolMode === 'create_school' ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <label htmlFor="schoolName" className="font-nunito text-xs font-extrabold text-[#24201C]">
                      Nama Sekolah
                    </label>
                    <input
                      id="schoolName"
                      type="text"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder="Contoh: SDN Sukamaju 1"
                      className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-semibold text-[#24201C] outline-none placeholder:text-[#8E8579] focus:border-[#1D63B8]"
                    />
                    <div className="rounded-lg border border-[#1D63B8]/30 bg-[#E6F1FC] px-3 py-1.5 font-nunito text-xs font-bold text-[#144B8E]">
                      Pratinjau Kode Sekolah:{' '}
                      <span className="font-mono font-extrabold">
                        {buildSchoolCodePreview(schoolName)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-col gap-2">
                    <label htmlFor="teacherSchoolCode" className="font-nunito text-xs font-extrabold text-[#24201C]">
                      Kode Sekolah yang Sudah Terdaftar
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="teacherSchoolCode"
                        type="text"
                        value={schoolCodeInput}
                        onChange={(e) => handleSchoolCodeChange(e.target.value)}
                        placeholder="Contoh: SDNUJICOBA_MONSAKUN25"
                        className="min-w-0 flex-1 rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2 font-nunito text-sm font-bold uppercase text-[#24201C] outline-none placeholder:normal-case placeholder:font-semibold placeholder:text-[#8E8579] focus:border-[#1D63B8]"
                      />
                      <button
                        type="button"
                        disabled={lookupStatus.loading}
                        onClick={() => verifySchoolCode(schoolCodeInput)}
                        className="shrink-0 cursor-pointer rounded-xl border-2 border-[#12417A] bg-[#1D63B8] px-3 py-2 font-nunito text-xs font-extrabold text-white disabled:opacity-60"
                      >
                        {lookupStatus.loading ? 'Cek...' : 'Cek Kode'}
                      </button>
                    </div>
                    {lookupStatus.error && (
                      <p className="font-nunito text-xs font-extrabold text-[#B42318]">
                        {lookupStatus.error}
                      </p>
                    )}
                    {lookupStatus.school && (
                      <p className="rounded-lg border border-[#237A45] bg-[#E8F7EE] px-3 py-1.5 font-nunito text-xs font-extrabold text-[#237A45]">
                        Sekolah ditemukan: {lookupStatus.school.name}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {mode === 'register' && (
              <div className="flex w-full flex-col gap-3 sm:flex-row">
                <div className="flex flex-1 flex-col gap-[5px]">
                  <label htmlFor="fullName" className="font-nunito text-sm font-extrabold text-[#24201C]">
                    Nama Lengkap
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama lengkap"
                    autoComplete="name"
                    className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-[15px] font-semibold text-[#24201C] outline-none placeholder:text-[#8E8579] focus:border-[#1D63B8]"
                  />
                </div>

                {role === 'student' ? (
                  studentSchoolMode === 'school' && (
                    <div className="flex w-full flex-col gap-[5px] sm:w-36">
                      <label htmlFor="className" className="font-nunito text-sm font-extrabold text-[#24201C]">
                        Kelas
                      </label>
                      <select
                        id="className"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2.5 font-nunito text-[15px] font-bold text-[#24201C] outline-none focus:border-[#1D63B8]"
                      >
                        <option value="4A">Kelas 4A</option>
                        <option value="4B">Kelas 4B</option>
                        <option value="4C">Kelas 4C</option>
                      </select>
                    </div>
                  )
                ) : (
                  <div className="flex w-full flex-col gap-[5px] sm:w-48">
                    <label htmlFor="inviteCode" className="font-nunito text-sm font-extrabold text-[#24201C]">
                      Kode Undangan Guru
                    </label>
                    <input
                      id="inviteCode"
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Kode dari tim Monsakun"
                      className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-[15px] font-semibold text-[#24201C] outline-none placeholder:text-[#8E8579] focus:border-[#1D63B8]"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex w-full flex-col gap-[5px]">
              <label htmlFor="username" className="font-nunito text-sm font-extrabold text-[#24201C]">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={role === 'student' ? 'Masukkan username siswa' : 'Masukkan username guru'}
                autoComplete="username"
                className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-[15px] font-semibold text-[#24201C] outline-none placeholder:text-[#8E8579] focus:border-[#1D63B8]"
              />
            </div>

            <div className="flex w-full flex-col gap-[5px]">
              <label htmlFor="password" className="font-nunito text-sm font-extrabold text-[#24201C]">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-[15px] font-semibold text-[#24201C] outline-none placeholder:text-[#8E8579] focus:border-[#1D63B8]"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="w-full rounded-xl border border-[#C23B2B] bg-[#FDECEC] px-3.5 py-2.5 font-nunito text-xs font-extrabold text-[#B42318]"
              >
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="w-full rounded-xl border border-[#237A45] bg-[#E8F7EE] px-3.5 py-2.5 font-nunito text-xs font-extrabold text-[#237A45]">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="relative flex w-full cursor-pointer items-center justify-center rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 shadow-[0_4px_0_0_#12417A] transition hover:brightness-105 active:translate-y-1 active:shadow-none disabled:opacity-60"
            >
              <span className="font-nunito text-[15px] font-extrabold text-[#FFFDF8]">
                {submitting
                  ? 'Memproses...'
                  : mode === 'login'
                    ? `Masuk sebagai ${role === 'student' ? 'Siswa' : 'Guru'}`
                    : `Daftar sebagai ${role === 'student' ? 'Siswa' : 'Guru'}`}
              </span>
            </button>
          </form>

          {/* Divider Mode Latihan (Tanpa Daftar) */}
          <div className="flex w-full items-center gap-2.5 pt-4 pb-2.5">
            <div className="h-0.5 flex-1 bg-[#DDD0B8]" />
            <p className="shrink-0 text-center font-nunito text-xs font-extrabold text-[#595147]">
              atau coba langsung
            </p>
            <div className="h-0.5 flex-1 bg-[#DDD0B8]" />
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => handleTraining('student')}
              className="flex w-full cursor-pointer items-center justify-center rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none"
            >
              Coba sebagai Siswa
            </button>
            <button
              type="button"
              onClick={() => handleTraining('teacher')}
              className="flex w-full cursor-pointer items-center justify-center rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none"
            >
              Coba sebagai Guru
            </button>
          </div>
        </div>
      </section>

      {practiceRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24201C]/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="practice-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setPracticeRole(null);
              setPracticeName('');
              setPracticeError('');
            }
          }}
        >
          <form
            onSubmit={handleStartPractice}
            className="flex w-full max-w-[420px] flex-col gap-4 rounded-[22px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-6 shadow-[0_8px_0_0_#DDD0B8]"
          >
            <div>
              <span className="inline-block rounded-lg border border-[#F5B82E] bg-[#FEF3D1] px-2.5 py-1 font-nunito text-xs font-extrabold text-[#7A4F00]">
                Mode Latihan
              </span>
              <h2
                id="practice-modal-title"
                className="mt-2 font-fredoka text-2xl font-bold text-[#1D63B8]"
              >
                Coba sebagai {practiceRole === 'student' ? 'Siswa' : 'Guru'}
              </h2>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="practiceName" className="font-nunito text-sm font-extrabold text-[#24201C]">
                Masukkan Nama Kamu
              </label>
              <input
                id="practiceName"
                type="text"
                autoFocus
                maxLength={50}
                value={practiceName}
                onChange={(e) => {
                  setPracticeName(e.target.value);
                  if (practiceError) setPracticeError('');
                }}
                className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-[15px] font-semibold text-[#24201C] outline-none placeholder:text-[#8E8579] focus:border-[#1D63B8]"
              />
            </div>

            {practiceError && (
              <div
                role="alert"
                className="w-full rounded-xl border border-[#C23B2B] bg-[#FDECEC] px-3.5 py-2.5 font-nunito text-xs font-extrabold text-[#B42318]"
              >
                {practiceError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPracticeRole(null);
                  setPracticeName('');
                  setPracticeError('');
                }}
                className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-4 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none"
              >
                Batal
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-2.5 font-nunito text-sm font-extrabold text-[#FFFDF8] shadow-[0_4px_0_0_#12417A] transition hover:brightness-105 active:translate-y-1 active:shadow-none"
              >
                Mulai Latihan
              </button>
            </div>
          </form>
        </div>
      )}
    </NotebookLayout>
  );
}
