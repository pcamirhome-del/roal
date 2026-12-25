import {MoveLeft, X} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useSwipeLeft} from '../hooks/useSwipeLeft';
import {soundEngine, triggerHaptic} from '../utils/soundEngine';

interface RandomNumbersViewProps {
  onClose: () => void;
}

interface DicePalette {
  gradient: string;
  edge: string;
  glow: string;
  accent: string;
  bgRadial: string;
}

const DICE_PALETTES: Record<number, DicePalette> = {
  1: {
    gradient: 'linear-gradient(150deg, #67E8F9 0%, #06B6D4 52%, #0E7490 100%)',
    edge: '#155E75',
    glow: 'rgba(34, 211, 238, 0.42)',
    accent: '#22D3EE',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(6, 182, 212, 0.32), rgba(11, 16, 32, 0) 62%)',
  },
  2: {
    gradient: 'linear-gradient(150deg, #6EE7B7 0%, #10B981 52%, #047857 100%)',
    edge: '#065F46',
    glow: 'rgba(52, 211, 153, 0.42)',
    accent: '#34D399',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.32), rgba(11, 16, 32, 0) 62%)',
  },
  3: {
    gradient: 'linear-gradient(150deg, #FDE68A 0%, #F59E0B 52%, #B45309 100%)',
    edge: '#78350F',
    glow: 'rgba(251, 191, 36, 0.44)',
    accent: '#FBBF24',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(245, 158, 11, 0.30), rgba(11, 16, 32, 0) 62%)',
  },
  4: {
    gradient: 'linear-gradient(150deg, #FDBA74 0%, #F97316 52%, #C2410C 100%)',
    edge: '#7C2D12',
    glow: 'rgba(251, 146, 60, 0.44)',
    accent: '#FB923C',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(249, 115, 22, 0.32), rgba(11, 16, 32, 0) 62%)',
  },
  5: {
    gradient: 'linear-gradient(150deg, #FDA4AF 0%, #F43F5E 52%, #BE123C 100%)',
    edge: '#881337',
    glow: 'rgba(251, 113, 133, 0.44)',
    accent: '#FB7185',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(244, 63, 94, 0.32), rgba(11, 16, 32, 0) 62%)',
  },
  6: {
    gradient: 'linear-gradient(150deg, #C4B5FD 0%, #8B5CF6 52%, #6D28D9 100%)',
    edge: '#4C1D95',
    glow: 'rgba(167, 139, 250, 0.44)',
    accent: '#A78BFA',
    bgRadial:
      'radial-gradient(circle at 50% 45%, rgba(139, 92, 246, 0.34), rgba(11, 16, 32, 0) 62%)',
  },
};

// Standard 3x3 grid indices (0..8) for classic dice faces 1-6
const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function randomDieFace(exclude?: number): number {
  const next = Math.floor(Math.random() * 6) + 1;
  if (exclude !== undefined && next === exclude && Math.random() < 0.55) {
    return (next % 6) + 1;
  }
  return next;
}

export const RandomNumbersView: React.FC<RandomNumbersViewProps> = ({
  onClose,
}) => {
  const [value, setValue] = useState<number>(5);
  const [isRolling, setIsRolling] = useState(false);
  const [rollKey, setRollKey] = useState(0);
  const [tilt, setTilt] = useState({rx: 0, ry: 0, rz: 0});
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

  const rollDice = useCallback(() => {
    if (isRolling) return;
    soundEngine.unlock();
    setIsRolling(true);
    triggerHaptic(22);

    const finalValue = randomDieFace(value);
    const totalSteps = 12;
    let step = 0;

    const runStep = () => {
      step += 1;
      const progress = step / totalSteps;

      if (step < totalSteps) {
        setValue(Math.floor(Math.random() * 6) + 1);
        setTilt({
          rx: (Math.random() - 0.5) * 38 * (1 - progress * 0.45),
          ry: (Math.random() - 0.5) * 44 * (1 - progress * 0.45),
          rz: (Math.random() - 0.5) * 28 * (1 - progress * 0.45),
        });
        soundEngine.playDiceTick(progress);

        const nextDelay = 42 + Math.pow(progress, 2.2) * 145;
        timerRef.current = window.setTimeout(runStep, nextDelay);
      } else {
        setValue(finalValue);
        setTilt({rx: 0, ry: 0, rz: 0});
        setIsRolling(false);
        setRollKey((k) => k + 1);
        triggerHaptic([28, 35, 22]);
        soundEngine.playDiceLand();
        timerRef.current = null;
      }
    };

    runStep();
  }, [isRolling, value]);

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
        rollDice();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose, rollDice]);

  const {dragOffset, swipeHandlers} = useSwipeLeft({
    onSwipeLeft: rollDice,
    threshold: 42,
    disabled: isRolling,
  });

  const palette = DICE_PALETTES[value] ?? DICE_PALETTES[1];
  const activePips = PIP_LAYOUTS[value] ?? PIP_LAYOUTS[1];

  const diceTransform = isRolling
    ? `translate3d(${dragOffset}px, 0, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotateZ(${tilt.rz}deg) scale(0.94)`
    : `translate3d(${dragOffset}px, 0, 0) rotateY(${dragOffset * 0.28}deg) rotateZ(${dragOffset * 0.08}deg) scale(1)`;

  return (
    <section
      className="animate-view-enter fixed inset-0 z-30 h-dvh w-screen overflow-hidden touch-none select-none bg-[#0B1020]"
      aria-label="عشوائي أرقام"
      {...swipeHandlers}
    >
      {/* Dynamic radial color glow keyed to the current number */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500 ease-out"
        style={{background: palette.bgRadial}}
      />
      <div
        aria-hidden="true"
        className="canvas-bg-pattern pointer-events-none absolute inset-0 opacity-45"
      />

      {/* Global Top Bar — Fixed Top-Left X Close Button */}
      <button
        type="button"
        data-no-swipe="true"
        onClick={handleClose}
        aria-label="إغلاق والعودة للرئيسية"
        className="control-btn safe-top-left fixed z-50 bg-slate-900/75 text-white shadow-lg ring-1 ring-white/20 backdrop-blur-md hover:bg-slate-800/90"
      >
        <X className="h-6 w-6" strokeWidth={2.5} />
      </button>

      {/* Main Centered Dice Stage */}
      <div className="perspective-stage flex h-full w-full flex-col items-center justify-center px-6 pb-20 pt-16">
        <p className="mb-6 text-sm font-bold tracking-wide text-slate-300/90">
          عشوائي أرقام
        </p>

        {/* Interactive 3D Dice Button (swipe anywhere OR tap die) */}
        <button
          type="button"
          onClick={rollDice}
          disabled={isRolling}
          aria-label={`النرد الحالي ${value}. اسحب من اليمين لليسار أو اضغط للرمي`}
          className="preserve-3d relative flex h-56 w-56 sm:h-68 sm:w-68 items-center justify-center rounded-[44px] sm:rounded-[52px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60 cursor-pointer will-change-transform"
          style={{
            transform: diceTransform,
            transition: isRolling
              ? 'transform 75ms linear, background 180ms ease, box-shadow 180ms ease'
              : 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1), background 300ms ease, box-shadow 300ms ease',
            background: palette.gradient,
            boxShadow: `0 16px 0 ${palette.edge}, 0 36px 70px -12px ${palette.glow}, inset 0 4px 0 rgba(255,255,255,0.48), inset 0 -6px 14px rgba(0,0,0,0.18)`,
          }}
        >
          {/* Specular glossy highlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-2.5 h-[40%] rounded-t-[36px] rounded-b-[90px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.03) 100%)',
            }}
          />

          {/* Classic raised 3x3 CSS pips */}
          <div className="relative z-10 grid h-[72%] w-[72%] grid-cols-3 grid-rows-3 place-items-center">
            {Array.from({length: 9}).map((_, idx) => {
              const visible = activePips.includes(idx);
              return (
                <div
                  key={idx}
                  className="flex h-full w-full items-center justify-center"
                >
                  {visible && (
                    <span
                      className="block h-10 w-10 sm:h-12 sm:w-12 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #F1F5F9 65%, #CBD5E1 100%)',
                        boxShadow:
                          '0 4px 8px rgba(0,0,0,0.28), inset 0 -2px 4px rgba(15,23,42,0.16)',
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </button>

        {/* Bold Matching Number Display */}
        <div
          key={`num-${rollKey}`}
          className={`mt-10 flex flex-col items-center ${
            isRolling ? '' : 'animate-number-pop'
          }`}
        >
          <span
            className="font-display text-7xl sm:text-8xl font-black leading-none tabular-nums transition-colors duration-300"
            style={{
              color: palette.accent,
              textShadow: `0 8px 32px ${palette.glow}`,
            }}
          >
            {value}
          </span>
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
