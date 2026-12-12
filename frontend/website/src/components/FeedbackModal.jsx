import { useState, useEffect } from 'react';

export default function FeedbackModal({
  open,
  isCorrect,
  scoreEarned = 0,
  feedbackMessage = '',
  correctAnswers = [],
  explanation = '',
  offlinePendingReveal = false,
  isLastQuestion = false,
  onContinue,
}) {
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);

  useEffect(() => {
    setShowCorrectAnswer(false);
  }, [open, feedbackMessage]);

  if (!open) return null;

  const primaryAnswer = Array.isArray(correctAnswers) && correctAnswers.length > 0 ? correctAnswers[0] : [];
  const alternatives = Array.isArray(correctAnswers) && correctAnswers.length > 1 ? correctAnswers.slice(1) : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#24201C]/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <section
        className={`animate-modal-pop max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[24px] border-2 p-6 text-center shadow-[0_8px_0_0_#DDD0B8] sm:p-7 ${
          isCorrect
            ? 'border-[#237A45] bg-[#F5FCF7]'
            : 'border-[#D97706] bg-[#FFFDF8]'
        }`}
      >
        {/* Slot kosong aset gambar manual (tanpa Gen-AI) */}
        <div
          className={`mx-auto mb-3 flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full border-2 border-dashed p-3 ${
            isCorrect
              ? 'border-[#237A45] bg-[#E8F7EE] text-[#237A45]'
              : 'border-[#D97706] bg-[#FEF3D1] text-[#9A5B00]'
          }`}
          aria-label={isCorrect ? 'Slot aset jawaban benar' : 'Slot aset jawaban salah'}
        >
          <span className="font-fredoka text-sm font-bold">
            {isCorrect ? 'Aset Benar' : 'Aset Salah'}
          </span>
          <span className="mt-0.5 font-nunito text-[11px] font-bold opacity-80">
            Manual Asset
          </span>
        </div>

        <h3
          id="feedback-modal-title"
          className={`font-fredoka text-2xl font-bold sm:text-[28px] ${
            isCorrect ? 'text-[#237A45]' : 'text-[#B45309]'
          }`}
        >
          {isCorrect ? 'Jawaban kamu benar!' : 'Jawaban kamu belum tepat!'}
        </h3>

        {isCorrect && (
          <p className="mt-1 font-nunito text-sm font-extrabold text-[#237A45]">
            +{scoreEarned} poin
          </p>
        )}

        <p className="mx-auto mt-2 max-w-[430px] font-nunito text-sm font-bold leading-relaxed text-[#595147]">
          {feedbackMessage}
        </p>

        {/* Tombol lihat jawaban benar (khusus saat jawaban salah) */}
        {!isCorrect && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowCorrectAnswer((prev) => !prev)}
              className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-4 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:bg-[#FEF3D1]"
            >
              {showCorrectAnswer ? 'Sembunyikan jawaban ↑' : 'Lihat jawaban benar ↓'}
            </button>

            {showCorrectAnswer && (
              <div className="mt-3.5 rounded-[16px] border-2 border-[#1D63B8] bg-[#E6F1FC] p-4 text-left">
                <h4 className="mb-2.5 font-fredoka text-base font-bold text-[#144B8E]">
                  Susunan jawaban yang benar
                </h4>

                {primaryAnswer.length > 0 ? (
                  <>
                    <ol className="space-y-2 pl-5 font-nunito text-sm font-extrabold text-[#24201C] list-decimal">
                      {primaryAnswer.map((text, idx) => (
                        <li
                          key={idx}
                          className="rounded-xl border border-[#B8D4F5] bg-[#FFFDF8] px-3 py-2 leading-snug"
                        >
                          {text}
                        </li>
                      ))}
                    </ol>

                    {alternatives.length > 0 && (
                      <div className="mt-3 border-t border-dashed border-[#8DBCEB] pt-2.5">
                        <p className="font-nunito text-xs font-extrabold text-[#144B8E]">
                          Alternatif susunan benar lainnya:
                        </p>
                        {alternatives.map((seq, idx) => (
                          <p
                            key={idx}
                            className="mt-1 font-nunito text-xs font-bold leading-relaxed text-[#24201C]"
                          >
                            • {seq.join(' → ')}
                          </p>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="font-nunito text-xs font-bold text-[#144B8E]">
                    {offlinePendingReveal
                      ? 'Kamu sedang offline. Jawabanmu sudah tersimpan aman — kunci jawaban lengkap dan skor resmi akan tampil otomatis setelah tersinkronisasi ke server.'
                      : 'Kunci jawaban tidak tersedia.'}
                  </p>
                )}

                {explanation && primaryAnswer.length > 0 && (
                  <p className="mt-2.5 font-nunito text-xs font-bold text-[#144B8E]">
                    💡 {explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-5">
          <button
            type="button"
            onClick={onContinue}
            className="w-full cursor-pointer rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 font-nunito text-[15px] font-extrabold text-white shadow-[0_4px_0_0_#12417A] transition hover:brightness-105 active:translate-y-1 active:shadow-none sm:w-auto sm:min-w-[200px]"
          >
            {isLastQuestion ? 'Lihat Hasil & Peringkat →' : 'Soal Berikutnya →'}
          </button>
        </div>
      </section>
    </div>
  );
}
