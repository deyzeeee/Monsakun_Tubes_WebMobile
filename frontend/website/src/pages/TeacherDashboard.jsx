
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const initialStudents = [
  {
    id: 1,
    name: "Nadia Putri",
    className: "4A",
    score: 500,
    correct: 5,
    total: 5,
    locked: true,
  },
  {
    id: 2,
    name: "Andi Pratama",
    className: "4A",
    score: 400,
    correct: 4,
    total: 5,
    locked: true,
  },
];

const initialQuestions = [
  {
    id: 1,
    equation: "6 + 4 = ?",
    cards: [
      "Rina punya 6 buku.",
      "Rina mendapatkan 4 buku lagi.",
      "Rina sekarang punya 10 buku.",
      "Rina meminjamkan 4 buku.",
    ],
  },
];

export default function TeacherDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState(initialStudents);
  const [questions, setQuestions] = useState(initialQuestions);
  const [soundOn, setSoundOn] = useState(true);

  const [equation, setEquation] = useState("");
  const [card1, setCard1] = useState("");
  const [card4, setCard4] = useState("");

  const totalScore = students.reduce(
    (sum, student) => sum + student.score,
    0
  );

  const averageScore = students.length
    ? Math.round(totalScore / students.length)
    : 0;

  function resetStudent(id) {
    setStudents((previous) =>
      previous.map((student) =>
        student.id === id
          ? { ...student, locked: false, score: 0, correct: 0 }
          : student
      )
    );
  }

  function resetAllStudents() {
    const confirmed = window.confirm(
      "Yakin ingin mereset akses semua siswa?"
    );

    if (!confirmed) return;

    setStudents((previous) =>
      previous.map((student) => ({
        ...student,
        locked: false,
        score: 0,
        correct: 0,
      }))
    );
  }

  function addQuestion(event) {
    event.preventDefault();

    if (!equation.trim() || !card1.trim() || !card4.trim()) {
      alert("Isi semua kolom soal terlebih dahulu.");
      return;
    }

    const newQuestion = {
      id: Date.now(),
      equation: equation.trim(),
      cards: [
        card1.trim(),
        "Tambahkan kartu langkah kedua.",
        "Tambahkan kartu jawaban akhir.",
        card4.trim(),
      ],
    };

    setQuestions((previous) => [...previous, newQuestion]);

    setEquation("");
    setCard1("");
    setCard4("");

    alert("Soal berhasil ditambahkan!");
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FAF5EA] px-4 py-6 sm:px-6">
      {/* Dekorasi */}
      <div
        className="pointer-events-none absolute left-5 top-0 h-full border-l border-dashed border-red-300 opacity-60"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, #1D63B8 28px)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto flex w-full max-w-[1120px] flex-col gap-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border-2 border-[#24201C] bg-[#F5B82E] text-xl font-bold text-[#1D63B8]">
              M
            </div>

            <p className="font-fredoka text-2xl font-bold tracking-tight text-[#1D63B8] sm:text-[26px]">
              monsakun.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundOn(!soundOn)}
              className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8]"
            >
              {soundOn ? "🔊 Suara" : "🔇 Suara"}
            </button>

            <button
              onClick={() => navigate("/")}
              className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-4 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8]"
            >
              Keluar
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[940px] flex-col gap-5">
          {/* Judul */}
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-fredoka text-3xl font-bold text-[#24201C] sm:text-[34px]">
                Dashboard Guru
              </h1>

              <p className="mt-1 font-nunito text-sm font-bold text-[#595147]">
                Masuk sebagai Ibu Siti Rahma (contoh data awal)
              </p>
            </div>

            <span className="rounded-lg border border-[#1D63B8] bg-[#E6F1FC] px-3 py-1.5 font-nunito text-[13px] font-extrabold text-[#144B8E]">
              Admin
            </span>
          </section>

          {/* Statistik */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: "Total Siswa", value: students.length },
              { label: "Total Soal", value: questions.length },
              { label: "Rata-rata Skor", value: averageScore },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-[22px] py-[18px] shadow-[0_5px_0_0_#DDD0B8]"
              >
                <p className="font-nunito text-[13px] font-extrabold text-[#595147]">
                  {item.label}
                </p>

                <p className="font-fredoka text-[32px] font-bold text-[#1D63B8]">
                  {item.value}
                </p>
              </div>
            ))}
          </section>

          {/* Tab navigasi */}
          <div className="grid w-full max-w-[440px] grid-cols-2 gap-1.5 rounded-[14px] border-2 border-[#DDD0B8] bg-[#F2E9D8] p-1">
            <button
              onClick={() => setActiveTab("students")}
              className={`rounded-[10px] px-3 py-2.5 font-nunito text-sm font-extrabold ${
                activeTab === "students"
                  ? "border-2 border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E]"
                  : "text-[#595147]"
              }`}
            >
              Data Siswa & Ranking
            </button>

            <button
              onClick={() => setActiveTab("questions")}
              className={`rounded-[10px] px-3 py-2.5 font-nunito text-sm font-extrabold ${
                activeTab === "questions"
                  ? "border-2 border-[#7A6E5D] bg-[#FFFDF8] text-[#144B8E]"
                  : "text-[#595147]"
              }`}
            >
              Kelola Soal
            </button>
          </div>

          {/* TAB SISWA */}
          {activeTab === "students" && (
            <section className="flex flex-col gap-3.5 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] sm:p-[26px]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-fredoka text-xl font-bold text-[#24201C]">
                  Hasil & Peringkat Siswa
                </h2>

                <button
                  onClick={resetAllStudents}
                  className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-4 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8]"
                >
                  Reset Semua Akses
                </button>
              </div>

              {students.length === 0 ? (
                <p className="rounded-xl bg-[#F2E9D8] p-4 font-nunito text-sm text-[#595147]">
                  Belum ada data siswa.
                </p>
              ) : (
                students
                  .slice()
                  .sort((a, b) => b.score - a.score)
                  .map((student, index) => (
                    <div
                      key={student.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border-2 border-[#DDD0B8] bg-[#F2E9D8] px-4 py-3.5"
                    >
                      <div>
                        <p className="font-nunito text-[15px] font-extrabold text-[#24201C]">
                          #{index + 1} {student.name} ({student.className})
                        </p>

                        <p className="mt-1 font-nunito text-[13px] font-bold text-[#595147]">
                          Skor: {student.score} poin · Benar:{" "}
                          {student.correct}/{student.total} · Status:{" "}
                          {student.locked ? "Terkunci (1x)" : "Dapat mengerjakan"}
                        </p>
                      </div>

                      <button
                        onClick={() => resetStudent(student.id)}
                        disabled={!student.locked}
                        className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-4 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Reset 1x
                      </button>
                    </div>
                  ))
              )}
            </section>
          )}

          {/* TAB KELOLA SOAL */}
          {activeTab === "questions" && (
            <>
              <section className="flex flex-col gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] sm:p-[26px]">
                <h2 className="font-fredoka text-xl font-bold text-[#24201C]">
                  Daftar Soal
                </h2>

                {questions.map((question, index) => (
                  <div
                    key={question.id}
                    className="rounded-[14px] border-2 border-[#DDD0B8] bg-[#F2E9D8] p-4"
                  >
                    <p className="font-nunito font-extrabold text-[#144B8E]">
                      Soal {index + 1}: {question.equation}
                    </p>

                    <ul className="mt-2 list-inside list-disc space-y-1 font-nunito text-sm text-[#595147]">
                      {question.cards.map((card, cardIndex) => (
                        <li key={cardIndex}>{card}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>

              <form
                onSubmit={addQuestion}
                className="flex flex-col gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-5 shadow-[0_5px_0_0_#DDD0B8] sm:p-[26px]"
              >
                <h2 className="font-fredoka text-xl font-bold text-[#144B8E]">
                  Tambah Soal Baru
                </h2>

                <label className="flex flex-col gap-1.5 font-nunito text-sm font-extrabold text-[#24201C]">
                  Soal / Persamaan Target
                  <input
                    value={equation}
                    onChange={(event) => setEquation(event.target.value)}
                    placeholder="Contoh: 6 + 4 = ?"
                    className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-3 font-semibold outline-none focus:border-[#1D63B8]"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 font-nunito text-sm font-extrabold text-[#24201C]">
                    Kartu 1 (Langkah 1)
                    <input
                      value={card1}
                      onChange={(event) => setCard1(event.target.value)}
                      placeholder="Rina punya 6 buku."
                      className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-3 font-semibold outline-none focus:border-[#1D63B8]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 font-nunito text-sm font-extrabold text-[#24201C]">
                    Kartu 4 (Pengecoh)
                    <input
                      value={card4}
                      onChange={(event) => setCard4(event.target.value)}
                      placeholder="Rina meminjamkan 4 buku."
                      className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-3 font-semibold outline-none focus:border-[#1D63B8]"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-fit rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 font-nunito text-[15px] font-extrabold text-white shadow-[0_4px_0_0_#12417A]"
                >
                  Simpan Soal Baru
                </button>
              </form>
            </>
          )}
        </main>

        <footer className="pt-3 text-center font-nunito text-[13px] font-bold text-[#595147]">
          Monsakun • Latihan Soal Cerita Matematika SD
        </footer>
      </div>
    </div>
  );
}
