import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import NotebookLayout from '../components/NotebookLayout';
import FeedbackModal from '../components/FeedbackModal';
import { useAuth } from '../context/AuthContext';
import { useAudio } from '../context/AudioContext';
import { api } from '../services/api';
import { safeStorage } from '../utils/storage';
import {
  createClientAttemptId,
  fetchAndCacheBundle,
  getCachedBundle,
  getOfflineQueue,
  getPracticeQuestions,
  gradeOffline,
  queueOfflineAttempt,
} from '../services/offlineSync';
import { getGuestQuestionsForLevel, recordGuestAttempt } from '../services/guestStore';

const DOUBLE_TAP_MS = 350;

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function Quiz() {
  const { levelId: paramLevelId } = useParams();
  const levelId = paramLevelId || 'lvl-1';
  const navigate = useNavigate();

  const { user, token, isGuest, setIsOnline, refreshPendingCount } = useAuth();
  const {
    startChillBgm,
    setPopupBgmDuck,
    playPlaceSfx,
    playRemoveSfx,
    playCorrectSfx,
    playWrongSfx,
  } = useAudio();

  const [loading, setLoading] = useState(true);
  const [levelQuestions, setLevelQuestions] = useState([]);
  const [totalInLevel, setTotalInLevel] = useState(10);
  const [alreadyDoneCount, setAlreadyDoneCount] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);

  const [cards, setCards] = useState([]);
  const [slots, setSlots] = useState([null, null, null]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [pulsedSlot, setPulsedSlot] = useState(-1);
  const [dragOverSlot, setDragOverSlot] = useState(-1);
  const [instructionHint, setInstructionHint] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [sessionScore, setSessionScore] = useState(0);
  const [sessionCorrectCount, setSessionCorrectCount] = useState(0);
  const [sessionReview, setSessionReview] = useState([]);

  const [modalState, setModalState] = useState({
    open: false,
    isCorrect: false,
    scoreEarned: 0,
    feedbackMessage: '',
    correctAnswers: [],
    explanation: '',
    offlinePendingReveal: false,
  });

  const lastTapRef = useRef({ index: -1, time: 0 });
  const questionStartRef = useRef(Date.now());
  const hintTimerRef = useRef(null);

  useEffect(() => {
    startChillBgm();
    return () => {
      clearTimeout(hintTimerRef.current);
      setPopupBgmDuck(false);
    };
  }, [startChillBgm, setPopupBgmDuck]);

  // Muat soal level terpilih (online atau offline bundle cache atau mode latihan)
  useEffect(() => {
    let active = true;

    async function loadQuestionsForLevel() {
      setLoading(true);
      let rawQuestions = [];

      if (isGuest) {
        rawQuestions = getGuestQuestionsForLevel(levelId);
      } else {
        try {
          const res = await api.getQuestions(token, { levelId, grade: 4 });
          if (!active) return;
          setIsOnline(true);
          rawQuestions = res.data?.questions || [];
          // Pastikan cache answerHashes juga tersedia di perangkat
          fetchAndCacheBundle(token, user?.id, false).catch(() => {});
        } catch {
          if (!active) return;
          setIsOnline(false);
          const cached = getCachedBundle(user?.id);
          if (cached && Array.isArray(cached.questions)) {
            rawQuestions = cached.questions.filter((q) => q.levelId === levelId);
          } else {
            rawQuestions = getPracticeQuestions().filter((q) => q.levelId === levelId);
          }
        }
      }

      if (!active) return;

      const queuedIds = new Set(
        !isGuest && user?.id ? getOfflineQueue(user.id).map((q) => q.questionId) : []
      );

      const totalCount = rawQuestions.length;
      const unanswered = rawQuestions.filter((q) => !q.isAttempted && !queuedIds.has(q.id));

      setTotalInLevel(totalCount);
      setAlreadyDoneCount(totalCount - unanswered.length);
      setLevelQuestions(unanswered);
      setCurrentIdx(0);
      setSessionScore(0);
      setSessionCorrectCount(0);
      setSessionReview([]);
      setLoading(false);
    }

    loadQuestionsForLevel();
    return () => {
      active = false;
    };
  }, [levelId, isGuest, token, user?.id, setIsOnline]);

  const currentQuestion = levelQuestions[currentIdx] || null;

  // Reset slot & acak urutan kartu tiap ganti soal
  useEffect(() => {
    if (!currentQuestion) return;
    setCards(shuffleArray(currentQuestion.cards || []));
    setSlots([null, null, null]);
    setSelectedCard(null);
    setPulsedSlot(-1);
    setInstructionHint('');
    lastTapRef.current = { index: -1, time: 0 };
    questionStartRef.current = Date.now();
  }, [currentQuestion]);

  const filledCount = useMemo(() => slots.filter(Boolean).length, [slots]);
  const displayQuestionNumber = alreadyDoneCount + currentIdx + 1;
  const progressPercent =
    totalInLevel > 0 ? Math.min(100, Math.round((displayQuestionNumber / totalInLevel) * 100)) : 0;

  function placeCardInSlot(card, slotIndex) {
    if (!card || modalState.open || submitting) return;
    setSlots((prev) => {
      const existingIdx = prev.findIndex((item) => item?.id === card.id);
      if (existingIdx === slotIndex) return prev;
      const next = [...prev];
      if (existingIdx !== -1) next[existingIdx] = null;
      next[slotIndex] = card;
      return next;
    });
    setSelectedCard(null);
    lastTapRef.current = { index: -1, time: 0 };
    setInstructionHint('');
    playPlaceSfx();
  }

  function moveSlotCard(fromIdx, toIdx) {
    if (fromIdx === toIdx || modalState.open || submitting) return;
    setSlots((prev) => {
      const card = prev[fromIdx];
      if (!card) return prev;
      const next = [...prev];
      next[fromIdx] = next[toIdx];
      next[toIdx] = card;
      return next;
    });
    setSelectedCard(null);
    lastTapRef.current = { index: -1, time: 0 };
    playPlaceSfx();
  }

  function removeSlotCard(slotIndex) {
    if (modalState.open || submitting) return;
    setSlots((prev) => {
      if (!prev[slotIndex]) return prev;
      const next = [...prev];
      next[slotIndex] = null;
      return next;
    });
    setSelectedCard(null);
    setPulsedSlot(-1);
    setInstructionHint('');
    playRemoveSfx();
  }

  function handleSelectCard(card) {
    if (modalState.open || submitting) return;
    setSelectedCard((prev) => (prev?.id === card.id ? null : card));
    lastTapRef.current = { index: -1, time: 0 };
    setInstructionHint('');
  }

  function handleSlotClick(slotIndex) {
    if (modalState.open || submitting) return;

    if (selectedCard) {
      placeCardInSlot(selectedCard, slotIndex);
      return;
    }

    if (!slots[slotIndex]) return;

    // Wajib DOUBLE TAP untuk menghapus kartu dari kotak jawaban
    const now = Date.now();
    if (
      lastTapRef.current.index === slotIndex &&
      now - lastTapRef.current.time <= DOUBLE_TAP_MS
    ) {
      lastTapRef.current = { index: -1, time: 0 };
      clearTimeout(hintTimerRef.current);
      removeSlotCard(slotIndex);
    } else {
      lastTapRef.current = { index: slotIndex, time: now };
      setPulsedSlot(slotIndex);
      setInstructionHint('Ketuk sekali lagi untuk melepas kartu.');
      clearTimeout(hintTimerRef.current);
      hintTimerRef.current = setTimeout(() => {
        setInstructionHint((curr) =>
          curr === 'Ketuk sekali lagi untuk melepas kartu.' ? '' : curr
        );
      }, 1800);
      setTimeout(() => {
        setPulsedSlot((curr) => (curr === slotIndex ? -1 : curr));
      }, 340);
    }
  }

  function handleShuffleReset() {
    if (modalState.open || submitting || !currentQuestion) return;
    setCards(shuffleArray(currentQuestion.cards || []));
    setSlots([null, null, null]);
    setSelectedCard(null);
    lastTapRef.current = { index: -1, time: 0 };
    setInstructionHint('');
  }

  function handleKeyDown(event) {
    if (event.key === 'Backspace' && !modalState.open && !submitting) {
      const lastFilledIndex = slots.findLastIndex(Boolean);
      if (lastFilledIndex !== -1) {
        removeSlotCard(lastFilledIndex);
      }
    }
  }

  async function handleCheckAnswer() {
    if (filledCount !== 3 || !currentQuestion || submitting) return;

    setSubmitting(true);
    const selectedCardIds = slots.map((c) => c.id);
    const durationSeconds = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
    const clientAttemptId = createClientAttemptId();

    let resultPayload = null;

    if (isGuest) {
      resultPayload = gradeOffline(currentQuestion, selectedCardIds);
      recordGuestAttempt({
        levelId,
        questionId: currentQuestion.id,
        selectedCardIds,
        isCorrect: Boolean(resultPayload?.isCorrect),
        matchedAnswerIndex: resultPayload?.matchedAnswerIndex ?? -1,
        scoreEarned: Number(resultPayload?.scoreEarned) || 0,
        durationSeconds,
        submittedAt: new Date().toISOString(),
      });
    } else {
      try {
        const res = await api.submitAttempt(token, {
          questionId: currentQuestion.id,
          selectedCardIds,
          durationSeconds,
          clientAttemptId,
        });
        setIsOnline(true);
        resultPayload = res.data;
        // Tandai juga di cache lokal
        const cached = getCachedBundle(user?.id);
        if (cached && Array.isArray(cached.questions)) {
          cached.questions = cached.questions.map((q) =>
            q.id === currentQuestion.id
              ? { ...q, isAttempted: true, isSolved: Boolean(res.data?.isCorrect) }
              : q
          );
          safeStorage.setJSON('monsakun_offline_bundle_v2', cached);
        }
      } catch (err) {
        if (err.status === 409) {
          // Soal sudah terkunci 1x di server
          setSubmitting(false);
          setModalState({
            open: true,
            isCorrect: false,
            scoreEarned: 0,
            feedbackMessage: err.message,
            correctAnswers: [],
            explanation: '',
            offlinePendingReveal: false,
          });
          return;
        }

        // Mode offline: nilai lokal memakai SHA-256 dari bundle & simpan ke antrean sync
        setIsOnline(false);
        const cached = getCachedBundle(user?.id);
        const questionWithHash =
          cached?.questions?.find((q) => q.id === currentQuestion.id) || currentQuestion;
        resultPayload = gradeOffline(questionWithHash, selectedCardIds);

        queueOfflineAttempt({
          userId: user.id,
          clientAttemptId,
          questionId: currentQuestion.id,
          selectedCardIds,
          durationSeconds,
          submittedAt: new Date().toISOString(),
          localIsCorrect: resultPayload.isCorrect,
          scoreEarned: resultPayload.scoreEarned,
        });
        refreshPendingCount(user.id);
      }
    }

    const isCorrect = Boolean(resultPayload?.isCorrect);
    const earned = Number(resultPayload?.scoreEarned) || 0;

    if (isCorrect) {
      playCorrectSfx();
      setSessionCorrectCount((c) => c + 1);
      setSessionScore((s) => s + earned);
    } else {
      playWrongSfx();
    }

    setSessionReview((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        questionNumber: displayQuestionNumber,
        prompt: currentQuestion.targetEquation || currentQuestion.instruction,
        isCorrect,
        scoreEarned: earned,
        submittedTexts: slots.map((c) => c.text),
        correctAnswers: resultPayload?.correctAnswers || [],
      },
    ]);

    setModalState({
      open: true,
      isCorrect,
      scoreEarned: earned,
      feedbackMessage: resultPayload?.feedback || '',
      correctAnswers: resultPayload?.correctAnswers || [],
      explanation: resultPayload?.explanation || '',
      offlinePendingReveal: Boolean(resultPayload?.offlinePendingReveal),
    });
    setSubmitting(false);
  }

  function handleContinueFromModal() {
    setPopupBgmDuck(false);
    setModalState((prev) => ({ ...prev, open: false }));

    const nextIdx = currentIdx + 1;
    if (nextIdx < levelQuestions.length) {
      setCurrentIdx(nextIdx);
    } else {
      navigate('/leaderboard', {
        state: {
          levelId,
          sessionSummary: {
            levelId,
            totalQuestions: sessionReview.length,
            correctCount: sessionCorrectCount,
            score: sessionScore,
            reviews: sessionReview,
          },
        },
      });
    }
  }

  return (
    <NotebookLayout
      playBgmOnUnmute
      extraNav={
        <button
          type="button"
          onClick={() => navigate('/student')}
          className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-3.5 py-2.5 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] transition hover:-translate-y-0.5"
        >
          ← Kembali
        </button>
      }
    >
      <section
        className="mx-auto flex w-full max-w-[880px] flex-col gap-4 outline-none"
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        {loading ? (
          <div className="rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-8 text-center shadow-[0_5px_0_0_#DDD0B8]">
            <p className="font-fredoka text-lg font-bold text-[#1D63B8]">Memuat soal...</p>
          </div>
        ) : !currentQuestion ? (
          <div className="flex flex-col items-center gap-4 rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-8 text-center shadow-[0_5px_0_0_#DDD0B8]">
            <h1 className="font-fredoka text-2xl font-bold text-[#1D63B8]">
              Level ini sudah selesai
            </h1>
            <p className="max-w-[460px] font-nunito text-sm font-bold text-[#595147]">
              Semua soal di level ini sudah kamu kerjakan.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/leaderboard')}
                className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 font-nunito text-sm font-extrabold text-white shadow-[0_4px_0_0_#12417A]"
              >
                Lihat Peringkat
              </button>
              <button
                type="button"
                onClick={() => navigate('/student')}
                className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-5 py-3 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8]"
              >
                ← Kembali
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Student & Progress */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="rounded-[10px] border-2 border-[#DDD0B8] bg-[#FFFDF8] px-4 py-2 shadow-[0_3px_0_0_#DDD0B8]">
                <p className="font-nunito text-[15px] font-extrabold text-[#24201C]">
                  {user?.name || 'Siswa'} {user?.className ? `(${user.className})` : ''}
                </p>
              </div>

              <div className="w-full max-w-60">
                <div className="mb-1.5 flex justify-between font-nunito text-[13px] font-extrabold text-[#595147]">
                  <span>
                    Soal {displayQuestionNumber}/{totalInLevel}
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full border-2 border-[#DDD0B8] bg-[#F2E9D8]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Quiz Card */}
            <div className="flex flex-col gap-4 overflow-hidden rounded-[20px] border-2 border-[#DDD0B8] bg-[#FFFDF8] p-4 shadow-[0_5px_0_0_#DDD0B8] md:p-8">
              {/* Target Equation / Question */}
              <div className="flex flex-col gap-2.5 rounded-[14px] border-2 border-[#F5B82E] bg-[#FEF3D1] px-5 py-[18px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-[#F5B82E] px-3 py-[5px] font-nunito text-xs font-extrabold text-[#24201C]">
                      Level {levelId.replace('lvl-', '')}
                    </span>
                    {currentQuestion.totalValidAnswers > 1 && (
                      <span className="rounded-lg border border-[#1D63B8] bg-[#E6F1FC] px-2.5 py-1 font-nunito text-xs font-extrabold text-[#144B8E]">
                        {currentQuestion.totalValidAnswers} cara benar
                      </span>
                    )}
                  </div>
                  <span className="font-nunito text-sm font-extrabold text-[#7A4F00]">
                    ⭐ {sessionScore} poin
                  </span>
                </div>

                <h1 className="font-fredoka text-2xl font-bold leading-snug text-[#24201C] md:text-[32px]">
                  {currentQuestion.instruction || currentQuestion.targetEquation}
                </h1>
              </div>

              {/* Dynamic Instruction Bar */}
              {(instructionHint || selectedCard) && (
                <div className="rounded-[10px] border border-[#1D63B8] bg-[#E6F1FC] px-3.5 py-2.5">
                  <p className="font-nunito text-sm font-bold text-[#144B8E]">
                    {instructionHint || 'Pilih kotak Langkah 1, 2, atau 3 untuk menaruh kartu.'}
                  </p>
                </div>
              )}

              {/* Answer Slots */}
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-nunito text-[15px] font-extrabold text-[#24201C]">
                  Jawaban kamu
                </p>
                <p className="font-nunito text-[12px] font-bold text-[#595147]">
                  ({filledCount > 0 ? 'Ketuk 2× untuk melepas kartu' : 'Seret atau ketuk kartu ke kotak di bawah'})
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {slots.map((card, index) => (
                  <button
                    type="button"
                    key={index}
                    data-slot={index}
                    draggable={Boolean(card)}
                    onDragStart={(e) => {
                      if (card) e.dataTransfer.setData('text/plain', `slot:${index}`);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverSlot(index);
                    }}
                    onDragLeave={() => setDragOverSlot(-1)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverSlot(-1);
                      const data = e.dataTransfer.getData('text/plain');
                      if (data.startsWith('slot:')) {
                        moveSlotCard(Number(data.slice(5)), index);
                      } else {
                        const found = cards.find((c) => c.id === data);
                        if (found) placeCardInSlot(found, index);
                      }
                    }}
                    onClick={() => handleSlotClick(index)}
                    title={card ? 'Ketuk 2× untuk melepas' : `Taruh di Langkah ${index + 1}`}
                    className={`flex min-h-[114px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border-2 p-3.5 transition ${
                      pulsedSlot === index ? 'animate-tap-pulse' : ''
                    } ${
                      dragOverSlot === index
                        ? 'border-[#1D63B8] bg-[#D6E9FC]'
                        : card
                          ? 'border-[#1D63B8] bg-[#E6F1FC] shadow-[0_3px_0_0_#DDD0B8]'
                          : 'border-dashed border-[#7A6E5D] bg-[#F2E9D8]'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-[26px] items-center justify-center rounded-[7px] font-nunito text-xs font-extrabold ${
                        card
                          ? 'bg-[#1D63B8] text-white'
                          : 'border border-[#DDD0B8] bg-[#FFFDF8] text-[#24201C]'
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

              {/* Story Cards Tray */}
              <p className="font-nunito text-[15px] font-extrabold text-[#24201C]">
                Pilihan kartu
              </p>

              <div
                className="grid grid-cols-1 gap-3 md:grid-cols-3"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const data = e.dataTransfer.getData('text/plain');
                  if (data.startsWith('slot:')) {
                    removeSlotCard(Number(data.slice(5)));
                  }
                }}
              >
                {cards.map((card) => {
                  const used = slots.some((slot) => slot?.id === card.id);
                  const selected = selectedCard?.id === card.id;

                  return (
                    <button
                      type="button"
                      key={card.id}
                      data-card={card.id}
                      disabled={used || modalState.open || submitting}
                      draggable={!used && !modalState.open}
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', card.id)}
                      onClick={() => handleSelectCard(card)}
                      className={`flex min-h-[110px] items-center justify-center rounded-[14px] border-2 px-3.5 py-4 text-center font-nunito text-sm font-extrabold transition ${
                        used
                          ? 'cursor-not-allowed border-dashed border-[#DDD0B8] bg-[#F2E9D8] text-[#999084]'
                          : selected
                            ? 'cursor-pointer border-[#1D63B8] bg-[#E6F1FC] text-[#144B8E] shadow-[0_4px_0_0_#12417A]'
                            : 'cursor-pointer border-[#7A6E5D] bg-[#FFFDF8] text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] hover:bg-[#E6F1FC]'
                      }`}
                    >
                      {used ? 'Dipakai' : card.text}
                    </button>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1.5">
                <button
                  type="button"
                  onClick={handleShuffleReset}
                  disabled={submitting || modalState.open}
                  className="cursor-pointer rounded-xl border-2 border-[#7A6E5D] bg-[#FFFDF8] px-[18px] py-3 font-nunito text-sm font-extrabold text-[#24201C] shadow-[0_3px_0_0_#DDD0B8] disabled:opacity-50"
                >
                  ↻ Acak Ulang
                </button>

                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  disabled={filledCount !== 3 || submitting || modalState.open}
                  className="cursor-pointer rounded-xl border-2 border-[#12417A] bg-gradient-to-r from-[#1D63B8] to-[#4D90D4] px-5 py-3 font-nunito text-[15px] font-extrabold text-white shadow-[0_4px_0_0_#12417A] transition hover:brightness-105 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  {submitting ? 'Memeriksa...' : 'Cek Jawaban →'}
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <FeedbackModal
        open={modalState.open}
        isCorrect={modalState.isCorrect}
        scoreEarned={modalState.scoreEarned}
        feedbackMessage={modalState.feedbackMessage}
        correctAnswers={modalState.correctAnswers}
        explanation={modalState.explanation}
        offlinePendingReveal={modalState.offlinePendingReveal}
        isLastQuestion={currentIdx >= levelQuestions.length - 1}
        onContinue={handleContinueFromModal}
      />
    </NotebookLayout>
  );
}
