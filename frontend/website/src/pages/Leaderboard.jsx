
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const rankings = [
  { rank: 1, name: "Nadia Putri", className: "4A", score: 500 },
  { rank: 2, name: "Andi Pratama", className: "4A", score: 400 },
  { rank: 3, name: "Siswa Latihan", className: "4A", score: 300 },
];

const questionResults = [
  { question: "Soal 1", result: "Benar", score: 100 },
  { question: "Soal 2", result: "Benar", score: 100 },
  { question: "Soal 3", result: "Salah", score: 0 },
  { question: "Soal 4", result: "Benar", score: 100 },
  { question: "Soal 5", result: "Benar", score: 100 },
];

export default function Leaderboard() {
  const navigate = useNavigate();

  const [soundOn, setSoundOn] = useState(true);
  const [showSummary, setShowSummary] = useState(false);

  const totalScore = 400;
  const correctAnswers = 4;
  const totalQuestions = 5;

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#FAF5EA] px-4 py-[22px] md:px-7">

      {/* BACKGROUND DECORATION */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 top-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, transparent 27px, #1D63B8 28px)",
          backgroundSize: "100% 28px",
        }}
      />

      <div className="pointer-events-none absolute bottom-0 left-[39px] top-0 border-l border-[#C23B2B] opacity-30" />

      <div className="relative mx-auto flex w-full max-w-[1120px] flex-col gap-[22px]">

        {/* HEADER */}
        <header className="flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border-2 border-[#24201C] bg-[#1D63B8] text-xl font-bold text-white">
              m
            </div>

            <p className="font-fredoka text-[26px] font-bold tracking-tight text-[#1D63B8]">
              monsakun.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSoundOn(!soundOn)}
              className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-sm font-extrabold shadow-[0_3px_0_0_#DDD0B8]"
            >
              {soundOn ? "🔊 Suara" : "🔇 Suara"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-[18px] py-3 font-nunito text-sm font-extrabold shadow-[0_3px_0_0_#DDD0B8]"
            >
              Keluar
            </button>
          </div>
        </header>

        {/* RESULT CONTENT */}
        <section className="mx-auto flex w-full max-w-[880px] flex-col items-center gap-5">

          {/* TROPHY AND GREETING */}
          <div className="flex w-full flex-col items-center gap-2.5 text-center">

            <div className="flex h-[132px] w-[132px] flex-col items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-[#7A6E5D] bg-[#F2E9D8]">
              <span className="text-5xl" role="img" aria-label="Piala">
                🏆
              </span>

              <span className="font-fredoka text-base font-bold text-[#24201C]">
                Hebat!
              </span>
            </div>

            <h1 className="bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] bg-clip-text font-fredoka text-3xl font-bold text-transparent md:text-[44px]">
              Hebat, Andi Pratama!
            </h1>

            <p className="font-nunito text-[15px] font-bold text-[#595147]">
              Kamu sudah menyelesaikan semua soal cerita hari ini!
            </p>
          </div>

          {/* SCORE CARDS */}
          <div className="grid w-full max-w-[520px] grid-cols-2 gap-4">

            <div className="flex flex-col items-center gap-1 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-4 py-5 shadow-[0_5px_0_0_#DDD0B8]">
              <p className="font-nunito text-sm font-extrabold text-[#595147]">
                Skor Akhir
              </p>

              <p className="bg-gradient-to-r from-[#144B8E] to-[#4D90D4] bg-clip-text font-fredoka text-[38px] font-bold text-transparent">
                {totalScore}
              </p>

              <p className="font-nunito text-[13px] font-extrabold text-[#595147]">
                poin
              </p>
            </div>

            <div className="flex flex-col items-center gap-1 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-4 py-5 shadow-[0_5px_0_0_#DDD0B8]">
              <p className="font-nunito text-sm font-extrabold text-[#595147]">
                Jawaban Benar
              </p>

              <p className="bg-gradient-to-r from-[#144B8E] to-[#4D90D4] bg-clip-text font-fredoka text-[38px] font-bold text-transparent">
                {correctAnswers}/{totalQuestions}
              </p>

              <p className="font-nunito text-[13px] font-extrabold text-[#595147]">
                soal
              </p>
            </div>
          </div>

          {/* LEADERBOARD */}
          <div className="flex w-full flex-col gap-3.5 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-4 py-6 shadow-[0_5px_0_0_#DDD0B8] md:px-7">

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-fredoka text-xl font-bold text-[#24201C] md:text-[22px]">
                Papan Peringkat Kelas
              </h2>

              <span className="rounded-lg border border-[#1D63B8] bg-[#E6F1FC] px-[11px] py-[5px] font-nunito text-[13px] font-extrabold text-[#144B8E]">
                Lokal (Contoh)
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {rankings.map((student) => {
                const isCurrentStudent = student.name === "Andi Pratama";

                return (
                  <div
                    key={student.rank}
                    className={`flex items-center gap-3 overflow-hidden rounded-xl border-2 px-3.5 py-[11px] ${
                      isCurrentStudent
                        ? "border-[#1D63B8] bg-[#E6F1FC]"
                        : "border-[#DDD0B8] bg-[#F2E9D8]"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border-[1.5px] font-nunito text-sm font-extrabold ${
                        student.rank === 1
                          ? "border-[#24201C] bg-[#F5B82E] text-[#24201C]"
                          : "border-[#DDD0B8] bg-[#FFFDF8] text-[#24201C]"
                      }`}
                    >
                      {student.rank}
                    </div>

                    <p className="min-w-0 flex-1 truncate font-nunito text-sm font-extrabold text-[#24201C] md:text-[15px]">
                      {student.name} ({student.className})
                    </p>

                    <p className="shrink-0 font-nunito text-sm font-extrabold text-[#144B8E] md:text-[15px]">
                      {student.score} poin
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* OPTIONAL SUMMARY */}
          {showSummary && (
            <div className="w-full rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] md:p-7">
              <h2 className="mb-4 font-fredoka text-xl font-bold text-[#24201C]">
                Ringkasan Jawaban
              </h2>

              <div className="flex flex-col gap-3">
                {questionResults.map((item) => (
                  <div
                    key={item.question}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#F2E9D8] p-3"
                  >
                    <span className="font-nunito text-sm font-extrabold text-[#24201C]">
                      {item.question}
                    </span>

                    <span
                      className={`font-nunito text-sm font-extrabold ${
                        item.result === "Benar"
                          ? "text-[#237A45]"
                          : "text-[#C23B2B]"
                      }`}
                    >
                      {item.result} · {item.score} poin
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACTION BUTTONS */}
          <div className="flex w-full flex-wrap justify-center gap-3">

            <button
              type="button"
              onClick={() => setShowSummary(!showSummary)}
              className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-[18px] py-3 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8]"
            >
              {showSummary ? "Tutup Ringkasan" : "Lihat Ringkasan"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 font-nunito text-[15px] font-extrabold text-white shadow-[0_4px_0_0_#12417A]"
            >
              Kembali ke Halaman Masuk
            </button>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-3 text-center">
          <p className="font-nunito text-[13px] font-bold text-[#595147]">
            Monsakun • Latihan Soal Cerita Matematika SD
          </p>
        </footer>
      </div>
    </main>
  );
}
