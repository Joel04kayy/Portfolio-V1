import { useEffect, useRef } from 'react';

const MAX_TILT_DEG = 5;

// Subtle 3D tilt plus a light that follows the cursor across the glass.
// Updates are batched into one write per frame and skipped on touch screens.
export const useTileAnimation = () => {
  const tileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tile = tileRef.current;
    if (!tile) return;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover) return;

    let frame: number | null = null;
    let pointer = { x: 0, y: 0 };

    const render = () => {
      frame = null;
      const rect = tile.getBoundingClientRect();
      const x = pointer.x - rect.left;
      const y = pointer.y - rect.top;
      const relX = x / rect.width - 0.5;
      const relY = y / rect.height - 0.5;

      tile.style.setProperty('--mx', `${x}px`);
      tile.style.setProperty('--my', `${y}px`);

      if (!reduceMotion) {
        tile.style.setProperty('--rotate-x', `${(-relY * MAX_TILT_DEG * 2).toFixed(2)}deg`);
        tile.style.setProperty('--rotate-y', `${(relX * MAX_TILT_DEG * 2).toFixed(2)}deg`);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (frame === null) frame = requestAnimationFrame(render);
    };

    const handleMouseLeave = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      tile.style.setProperty('--rotate-x', '0deg');
      tile.style.setProperty('--rotate-y', '0deg');
    };

    tile.addEventListener('mousemove', handleMouseMove, { passive: true });
    tile.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      tile.removeEventListener('mousemove', handleMouseMove);
      tile.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return tileRef;
};
