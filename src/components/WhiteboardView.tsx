import {Eraser, Moon, Sun, Trash2, Undo2, X} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {soundEngine, triggerHaptic} from '../utils/soundEngine';

interface WhiteboardViewProps {
  onClose: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface InkColor {
  id: string;
  label: string;
  lightHex: string;
  darkHex: string;
}

const INK_COLORS: InkColor[] = [
  {id: 'primary', label: 'أساسي', lightHex: '#0F172A', darkHex: '#F8FAFC'},
  {id: 'blue', label: 'أزرق', lightHex: '#0284C7', darkHex: '#38BDF8'},
  {id: 'emerald', label: 'أخضر', lightHex: '#059669', darkHex: '#34D399'},
  {id: 'rose', label: 'أحمر', lightHex: '#E11D48', darkHex: '#FB7185'},
];

const MAX_UNDO_STEPS = 12;

export const WhiteboardView: React.FC<WhiteboardViewProps> = ({onClose}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<Point | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const boardSizeRef = useRef<{width: number; height: number}>({
    width: 0,
    height: 0,
  });

  const [isDarkBoard, setIsDarkBoard] = useState(false);
  const [selectedColorId, setSelectedColorId] = useState('primary');
  const [isEraser, setIsEraser] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [flashClear, setFlashClear] = useState(false);
  const [forceRotate, setForceRotate] = useState(false);

  const getBoardDimensions = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const shouldRotate = h > w && w < 900;
    return {
      shouldRotate,
      boardW: shouldRotate ? h : w,
      boardH: shouldRotate ? w : h,
    };
  }, []);

  const currentStrokeColor = useCallback(() => {
    if (isEraser) {
      return isDarkBoard ? '#111827' : '#FAFBFD';
    }
    const found =
      INK_COLORS.find((c) => c.id === selectedColorId) ?? INK_COLORS[0];
    return isDarkBoard ? found.darkHex : found.lightHex;
  }, [isDarkBoard, isEraser, selectedColorId]);

  const resizeCanvas = useCallback(
    (preserveContent = true) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const {shouldRotate, boardW, boardH} = getBoardDimensions();
      setForceRotate(shouldRotate);

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const prevW = boardSizeRef.current.width;
      const prevH = boardSizeRef.current.height;

      // Snapshot previous artwork before changing canvas pixel size
      let snapshot: HTMLCanvasElement | null = null;
      if (preserveContent && prevW > 0 && prevH > 0) {
        snapshot = document.createElement('canvas');
        snapshot.width = canvas.width;
        snapshot.height = canvas.height;
        const sCtx = snapshot.getContext('2d');
        sCtx?.drawImage(canvas, 0, 0);
      }

      canvas.width = Math.round(boardW * dpr);
      canvas.height = Math.round(boardH * dpr);
      boardSizeRef.current = {width: boardW, height: boardH};

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctxRef.current = ctx;

      if (snapshot && snapshot.width > 0 && snapshot.height > 0) {
        ctx.drawImage(snapshot, 0, 0, boardW, boardH);
      }
    },
    [getBoardDimensions],
  );

  // Attempt native landscape lock on mount, unlock on unmount
  useEffect(() => {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
      unlock?: () => void;
    };

    try {
      if (orientation && typeof orientation.lock === 'function') {
        orientation.lock('landscape').catch(() => {
          // Browsers outside fullscreen or iOS Safari fall back to CSS rotation cleanly
        });
      }
    } catch {
      // Safe no-op
    }

    resizeCanvas(false);

    const handleResize = () => {
      window.setTimeout(() => resizeCanvas(true), 60);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      try {
        if (orientation && typeof orientation.unlock === 'function') {
          orientation.unlock();
        }
      } catch {
        // Safe no-op
      }
    };
  }, [resizeCanvas]);

  const mapPointerToCanvas = useCallback(
    (clientX: number, clientY: number): Point => {
      if (forceRotate) {
        // Container is rotated +90deg around top-left origin at left: 100vw
        return {
          x: clientY,
          y: window.innerWidth - clientX,
        };
      }
      const canvas = canvasRef.current;
      if (!canvas) return {x: clientX, y: clientY};
      const rect = canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    },
    [forceRotate],
  );

  const saveUndoSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx || canvas.width === 0 || canvas.height === 0) return;
    try {
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      undoStackRef.current.push(img);
      if (undoStackRef.current.length > MAX_UNDO_STEPS) {
        undoStackRef.current.shift();
      }
    } catch {
      // Ignore memory limit issues on very large screens
    }
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      e.preventDefault();
      soundEngine.unlock();

      saveUndoSnapshot();

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unsupported
      }

      const pt = mapPointerToCanvas(e.clientX, e.clientY);
      isDrawingRef.current = true;
      lastPointRef.current = pt;

      const color = currentStrokeColor();
      const lineWidth = isEraser ? 30 : 7.5;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      setHasStrokes(true);
    },
    [currentStrokeColor, isEraser, mapPointerToCanvas, saveUndoSnapshot],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      const ctx = ctxRef.current;
      const last = lastPointRef.current;
      if (!ctx || !last) return;
      e.preventDefault();

      const pt = mapPointerToCanvas(e.clientX, e.clientY);
      const midX = (last.x + pt.x) / 2;
      const midY = (last.y + pt.y) / 2;

      ctx.strokeStyle = currentStrokeColor();
      ctx.lineWidth = isEraser ? 30 : 7.5;
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.quadraticCurveTo(last.x, last.y, midX, midY);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();

      lastPointRef.current = pt;
    },
    [currentStrokeColor, isEraser, mapPointerToCanvas],
  );

  const endStroke = useCallback(() => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  }, []);

  const handleClear = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    saveUndoSnapshot();
    const {width, height} = boardSizeRef.current;
    ctx.clearRect(0, 0, width || canvas.width, height || canvas.height);
    setHasStrokes(false);
    setFlashClear(true);
    triggerHaptic(30);
    soundEngine.playClearSwipe();

    window.setTimeout(() => setFlashClear(false), 220);
  }, [saveUndoSnapshot]);

  const handleUndo = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const prev = undoStackRef.current.pop();
    if (!canvas || !ctx || !prev) return;
    ctx.putImageData(prev, 0, 0);
    setHasStrokes(undoStackRef.current.length > 0);
    triggerHaptic(15);
    soundEngine.playButtonClick();
  }, []);

  const handleClose = useCallback(() => {
    triggerHaptic(20);
    soundEngine.playButtonClick();
    onClose();
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose, handleUndo]);

  const rotatedStyle: React.CSSProperties = forceRotate
    ? {
        position: 'fixed',
        top: 0,
        left: '100vw',
        width: '100dvh',
        height: '100vw',
        transform: 'rotate(90deg)',
        transformOrigin: '0 0',
      }
    : {
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
      };

  const boardBgClass = isDarkBoard ? 'bg-[#111827]' : 'bg-[#FAFBFD]';
  const controlSurface = isDarkBoard
    ? 'bg-slate-800/85 text-white ring-white/15 hover:bg-slate-700/90'
    : 'bg-slate-900/85 text-white ring-slate-900/10 hover:bg-slate-800';

  return (
    <section
      className="animate-fade-in fixed inset-0 z-30 overflow-hidden bg-[#0B1020] touch-none select-none"
      aria-label="سبورة الكتابة"
    >
      <div
        style={rotatedStyle}
        className={`relative overflow-hidden touch-none select-none transition-colors duration-250 ${boardBgClass}`}
      >
        {/* Subtle dot surface for neat handwriting alignment */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: isDarkBoard
              ? 'radial-gradient(rgba(148, 163, 184, 0.16) 1.2px, transparent 1.2px)'
              : 'radial-gradient(rgba(15, 23, 42, 0.1) 1.2px, transparent 1.2px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Clear flash pulse overlay */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-200 ${
            flashClear ? 'opacity-100' : 'opacity-0'
          } ${isDarkBoard ? 'bg-indigo-400/20' : 'bg-sky-200/45'}`}
        />

        {/* High-DPI Drawing Canvas */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onPointerLeave={endStroke}
          className="relative z-10 block h-full w-full cursor-crosshair touch-none"
          aria-label="مساحة الكتابة والرسم"
        />

        {/* Empty prompt before first stroke */}
        {!hasStrokes && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center ${
              isDarkBoard ? 'text-slate-600' : 'text-slate-300'
            }`}
          >
            <span className="font-display text-2xl sm:text-3xl font-extrabold">
              اكتب أو ارسم هنا بإصبعك
            </span>
          </div>
        )}

        {/* Fixed Top-Left X Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="إغلاق السبورة والعودة للرئيسية"
          className={`control-btn absolute left-4 top-4 z-30 shadow-lg ring-1 backdrop-blur-md ${controlSurface}`}
        >
          <X className="h-6 w-6" strokeWidth={2.5} />
        </button>

        {/* Fixed Top-Right مسح Clear Button */}
        <button
          type="button"
          onClick={handleClear}
          aria-label="مسح السبورة"
          title="مسح"
          className="control-btn absolute right-4 top-4 z-30 bg-rose-600 text-white shadow-lg ring-1 ring-rose-400/40 hover:bg-rose-500"
        >
          <Trash2 className="h-5 w-5" strokeWidth={2.3} />
        </button>

        {/* Compact floating bottom marker palette */}
        <div
          className={`absolute bottom-3.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-2.5 py-1.5 shadow-xl ring-1 backdrop-blur-md ${
            isDarkBoard
              ? 'bg-slate-900/85 ring-white/15'
              : 'bg-white/90 ring-slate-900/10'
          }`}
        >
          {INK_COLORS.map((color) => {
            const hex = isDarkBoard ? color.darkHex : color.lightHex;
            const active = !isEraser && selectedColorId === color.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => {
                  setIsEraser(false);
                  setSelectedColorId(color.id);
                  triggerHaptic(12);
                }}
                aria-label={`قلم ${color.label}`}
                aria-pressed={active}
                className={`flex h-12 w-12 items-center justify-center rounded-full transition-transform ${
                  active
                    ? 'scale-105 bg-slate-500/15 ring-2 ring-sky-500'
                    : 'hover:scale-105'
                }`}
              >
                <span
                  className="h-6 w-6 rounded-full shadow-sm ring-1 ring-black/15"
                  style={{backgroundColor: hex}}
                />
              </button>
            );
          })}

          <span
            aria-hidden="true"
            className={`mx-1 h-6 w-px ${isDarkBoard ? 'bg-white/15' : 'bg-slate-900/15'}`}
          />

          <button
            type="button"
            onClick={() => {
              setIsEraser((prev) => !prev);
              triggerHaptic(12);
            }}
            aria-label="ممحاة"
            aria-pressed={isEraser}
            className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
              isEraser
                ? 'bg-amber-500 text-white shadow-sm'
                : isDarkBoard
                  ? 'text-slate-200 hover:bg-white/10'
                  : 'text-slate-700 hover:bg-slate-900/10'
            }`}
          >
            <Eraser className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={handleUndo}
            aria-label="تراجع"
            className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
              isDarkBoard
                ? 'text-slate-200 hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-900/10'
            }`}
          >
            <Undo2 className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsDarkBoard((prev) => !prev);
              triggerHaptic(15);
            }}
            aria-label={isDarkBoard ? 'سبورة بيضاء' : 'سبورة داكنة'}
            title={isDarkBoard ? 'سبورة بيضاء' : 'سبورة داكنة'}
            className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
              isDarkBoard
                ? 'text-amber-300 hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-900/10'
            }`}
          >
            {isDarkBoard ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
