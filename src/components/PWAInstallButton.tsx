import {Download, PlusSquare, Share, X} from 'lucide-react';
import React, {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {soundEngine, triggerHaptic} from '../utils/soundEngine';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          triggerHaptic(20);
          soundEngine.playButtonClick();
          install();
        }}
        className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 rounded-2xl bg-indigo-500/20 px-4 py-2 text-sm font-bold text-indigo-100 ring-1 ring-inset ring-indigo-400/35 hover:bg-indigo-500/30 active:scale-95 transition"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            triggerHaptic(20);
            soundEngine.playButtonClick();
            setShowIOSGuide(true);
          }}
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap shrink-0 rounded-2xl bg-white/10 px-4 py-2 text-sm font-bold text-slate-100 ring-1 ring-inset ring-white/15 hover:bg-white/15 active:scale-95 transition"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>تثبيت</span>
        </button>

        {showIOSGuide && (
          <div
            className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="animate-sheet-up w-full max-w-sm rounded-3xl bg-[#141B33] p-6 text-right shadow-2xl ring-1 ring-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-lg font-extrabold text-white">
                  إضافة إلى الشاشة الرئيسية
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonClick();
                    setShowIOSGuide(false);
                  }}
                  aria-label="إغلاق"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-white/20 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-200">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                    <Share className="h-5 w-5" />
                  </span>
                  <p>
                    اضغط على زر <strong className="text-white">مشاركة</strong> في
                    شريط Safari.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                    <PlusSquare className="h-5 w-5" />
                  </span>
                  <p>
                    اختر{' '}
                    <strong className="text-white">
                      إضافة إلى الشاشة الرئيسية
                    </strong>{' '}
                    ثم اضغط إضافة.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  setShowIOSGuide(false);
                }}
                className="mt-6 min-h-[48px] w-full rounded-2xl bg-indigo-600 font-display text-base font-bold text-white hover:bg-indigo-500 active:scale-[0.98] transition"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
