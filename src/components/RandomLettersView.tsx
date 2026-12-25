import {MoveLeft, Trash2, X} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useSwipeLeft} from '../hooks/useSwipeLeft';
import {soundEngine, triggerHaptic} from '../utils/soundEngine';

interface RandomLettersViewProps {
  onClose: () => void;
}

const ARABIC_LETTERS: string[] = [
  'أ',
  'ب',
  'ت',
  'ث',
  'ج',
  'ح',
  'خ',
  'د',
  'ذ',
  'ر',
  'ز',
  'س',
  'ش',
  'ص',
  'ض',
  'ط',
  'ظ',
  'ع',
  'غ',
  'ف',
  'ق',
  'ك',
  'ل',
  'م',
  'ن',
  'ه',
  'و',
  'ي',
];

interface LetterAccent {
  text: string;
  glow: string;
  ring: string;
  surface: string;
  bgRadial: string;
}

const LETTER_ACCENTS: LetterAccent[] = [
  {
    text: '#22D3EE',
    glow: 'rgba(34, 211, 238, 0.45)',
    ring: 'rgba(34, 211, 238, 0.42)',
    surface: 'rgba(8, 145, 178, 0.16)',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(6, 182, 212, 0.28), rgba(11, 16, 32, 0) 60%)',
  },
  {
    text: '#34D399',
    glow: 'rgba(52, 211, 153, 0.45)',
    ring: 'rgba(52, 211, 153, 0.42)',
    surface: 'rgba(5, 150, 105, 0.16)',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.28), rgba(11, 16, 32, 0) 60%)',
  },
  {
    text: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.45)',
    ring: 'rgba(251, 191, 36, 0.42)',
    surface: 'rgba(217, 119, 6, 0.16)',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(245, 158, 11, 0.26), rgba(11, 16, 32, 0) 60%)',
  },
  {
    text: '#FB923C',
    glow: 'rgba(251, 146, 60, 0.45)',
    ring: 'rgba(251, 146, 60, 0.42)',
    surface: 'rgba(234, 88, 12, 0.16)',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(249, 115, 22, 0.26), rgba(11, 16, 32, 0) 60%)',
  },
  {
    text: '#FB7185',
    glow: 'rgba(251, 113, 133, 0.45)',
    ring: 'rgba(251, 113, 133, 0.42)',
    surface: 'rgba(225, 29, 72, 0.16)',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(244, 63, 94, 0.28), rgba(11, 16, 32, 0) 60%)',
  },
  {
    text: '#C084FC',
    glow: 'rgba(192, 132, 252, 0.45)',
    ring: 'rgba(192, 132, 252, 0.42)',
    surface: 'rgba(124, 58, 237, 0.18)',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(168, 85, 247, 0.30), rgba(11, 16, 32, 0) 60%)',
  },
  {
    text: '#60A5FA',
    glow: 'rgba(96, 165, 250, 0.45)',
    ring: 'rgba(96, 165, 250, 0.42)',
    surface: 'rgba(37, 99, 235, 0.16)',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.28), rgba(11, 16, 32, 0) 60%)',
  },
];

const DEFAULT_ACCENT: LetterAccent = {
  text: '#A78BFA',
  glow: 'rgba(139, 92, 246, 0.25)',
  ring: 'rgba(148, 163, 184, 0.24)',
  surface: 'rgba(30, 41, 59, 0.55)',
  bgRadial:
    'radial-gradient(circle at 50% 45%, rgba(99, 102, 241, 0.18), rgba(11, 16, 32, 0) 60%)',
};

function randomIndex(max: number, exclude?: number): number {
  const idx = Math.floor(Math.random() * max);
  if (exclude !== undefined && idx === exclude && max > 1) {
    return (idx + 1) % max;
  }
  return idx;
}

export const RandomLettersView: React.FC<RandomLettersViewProps> = ({
  onClose,
}) => {
  const [letter, setLetter] = useState<string | null>(null);
  const [accentIdx, setAccentIdx] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinTick, setSpinTick] = useState(0);
  const [recentLetters, setRecentLetters] = useState<string[]>([]);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const spinRoulette = useCallback(() => {
    if (isSpinning) return;
    soundEngine.unlock();
    setIsSpinning(true);
    triggerHaptic(22);

    const currentIdx = letter ? ARABIC_LETTERS.indexOf(letter) : undefined;
    const finalLetterIdx = randomIndex(ARABIC_LETTERS.length, currentIdx);
    const finalLetter = ARABIC_LETTERS[finalLetterIdx];
    const finalAccentIdx = randomIndex(
      LETTER_ACCENTS.length,
      accentIdx ?? undefined,
    );

    const totalSteps = 18;
    let step = 0;

    const runStep = () => {
      step += 1;
      const progress = step / totalSteps;

      if (step < totalSteps) {
        const previewLetter =
          ARABIC_LETTERS[Math.floor(Math.random() * ARABIC_LETTERS.length)];
        setLetter(previewLetter);
        setAccentIdx(step % LETTER_ACCENTS.length);
        setSpinTick((t) => t + 1);
        soundEngine.playLetterTick(progress);

        // Smooth decelerating roulette easing
        const nextDelay = 36 + Math.pow(progress, 2.5) * 180;
        timerRef.current = window.setTimeout(runStep, nextDelay);
      } else {
        setLetter(finalLetter);
        setAccentIdx(finalAccentIdx);
        setSpinTick((t) => t + 1);
        setIsSpinning(false);
        setRecentLetters((prev) => [finalLetter, ...prev].slice(0, 5));
        triggerHaptic([30, 35, 25]);
        soundEngine.playLetterLand();
        timerRef.current = null;
      }
    };

    runStep();
  }, [accentIdx, isSpinning, letter]);

  const handleClear = useCallback(() => {
    clearTimer();
    setIsSpinning(false);
    setLetter(null);
    setAccentIdx(null);
    setRecentLetters([]);
    triggerHaptic(25);
    soundEngine.playClearSwipe();
  }, [clearTimer]);

  const handleClose = useCallback(() => {
    clearTimer();
    triggerHaptic(20);
    soundEngine.playButtonClick();
    onClose();
  }, [clearTimer, onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowLeft') {
        e.preventDefault();
        spinRoulette();
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClear, handleClose, spinRoulette]);

  const {dragOffset, swipeHandlers} = useSwipeLeft({
    onSwipeLeft: spinRoulette,
    threshold: 42,
    disabled: isSpinning,
  });

  const activeAccent =
    accentIdx !== null ? LETTER_ACCENTS[accentIdx] : DEFAULT_ACCENT;

  return (
    <section
      className="animate-view-enter fixed inset-0 z-30 h-dvh w-screen overflow-hidden touch-none select-none bg-[#0B1020]"
      aria-label="عشوائي حروف"
      {...swipeHandlers}
    >
      {/* Dynamic radial backdrop accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500 ease-out"
        style={{background: activeAccent.bgRadial}}
      />
      <div
        aria-hidden="true"
        className="canvas-bg-pattern pointer-events-none absolute inset-0 opacity-45"
      />

      {/* Fixed Top-Left X Close Button */}
      <button
        type="button"
        data-no-swipe="true"
        onClick={handleClose}
        aria-label="إغلاق والعودة للرئيسية"
        className="control-btn safe-top-left fixed z-50 bg-slate-900/75 text-white shadow-lg ring-1 ring-white/20 backdrop-blur-md hover:bg-slate-800/90"
      >
        <X className="h-6 w-6" strokeWidth={2.5} />
      </button>

      {/* Fixed Top-Right مسح Clear Button */}
      <button
        type="button"
        data-no-swipe="true"
        onClick={handleClear}
        aria-label="مسح الحرف والبدء من جديد"
        title="مسح"
        className="control-btn safe-top-right fixed z-50 bg-rose-600 text-white shadow-lg ring-1 ring-rose-400/40 hover:bg-rose-500"
      >
        <Trash2 className="h-5 w-5" strokeWidth={2.3} />
      </button>

      {/* Centered Roulette Display */}
      <div className="flex h-full w-full flex-col items-center justify-center px-6 pb-24 pt-16">
        <p className="mb-6 text-sm font-bold tracking-wide text-slate-300/90">
          عشوائي حروف
        </p>

        <button
          type="button"
          onClick={spinRoulette}
          disabled={isSpinning}
          aria-label={
            letter
              ? `الحرف الحالي ${letter}. اسحب من اليمين لليسار لاختيار حرف جديد`
              : 'اسحب من اليمين لليسار لاختيار حرف عشوائي'
          }
          className="relative flex h-68 w-68 sm:h-80 sm:w-80 items-center justify-center overflow-hidden rounded-[48px] backdrop-blur-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60 cursor-pointer will-change-transform"
          style={{
            transform: `translate3d(${dragOffset}px, 0, 0) rotateZ(${dragOffset * 0.04}deg)`,
            transition:
              'transform 260ms cubic-bezier(0.16, 1, 0.3, 1), background-color 300ms ease, box-shadow 300ms ease',
            backgroundColor: activeAccent.surface,
            boxShadow: `0 14px 0 rgba(2, 6, 23, 0.55), 0 32px 72px -12px ${activeAccent.glow}, inset 0 2px 0 rgba(255,255,255,0.22), inset 0 0 0 2px ${activeAccent.ring}`,
          }}
        >
          {/* Top glossy bevel highlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-2 h-[30%] rounded-t-[36px] rounded-b-[90px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 100%)',
            }}
          />

          {letter ? (
            <span
              key={`letter-${spinTick}`}
              className={`relative z-10 font-display text-[8.5rem] sm:text-[10.5rem] font-black leading-none select-none pb-3 ${
                isSpinning ? 'animate-roulette-slide' : 'animate-letter-pop'
              }`}
              style={{
                color: activeAccent.text,
                textShadow: `0 10px 36px ${activeAccent.glow}`,
              }}
            >
              {letter}
            </span>
          ) : (
            <div className="animate-fade-in relative z-10 flex flex-col items-center gap-3 text-slate-300">
              <span className="font-display text-6xl font-black text-white/30">
                أ – ي
              </span>
              <span className="text-base font-bold text-slate-300">
                جاهز للسحب
              </span>
            </div>
          )}
        </button>

        {/* Quiet unboxed recent letters history */}
        <div className="mt-8 h-7 flex items-center justify-center gap-3 text-sm font-bold text-slate-400">
          {recentLetters.length > 1 && (
            <>
              {recentLetters.slice(1).map((item, idx) => (
                <React.Fragment key={`${item}-${idx}`}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                  )}
                  <span className="font-display text-lg text-slate-300/80">
                    {item}
                  </span>
                </React.Fragment>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Subtle Animated Swipe Right-to-Left Hint */}
      <div className="safe-bottom pointer-events-none fixed inset-x-0 flex flex-col items-center gap-2 text-slate-300/85">
        <div className="flex items-center gap-2">
          <span className="animate-swipe-left inline-flex">
            <MoveLeft className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="text-sm font-bold">اسحب من اليمين لليسار</span>
        </div>
      </div>
    </section>
  );
};
