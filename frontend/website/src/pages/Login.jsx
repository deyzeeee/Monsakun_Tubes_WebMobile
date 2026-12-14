import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotebookLayout from '../components/NotebookLayout';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import loginIllustration from '../assets/loginillustration.png';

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
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    if (mode === 'register' && role === 'teacher' && !inviteCode.trim()) {
      setErrorMsg('Kode undangan guru wajib diisi.');
      return;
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
    const guest = enterGuest(selectedRole);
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
            Masuk sebagai <span>{user.name}</span> ({user.role === 'teacher' ? 'Guru' : `Kelas ${user.className}`})
          </p>
          <button
            type="button"
            onClick={() => navigate(user.role === 'teacher' ? '/teacher' : '/student')}
            className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-[#1D63B8] px-4 py-2 font-nunito text-xs font-extrabold text-white"
          >
            Ke Dashboard →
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
                    placeholder={role === 'student' ? 'Contoh: Bima Sakti' : 'Contoh: Ibu Ani, S.Pd'}
                    autoComplete="name"
                    className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-[15px] font-semibold text-[#24201C] outline-none placeholder:text-[#8E8579] focus:border-[#1D63B8]"
                  />
                </div>

                {role === 'student' ? (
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
                      placeholder="Kode dari sekolah"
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
                placeholder={role === 'student' ? 'Contoh: andi4a' : 'Contoh: guru_sd'}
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

          {/* Info akun demo singkat untuk uji coba cepat */}
          <p className="mt-2.5 font-nunito text-[11px] font-bold text-[#7A6E5D]">
            Akun demo: Siswa <code className="rounded bg-[#F2E9D8] px-1">andi4a</code> /{' '}
            <code className="rounded bg-[#F2E9D8] px-1">password123</code> · Guru{' '}
            <code className="rounded bg-[#F2E9D8] px-1">guru_sd</code> /{' '}
            <code className="rounded bg-[#F2E9D8] px-1">monsakun123</code>
          </p>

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
    </NotebookLayout>
  );
}
