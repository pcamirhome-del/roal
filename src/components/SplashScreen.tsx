import React, {useEffect, useState} from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

const SPLASH_DURATION_MS = 2000;

export const SplashScreen: React.FC<SplashScreenProps> = ({onComplete}) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? 500 : SPLASH_DURATION_MS;

    let rafId = 0;
    let exitTimer: number | null = null;
    let doneTimer: number | null = null;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - linear, 2.2);
      setProgress(Math.round(eased * 100));

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => {
          setExiting(true);
          doneTimer = window.setTimeout(onComplete, 380);
        }, 120);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (exitTimer !== null) window.clearTimeout(exitTimer);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0B1020] px-6 select-none transition-all duration-380 ease-out ${
        exiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="جاري تحميل التطبيق"
    >
      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 22%, rgba(56, 189, 248, 0.18), transparent 44%), radial-gradient(circle at 78% 76%, rgba(139, 92, 246, 0.22), transparent 46%), radial-gradient(circle at 50% 48%, rgba(245, 158, 11, 0.08), transparent 52%)',
        }}
      />
      <div
        aria-hidden="true"
        className="canvas-bg-pattern pointer-events-none absolute inset-0 opacity-60"
      />

      {/* Floating 3D geometric CSS stage */}
      <div className="perspective-stage relative flex flex-col items-center">
        <div className="relative h-56 w-64 sm:h-64 sm:w-80">
          {/* Glowing orbiting ring */}
          <div
            aria-hidden="true"
            className="animate-slow-orbit absolute left-1/2 top-1/2 h-44 w-44 rounded-full border border-indigo-400/20"
            style={{
              boxShadow: 'inset 0 0 40px rgba(99, 102, 241, 0.14)',
            }}
          />

          {/* Floating cyan-violet 3D Die */}
          <div
            aria-hidden="true"
            className="animate-float-die absolute right-6 top-6 flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-[28px]"
            style={{
              background:
                'linear-gradient(145deg, #38BDF8 0%, #6366F1 55%, #7C3AED 100%)',
              boxShadow:
                '0 12px 0 #312E81, 0 28px 42px -10px rgba(99, 102, 241, 0.55), inset 0 3px 0 rgba(255,255,255,0.45)',
            }}
          >
            <div className="grid h-[70%] w-[70%] grid-cols-3 grid-rows-3 place-items-center">
              <span className="h-3.5 w-3.5 rounded-full bg-white shadow-inner" />
              <span />
              <span className="h-3.5 w-3.5 rounded-full bg-white shadow-inner" />
              <span />
              <span className="h-3.5 w-3.5 rounded-full bg-white shadow-inner" />
              <span />
              <span className="h-3.5 w-3.5 rounded-full bg-white shadow-inner" />
              <span />
              <span className="h-3.5 w-3.5 rounded-full bg-white shadow-inner" />
            </div>
          </div>

          {/* Floating amber 3D Arabic Letter tile */}
          <div
            aria-hidden="true"
            className="animate-float-tile absolute bottom-4 left-7 flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-[26px]"
            style={{
              background:
                'linear-gradient(150deg, #FCD34D 0%, #F59E0B 55%, #EA580C 100%)',
              boxShadow:
                '0 10px 0 #9A3412, 0 24px 38px -10px rgba(245, 158, 11, 0.5), inset 0 3px 0 rgba(255,255,255,0.48)',
            }}
          >
            <span className="font-display text-5xl sm:text-6xl font-black leading-none text-white drop-shadow-[0_3px_0_rgba(124,45,18,0.45)]">
              أ
            </span>
          </div>

          {/* Floating diamond & orb accents */}
          <div
            aria-hidden="true"
            className="animate-float-orb-a absolute left-12 top-6 h-8 w-8 rounded-xl"
            style={{
              background: 'linear-gradient(135deg, #2DD4BF, #0EA5E9)',
              boxShadow: '0 0 24px rgba(45, 212, 191, 0.5)',
            }}
          />
          <div
            aria-hidden="true"
            className="animate-float-orb-b absolute bottom-7 right-10 h-6 w-6 rounded-full"
            style={{
              background: 'linear-gradient(135deg, #FB7185, #F43F5E)',
              boxShadow: '0 0 22px rgba(244, 63, 94, 0.55)',
            }}
          />
        </div>

        {/* Title & subtitle */}
        <div className="animate-spring-up mt-4 text-center">
          <h1 className="font-display text-4xl sm:text-5xl font-black tracking-wide text-white text-balance">
            حرف ورقم
          </h1>
          <p className="mt-2 text-base font-medium text-slate-300">
            أرقام · كتابة · حروف عربية
          </p>
        </div>

        {/* Smooth 0-100% glowing progress bar */}
        <div
          className="animate-spring-up mt-10 w-64 sm:w-72"
          style={{animationDelay: '100ms'}}
        >
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5 ring-1 ring-white/10">
            <div
              className="h-full origin-right rounded-full transition-transform duration-75 ease-out"
              style={{
                transform: `scaleX(${progress / 100})`,
                background:
                  'linear-gradient(90deg, #38BDF8 0%, #818CF8 50%, #F59E0B 100%)',
                boxShadow: '0 0 18px rgba(129, 140, 248, 0.7)',
              }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-bold text-slate-400">
            <span>جاري التجهيز</span>
            <span className="tabular-nums text-slate-200">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
