import {Dices, PenTool, Volume2, VolumeX} from 'lucide-react';
import React from 'react';
import {soundEngine, triggerHaptic} from '../utils/soundEngine';
import {PWAInstallButton} from './PWAInstallButton';

export type AppMode = 'home' | 'numbers' | 'whiteboard' | 'letters';

interface HomeScreenProps {
  onSelectMode: (mode: Exclude<AppMode, 'home'>) => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

interface HubButtonConfig {
  id: Exclude<AppMode, 'home'>;
  title: string;
  subtitle: string;
  colorClass: string;
  renderIcon: () => React.ReactNode;
}

const HUB_BUTTONS: HubButtonConfig[] = [
  {
    id: 'numbers',
    title: 'عشوائي أرقام',
    subtitle: 'نرد الأرقام من 1 إلى 6',
    colorClass: 'btn-3d-emerald',
    renderIcon: () => (
      <Dices className="h-11 w-11 md:h-14 md:w-14 text-white" strokeWidth={2.2} />
    ),
  },
  {
    id: 'whiteboard',
    title: 'كتابة',
    subtitle: 'سبورة أفقية للرسم والخط',
    colorClass: 'btn-3d-amber',
    renderIcon: () => (
      <PenTool className="h-11 w-11 md:h-14 md:w-14 text-white" strokeWidth={2.2} />
    ),
  },
  {
    id: 'letters',
    title: 'عشوائي حروف',
    subtitle: 'الحروف العربية من أ إلى ي',
    colorClass: 'btn-3d-violet',
    renderIcon: () => (
      <span className="font-display text-5xl md:text-6xl font-black leading-none text-white select-none">
        أ
      </span>
    ),
  },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onSelectMode,
  isMuted,
  onToggleMute,
}) => {
  const handlePress = (mode: Exclude<AppMode, 'home'>) => {
    soundEngine.unlock();
    triggerHaptic(30);
    soundEngine.playButtonClick();
    onSelectMode(mode);
  };

  return (
    <div className="animate-view-enter relative flex h-dvh w-full flex-col overflow-hidden bg-[#0B1020]">
      {/* Subtle layered ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 15%, rgba(14, 165, 233, 0.16), transparent 42%), radial-gradient(circle at 84% 25%, rgba(124, 58, 237, 0.16), transparent 44%), radial-gradient(circle at 50% 88%, rgba(245, 158, 11, 0.12), transparent 45%)',
        }}
      />
      <div
        aria-hidden="true"
        className="canvas-bg-pattern pointer-events-none absolute inset-0 opacity-50"
      />

      {/* Compact safe-area top header */}
      <header className="relative z-10 flex w-full items-center justify-between gap-4 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sm:px-8 max-w-6xl mx-auto">
        <div className="flex items-center gap-3 shrink-0">
          <img
            src="/icon.svg"
            alt=""
            className="h-10 w-10 rounded-xl shadow-md"
            aria-hidden="true"
          />
          <span className="font-display text-2xl font-black tracking-wide text-white whitespace-nowrap">
            حرف ورقم
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onToggleMute();
            }}
            aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            aria-pressed={isMuted}
            title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl bg-white/10 text-slate-100 ring-1 ring-inset ring-white/15 hover:bg-white/15 active:scale-95 transition"
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5 text-slate-400" aria-hidden="true" />
            ) : (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Main 3D tactile hub */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 sm:px-8">
        <div className="w-full max-w-5xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
            {HUB_BUTTONS.map((btn, index) => (
              <button
                key={btn.id}
                type="button"
                style={{animationDelay: `${index * 65}ms`}}
                onClick={() => handlePress(btn.id)}
                className={`animate-spring-up btn-3d btn-gloss ${btn.colorClass} group flex w-full min-h-[126px] sm:min-h-[142px] md:min-h-[268px] flex-row md:flex-col items-center justify-between md:justify-center gap-4 md:gap-5 rounded-[28px] px-7 py-6 md:px-6 md:py-10 text-right md:text-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60`}
              >
                <span className="relative z-10 flex h-20 w-20 md:h-24 md:w-24 shrink-0 items-center justify-center rounded-3xl bg-white/20 ring-1 ring-inset ring-white/30 backdrop-blur-[2px] transition-transform duration-150 group-hover:scale-105">
                  {btn.renderIcon()}
                </span>

                <div className="relative z-10 flex flex-1 md:flex-initial flex-col items-start md:items-center">
                  <span className="font-display text-3xl font-black leading-tight text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.2)]">
                    {btn.title}
                  </span>
                  <span className="mt-1.5 text-sm md:text-base font-bold text-white/90">
                    {btn.subtitle}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <p className="mt-8 text-center text-sm font-medium text-slate-400">
            اختر النشاط للبدء بملء الشاشة
          </p>
        </div>
      </main>
    </div>
  );
};
