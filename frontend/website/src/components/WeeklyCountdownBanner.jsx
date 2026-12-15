import { useEffect, useRef, useState } from 'react';

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days} hari ${hours} jam ${minutes} menit`;
  }
  if (hours > 0) {
    return `${hours} jam ${minutes} menit ${String(seconds).padStart(2, '0')} detik`;
  }
  return `${minutes} menit ${String(seconds).padStart(2, '0')} detik`;
}

export default function WeeklyCountdownBanner({
  weeklyCycle,
  compact = false,
  onResetReached = null,
}) {
  const targetMs = weeklyCycle?.nextResetAt ? Date.parse(weeklyCycle.nextResetAt) : NaN;
  const [nowMs, setNowMs] = useState(() => Date.now());
  const triggeredForRef = useRef('');

  useEffect(() => {
    if (!Number.isFinite(targetMs)) return undefined;
    setNowMs(Date.now());
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [targetMs]);

  useEffect(() => {
    if (!Number.isFinite(targetMs) || !onResetReached) return;
    if (nowMs >= targetMs && triggeredForRef.current !== weeklyCycle.nextResetAt) {
      triggeredForRef.current = weeklyCycle.nextResetAt;
      onResetReached();
    }
  }, [nowMs, targetMs, weeklyCycle?.nextResetAt, onResetReached]);

  if (!weeklyCycle || !Number.isFinite(targetMs)) {
    return null;
  }

  const remainingMs = Math.max(0, targetMs - nowMs);
  const reached = remainingMs === 0;
  const countdownText = formatDuration(remainingMs);

  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F5B82E] bg-[#FEF3D1] px-3.5 py-2.5">
        <p className="font-nunito text-xs font-extrabold text-[#7A4F00]">
          Pekan {weeklyCycle.periodKey} ·{' '}
          {reached
            ? 'Pekan baru sudah dimulai!'
            : `Reset & soal baru dalam ${countdownText}`}
        </p>
        <span className="font-nunito text-[11px] font-bold text-[#7A4F00]">
          {weeklyCycle.resetScheduleLabel || 'Setiap Senin 00:00 WIB'}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-3 rounded-[18px] border-2 border-[#F5B82E] bg-[#FEF3D1] px-5 py-4 shadow-[0_4px_0_0_#E6CF96] sm:flex-row sm:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-[#D99B16] bg-[#FFFDF8] px-2.5 py-0.5 font-nunito text-xs font-extrabold text-[#7A4F00]">
            Pekan {weeklyCycle.periodKey}
          </span>
          <span className="font-nunito text-xs font-extrabold text-[#7A4F00]">
            {weeklyCycle.resetScheduleLabel || 'Setiap Senin pukul 00:00 WIB'}
          </span>
        </div>
        <p className="mt-1.5 font-nunito text-sm font-bold text-[#594112]">
          Akun Umum memakai paket soal rotasi dari seluruh bank soal guru dan skor direset otomatis tiap minggu.
        </p>
      </div>

      <div className="shrink-0 rounded-xl border-2 border-[#D99B16] bg-[#FFFDF8] px-4 py-2.5 text-center sm:min-w-[210px]">
        <p className="font-nunito text-[11px] font-extrabold tracking-wide text-[#7A4F00] uppercase">
          Reset &amp; Soal Baru
        </p>
        <p className="mt-0.5 font-fredoka text-lg font-bold text-[#24201C]">
          {reached ? 'Memperbarui...' : countdownText}
        </p>
      </div>
    </div>
  );
}
