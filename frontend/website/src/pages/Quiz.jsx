
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const initialCards = [
  { id: 1, text: "Andi punya 7 apel." },
  { id: 2, text: "Budi meminta 3 apel." },
  { id: 3, text: "Andi sekarang punya 4 apel." },
  { id: 4, text: "Andi membeli 3 apel lagi." },
  { id: 5, text: "Andi punya 10 apel." },
  { id: 6, text: "Andi membagikan semua apel." },
];

const correctAnswer = [1, 2, 3];

export default function Quiz() {
  const navigate = useNavigate();

  const [cards, setCards] = useState(initialCards);
  const [slots, setSlots] = useState([null, null, null]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [checked, setChecked] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState("");

  const filledCount = slots.filter(Boolean).length;
  const progress = 20;

  function selectCard(card) {
    if (checked) return;

    setSelectedCard(card);
    setFeedback(`Kartu "${card.text}" dipilih. Sekarang ketuk kotak langkah.`);
  }

  function selectSlot(index) {
    if (checked) return;

    const newSlots = [...slots];

    // Jika kotak sudah berisi kartu, kosongkan kotak tersebut.
    if (newSlots[index]) {
      newSlots[index] = null;
      setSlots(newSlots);
      setFeedback("Kartu berhasil dihapus dari langkah.");
      return;
    }

    // Masukkan kartu yang sedang dipilih.
    if (selectedCard) {
      // Cegah satu kartu dipakai dua kali.
      const alreadyUsed = newSlots.some(
        (card) => card?.id === selectedCard.id
      );

      if (alreadyUsed) {
        setFeedback("Kartu ini sudah digunakan.");
        return;
      }

      newSlots[index] = selectedCard;
      setSlots(newSlots);
      setSelectedCard(null);
      setFeedback("Kartu berhasil dimasukkan.");
    }
  }

  function removeCard(cardId) {
    if (checked) return;

    setSlots(
      slots.map((card) => (card?.id === cardId ? null : card))
    );
  }

  function shuffleCards() {
    if (checked) return;

    const shuffled = [...cards].sort(() => Math.random() - 0.5);

    setCards(shuffled);
    setSlots([null, null, null]);
    setSelectedCard(null);
    setFeedback("Kartu berhasil diacak ulang.");
  }

  function checkAnswer() {
    if (filledCount !== 3) {
      setFeedback("Lengkapi ketiga langkah terlebih dahulu!");
      return;
    }

    const answer = slots.map((card) => card.id);
    const isCorrect = answer.every(
      (id, index) => id === correctAnswer[index]
    );

    setChecked(true);
    setFeedback(
      isCorrect
        ? "Hebat! Jawaban kamu benar. Kamu mendapatkan 100 poin!"
        : "Belum tepat. Perhatikan kembali urutan cerita dan coba lagi."
    );
  }

  function retryQuiz() {
    setSlots([null, null, null]);
    setSelectedCard(null);
    setChecked(false);
    setFeedback("Ayo coba lagi!");
  }

  function handleKeyDown(event) {
    if (event.key === "Backspace" && !checked) {
      const lastFilledIndex = slots.findLastIndex(Boolean);

      if (lastFilledIndex !== -1) {
        const newSlots = [...slots];
        newSlots[lastFilledIndex] = null;
        setSlots(newSlots);
      }
    }
  }

  return (
    <main
      className="min-h-screen w-full overflow-x-hidden bg-[#FAF5EA] px-4 py-6 md:px-7 md:py-[22px]"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-[22px]">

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

        {/* CONTENT */}
        <section className="mx-auto flex w-full max-w-[880px] flex-col gap-4">

          {/* STUDENT AND PROGRESS */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="rounded-[10px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-4 py-2 shadow-[0_3px_0_0_#DDD0B8]">
              <p className="font-nunito text-[15px] font-extrabold text-[#24201C]">
                Andi Pratama (4A)
              </p>
            </div>

            <div className="w-full max-w-60">
              <div className="mb-1.5 flex justify-between font-nunito text-[13px] font-extrabold text-[#595147]">
                <span>Soal 1/5</span>
                <span>{progress}%</span>
              </div>

              <div className="h-3 overflow-hidden rounded-full border-2 border-[#DDD0B8] bg-[#F2E9D8]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1D63B8] to-[#4D90D4]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* QUIZ CARD */}
          <div className="flex flex-col gap-4 overflow-hidden rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-4 shadow-[0_5px_0_0_#DDD0B8] md:p-8">

            {/* QUESTION */}
            <div className="flex flex-col gap-3 rounded-[14px] border-2 border-[#F5B82E] bg-[#FEF3D1] px-5 py-[18px]">
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-[#F5B82E] px-3 py-[5px] font-nunito text-sm font-extrabold text-[#24201C]">
                  Susun Cerita
                </span>

                <span className="font-nunito text-sm font-extrabold text-[#7A4F00]">
                  {checked && slots.every(
                    (card, index) => card?.id === correctAnswer[index]
                  ) ? "100 poin" : "0 poin"}
                </span>
              </div>

              <h1 className="font-fredoka text-[40px] font-bold text-[#24201C] md:text-[44px]">
                7 − 3 = ?
              </h1>
            </div>

            {/* INSTRUCTIONS */}
            <div className="rounded-[10px] border border-[#1D63B8] bg-[#E6F1FC] px-3 py-2">
              <p className="font-nunito text-sm font-bold text-[#144B8E]">
                {feedback ||
                  (selectedCard
                    ? `Kartu "${selectedCard.text}" dipilih. Sekarang ketuk kotak langkah 1, 2, atau 3.`
                    : "Pilih kartu cerita, kemudian ketuk kotak langkah untuk menyusunnya.")}
              </p>
            </div>

            {/* ANSWER SLOTS */}
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-nunito text-[15px] font-extrabold text-[#24201C]">
                Jawaban kamu
              </p>
              <p className="font-nunito text-[13px] font-bold text-[#595147]">
                (ketuk kartu lalu pilih kotak langkah)
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {slots.map((card, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => selectSlot(index)}
                  className={`flex min-h-[114px] flex-col items-center justify-center gap-2 rounded-[14px] border-2 p-3.5 ${
                    card
                      ? "border-[#1D63B8] bg-[#E6F1FC] shadow-[0_3px_0_0_#DDD0B8]"
                      : "border-dashed border-[#7A6E5D] bg-[#F2E9D8]"
                  }`}
                >
                  <span
                    className={`flex h-6 w-[26px] items-center justify-center rounded-[7px] font-nunito text-xs font-extrabold ${
                      card
                        ? "bg-[#1D63B8] text-white"
                        : "border border-[#DDD0B8] bg-[#FFFDF8] text-[#24201C]"
                    }`}
                  >
                    {index + 1}
                  </span>

                  <span className="text-center font-nunito text-sm font-extrabold text-[#24201C]">
                    {card ? card.text : `Langkah ${index + 1}`}
                  </span>
                </button>
              ))}
            </div>

            {/* AVAILABLE CARDS */}
            <p className="font-nunito text-[15px] font-extrabold text-[#24201C]">
              Pilih kartu cerita
            </p>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {cards.map((card) => {
                const used = slots.some(
                  (slot) => slot?.id === card.id
                );

                const selected = selectedCard?.id === card.id;

                return (
                  <button
                    type="button"
                    key={card.id}
                    disabled={used || checked}
                    onClick={() => selectCard(card)}
                    className={`relative flex min-h-[110px] items-center justify-center rounded-[14px] border-2 px-3.5 py-4 font-nunito text-sm font-extrabold transition ${
                      used
                        ? "cursor-not-allowed border-dashed border-[#DDD0B8] bg-[#F2E9D8] text-[#999084]"
                        : selected
                          ? "border-[#1D63B8] bg-[#E6F1FC] text-[#144B8E] shadow-[0_4px_0_0_#12417A]"
                          : "border-[#7A6E5D] bg-[#FFFDF8] text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] hover:bg-[#E6F1FC]"
                    }`}
                  >
                    {used ? "Sudah dipakai" : card.text}
                  </button>
                );
              })}
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1.5">
              <button
                type="button"
                onClick={shuffleCards}
                disabled={checked}
                className="rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-[18px] py-3 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] disabled:opacity-50"
              >
                Acak Ulang
              </button>

              {!checked ? (
                <button
                  type="button"
                  onClick={checkAnswer}
                  className="rounded-xl border-2 border-[#1D63B8] bg-[#1D63B8] px-5 py-3 font-nunito text-[15px] font-extrabold text-white shadow-[0_3px_0_0_#12417A]"
                >
                  Periksa Jawaban
                </button>
              ) : (
                <button
                  type="button"
                  onClick={retryQuiz}
                  className="rounded-xl border-2 border-[#1D63B8] bg-[#1D63B8] px-5 py-3 font-nunito text-[15px] font-extrabold text-white shadow-[0_3px_0_0_#12417A]"
                >
                  Coba Lagi
                </button>
              )}
            </div>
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
