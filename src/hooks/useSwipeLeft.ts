import {useCallback, useRef, useState} from 'react';
import type React from 'react';

interface UseSwipeLeftOptions {
  onSwipeLeft: () => void;
  threshold?: number;
  disabled?: boolean;
}

/**
 * Detects a right-to-left horizontal swipe across touch or mouse pointer input.
 * Exposes live dragOffset so visual elements smoothly track the finger before triggering.
 */
export function useSwipeLeft({
  onSwipeLeft,
  threshold = 48,
  disabled = false,
}: UseSwipeLeftOptions) {
  const startRef = useRef<{x: number; y: number; active: boolean}>({
    x: 0,
    y: 0,
    active: false,
  });
  const [dragOffset, setDragOffset] = useState(0);

  const reset = useCallback(() => {
    startRef.current.active = false;
    setDragOffset(0);
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (disabled) return;
      // Ignore presses that originate on interactive controls like Close / Clear buttons
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, [data-no-swipe="true"]')) return;

      startRef.current = {x: e.clientX, y: e.clientY, active: true};
      setDragOffset(0);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Safe fallback if pointer capture is unavailable
      }
    },
    [disabled],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (disabled || !startRef.current.active) return;
      const dx = e.clientX - startRef.current.x;
      const dy = e.clientY - startRef.current.y;

      // Only follow right-to-left motion with gentle resistance
      if (dx < 0 && Math.abs(dx) > Math.abs(dy) * 0.7) {
        setDragOffset(Math.max(-110, dx * 0.55));
      } else if (dx > 0) {
        setDragOffset(Math.min(18, dx * 0.15));
      }
    },
    [disabled],
  );

  const finish = useCallback(
    (clientX: number, clientY: number) => {
      if (!startRef.current.active) return;
      const dx = clientX - startRef.current.x;
      const dy = clientY - startRef.current.y;
      startRef.current.active = false;
      setDragOffset(0);

      if (disabled) return;
      if (dx <= -threshold && Math.abs(dx) > Math.abs(dy) * 1.1) {
        onSwipeLeft();
      }
    },
    [disabled, onSwipeLeft, threshold],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      finish(e.clientX, e.clientY);
    },
    [finish],
  );

  const onPointerCancel = useCallback(() => {
    reset();
  }, [reset]);

  return {
    dragOffset,
    swipeHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
  };
}
