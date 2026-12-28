import { useRef } from 'react';
import type { PointerEvent } from 'react';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export const useColorDrag = (
  start: () => void,
  move: (x: number, y: number) => void
) => {
  const activePointer = useRef<number | null>(null);

  const update = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();

    if (rect.width && rect.height) {
      move(
        clamp((event.clientX - rect.left) / rect.width),
        clamp((event.clientY - rect.top) / rect.height)
      );
    }
  };

  const release = (event: PointerEvent<HTMLDivElement>) => {
    if (activePointer.current === event.pointerId) {
      activePointer.current = null;
    }
  };

  return {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (
        event.button !== 0 ||
        !event.isPrimary ||
        activePointer.current !== null
      ) {
        return;
      }

      activePointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      start();
      update(event);
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (activePointer.current === event.pointerId) {
        update(event);
      }
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  };
};
