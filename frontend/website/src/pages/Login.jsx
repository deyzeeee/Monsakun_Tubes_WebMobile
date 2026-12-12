
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("student");
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [soundOn, setSoundOn] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      alert("Username dan password harus diisi.");
      return;
    }

    // Navigasi sementara, belum menggunakan autentikasi/database.
    navigate(role === "student" ? "/student" : "/teacher");
  };

  const handleTraining = (selectedRole) => {
    navigate(selectedRole === "student" ? "/student" : "/teacher");
  };

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center overflow-hidden bg-[#FAF5EA] px-4 pt-5 pb-8 sm:px-6 sm:pt-[22px]">

      {/* Background: garis merah di sisi kiri */}
      <svg
        className="pointer-events-none absolute left-[39px] top-0 hidden h-full opacity-[68%] sm:block"
        width="2"
        viewBox="0 0 2 855"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0.75 0V855"
          strokeWidth="1.5"
          strokeLinecap="round"
          stroke="#C23B2B"
          strokeOpacity="0.25"
        />
      </svg>

      {/* Background: garis-garis horizontal */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[19px] h-[812px] opacity-[56%]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(29,99,184,0.25) 28px, transparent 29px)",
        }}
      />

      {/* Main container */}
      <div className="relative z-10 flex w-full max-w-[1120px] flex-col items-start gap-[22px] px-0 sm:px-3 lg:px-7">

        {/* Header */}
        <header className="flex w-full items-center justify-between gap-3">

          {/* Logo */}
          <div className="flex w-fit items-center gap-2.5">
            <div className="relative h-[38px] w-[38px] shrink-0">
              <svg
                viewBox="0 0 26 28"
                className="absolute left-1 top-2 h-6 w-[22px]"
                fill="none"
              >
                <path
                  d="M16.0685 1.05924L6.16584 2.45097C2.88438 2.91215 0.598087 5.94616 1.05927 9.22762L2.72934 21.1108C3.19052 24.3923 6.22453 26.6786 9.50599 26.2174L19.4087 24.8257C22.6901 24.3645 24.9764 21.3305 24.5152 18.049L22.8452 6.16581C22.384 2.88435 19.35 0.598062 16.0685 1.05924Z"
                  fill="#F5B82E"
                  stroke="#24201C"
                  strokeWidth="2"
                />
              </svg>

              <svg
                viewBox="0 0 23 26"
                className="absolute left-[13px] top-1.5 h-6 w-[21px]"
                fill="none"
              >
                <path
                  d="M16 1H7C3.68629 1 1 3.68629 1 7V19C1 22.3137 3.68629 25 7 25H16C19.3137 25 22 22.3137 22 19V7C22 3.68629 19.3137 1 16 1Z"
                  fill="#1D63B8"
                  stroke="#24201C"
                  strokeWidth="2"
                />
              </svg>

              <svg
                viewBox="0 0 12 8"
                className="absolute left-[19px] top-[15px] h-[5px] w-[9px]"
                fill="none"
              >
                <path
                  d="M1.10001 1.09998H10.1M1.10001 6.09998H7.10001"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  stroke="#FFFDF8"
                />
              </svg>
            </div>

            <p className="w-fit font-fredoka text-[26px] font-bold tracking-[-0.0192em] text-[#1D63B8]">
              monsakun.
            </p>
          </div>

          {/* Sound button */}
          <button
            type="button"
            onClick={() => setSoundOn(!soundOn)}
            className="relative flex w-fit items-center justify-center gap-2 rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 text-nowrap shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
            >
              <path
                d="M11 5L6 9H3V15H6L11 19V5Z"
                stroke="#24201C"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {soundOn && (
                <>
                  <path
                    d="M15 9C16.5 10.5 16.5 13.5 15 15"
                    stroke="#24201C"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M18 6C21 9 21 15 18 18"
                    stroke="#24201C"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </>
              )}
            </svg>

            <span className="font-nunito text-sm font-extrabold text-[#24201C]">
              Suara
            </span>

            <span className="absolute bottom-[7px] left-[9px] h-1 w-[15px] opacity-70"
              style={{
                background:
                  "repeating-linear-gradient(110deg, #7A6E5D 0px, #7A6E5D 1px, transparent 1px, transparent 5px)",
              }}
            />
          </button>
        </header>

        {/* Login card */}
        <section className="flex w-full flex-col items-center gap-6 overflow-hidden rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-4 shadow-[0_5px_0_0_#DDD0B8] sm:p-6 lg:flex-row lg:items-center lg:gap-9 lg:px-[42px] lg:py-9">

          {/* Illustration placeholder */}
          <div className="flex w-full max-w-[420px] shrink-0 flex-col items-start rounded-[18px] border-2 border-[#DDD0B8] bg-[#FEF3D1] p-3 sm:p-4 lg:h-[420px] lg:w-[420px]">
            <div className="flex min-h-[260px] w-full flex-1 flex-col items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-[#7A6E5D] bg-[#F2E9D8] p-5 sm:min-h-[320px] lg:min-h-0">

              {/* Image placeholder icon */}
              <svg
                viewBox="0 0 30 30"
                className="h-[27px] w-[27px]"
                fill="none"
              >
                <path
                  d="M7.35001 1.34998H22.35C25.6637 1.34998 28.35 4.03627 28.35 7.34998V22.35C28.35 25.6637 25.6637 28.35 22.35 28.35H7.35001C4.0363 28.35 1.35001 25.6637 1.35001 22.35V7.34998C1.35001 4.03627 4.0363 1.34998 7.35001 1.34998Z"
                  strokeWidth="2.7"
                  stroke="#595147"
                />
                <path
                  d="M2.25 4.5C3.49264 4.5 4.5 3.49264 4.5 2.25C4.5 1.00736 3.49264 0 2.25 0C1.00736 0 0 1.00736 0 2.25C0 3.49264 1.00736 4.5 2.25 4.5Z"
                  fill="#595147"
                  transform="translate(10 10)"
                />
                <path
                  d="M25.35 8.84998L17.85 1.34998L1.35001 17.85"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="#595147"
                  transform="translate(0 7)"
                />
              </svg>

              <p className="text-center font-fredoka text-base font-bold text-[#24201C]">
                Aset Gambar Utama
              </p>

              <p className="w-full max-w-[300px] text-center font-nunito text-xs font-bold text-[#595147]">
                Taruh ilustrasi manual di frontend/assets/
              </p>
            </div>
          </div>

          {/* Login content */}
          <div className="flex w-full min-w-0 flex-1 flex-col items-start overflow-hidden">

            {/* Heading */}
            <div className="flex w-full flex-col items-start gap-3.5 pb-[22px]">
              <h1 className="w-full font-fredoka text-3xl font-bold leading-[1.1] tracking-[-0.0167em] text-[#1D63B8] sm:text-4xl lg:text-5xl">
                Susun cerita,
                <br />
                temukan jawaban!
              </h1>

              <p className="w-full font-nunito text-sm font-semibold leading-[1.6] text-[#595147] sm:text-base">
                Masuk sebagai siswa untuk menyusun kartu cerita matematika,
                atau sebagai guru untuk mengelola soal dan nilai kelas.
              </p>
            </div>

            {/* Role selector */}
            <div className="flex w-full items-start gap-1.5 rounded-[14px] border-2 border-[#DDD0B8] bg-[#F2E9D8] p-1">

              <button
                type="button"
                onClick={() => setRole("student")}
                className={`relative flex w-full items-center justify-center rounded-[10px] px-3.5 py-2.5 font-nunito text-sm font-extrabold transition ${
                  role === "student"
                    ? "border-2 border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E]"
                    : "border-2 border-transparent text-[#595147] hover:bg-[#FFFDF8]/50"
                }`}
              >
                Siswa
                {role === "student" && (
                  <span className="absolute bottom-[7px] left-[9px] h-1 w-[15px] opacity-80"
                    style={{
                      background:
                        "repeating-linear-gradient(110deg, #1D63B8 0px, #1D63B8 1px, transparent 1px, transparent 5px)",
                    }}
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => setRole("teacher")}
                className={`relative flex w-full items-center justify-center rounded-[10px] px-3.5 py-2.5 font-nunito text-sm font-extrabold transition ${
                  role === "teacher"
                    ? "border-2 border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E]"
                    : "border-2 border-transparent text-[#595147] hover:bg-[#FFFDF8]/50"
                }`}
              >
                Guru
                {role === "teacher" && (
                  <span className="absolute bottom-[7px] left-[9px] h-1 w-[15px] opacity-80"
                    style={{
                      background:
                        "repeating-linear-gradient(110deg, #1D63B8 0px, #1D63B8 1px, transparent 1px, transparent 5px)",
                    }}
                  />
                )}
              </button>
            </div>

            {/* Login / Register tabs */}
            <div className="flex w-full items-center gap-2.5 py-3.5">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`font-nunito text-sm font-extrabold ${
                  mode === "login"
                    ? "text-[#144B8E]"
                    : "text-[#595147]"
                }`}
              >
                Masuk
              </button>

              <span className="font-nunito text-sm font-bold text-[#595147]">
                /
              </span>

              <button
                type="button"
                onClick={() => setMode("register")}
                className={`font-nunito text-sm font-extrabold ${
                  mode === "register"
                    ? "text-[#144B8E]"
                    : "text-[#595147]"
                }`}
              >
                Daftar Akun Baru
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="flex w-full flex-col items-start gap-3"
            >
              {/* Username */}
              <div className="flex w-full flex-col items-start gap-[5px]">
                <label
                  htmlFor="username"
                  className="w-full font-nunito text-sm font-extrabold text-[#24201C]"
                >
                  Username
                </label>

                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: andi4a"
                  autoComplete="username"
                  className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-3 font-nunito text-[15px] font-semibold text-[#595147] outline-none placeholder:text-[#595147] focus:border-[#1D63B8]"
                />
              </div>

              {/* Password */}
              <div className="flex w-full flex-col items-start gap-[5px]">
                <label
                  htmlFor="password"
                  className="w-full font-nunito text-sm font-extrabold text-[#24201C]"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password..."
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  className="w-full rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-3 font-nunito text-[15px] font-semibold text-[#595147] outline-none placeholder:text-[#595147] focus:border-[#1D63B8]"
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="relative flex w-full items-center justify-center rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 text-nowrap shadow-[0_4px_0_0_#12417A] transition hover:brightness-105 active:translate-y-1 active:shadow-none"
              >
                <span className="font-nunito text-[15px] font-extrabold text-[#FFFDF8]">
                  {mode === "login"
                    ? `Masuk sebagai ${role === "student" ? "Siswa" : "Guru"}`
                    : `Daftar sebagai ${role === "student" ? "Siswa" : "Guru"}`}
                </span>

                <svg
                  viewBox="0 0 17 11"
                  className="absolute right-[13px] top-[7px] h-2.5 w-4"
                  fill="none"
                >
                  <path
                    d="M13.0739 1.625H16.0739M14.5739 0.625V3.625M0.0738525 5.625C2.87385 5.29167 4.54052 3.625 5.07385 0.625C5.60719 3.55833 7.27385 5.225 10.0739 5.625C7.34052 6.09167 5.67385 7.75833 5.07385 10.625C4.54052 7.625 2.87385 5.95833 0.0738525 5.625Z"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    stroke="#FFFDF8"
                  />
                </svg>
              </button>
            </form>

            {/* Divider */}
            <div className="flex w-full items-center gap-2.5 overflow-hidden pt-[18px] pb-3">
              <div className="h-0.5 flex-1 bg-[#DDD0B8]" />

              <p className="shrink-0 text-center font-nunito text-xs font-extrabold text-[#595147] sm:text-[13px]">
                atau coba langsung (mode latihan)
              </p>

              <div className="h-0.5 flex-1 bg-[#DDD0B8]" />
            </div>

            {/* Training buttons */}
            <div className="flex w-full flex-col gap-2.5 sm:flex-row">

              <button
                type="button"
                onClick={() => handleTraining("student")}
                className="relative flex w-full items-center justify-center rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-3 text-center shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none"
              >
                <span className="font-nunito text-sm font-extrabold text-[#24201C]">
                  Masuk Siswa (Latihan)
                </span>

                <span className="absolute right-[11px] top-[7px] h-[3px] w-3 opacity-70"
                  style={{
                    background:
                      "repeating-linear-gradient(110deg, #7A6E5D 0px, #7A6E5D 1px, transparent 1px, transparent 5px)",
                  }}
                />
              </button>

              <button
                type="button"
                onClick={() => handleTraining("teacher")}
                className="relative flex w-full items-center justify-center rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-3 text-center shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none"
              >
                <span className="font-nunito text-sm font-extrabold text-[#24201C]">
                  Masuk Guru (Latihan)
                </span>

                <span className="absolute right-[11px] top-[7px] h-[3px] w-3 opacity-70"
                  style={{
                    background:
                      "repeating-linear-gradient(110deg, #7A6E5D 0px, #7A6E5D 1px, transparent 1px, transparent 5px)",
                  }}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex w-full items-center justify-center gap-2 pt-3">
          <p className="text-center font-nunito text-[13px] font-bold text-[#595147]">
            Monsakun&nbsp; • &nbsp;Latihan Soal Cerita Matematika SD
          </p>
        </footer>
      </div>
    </main>
  );
}
