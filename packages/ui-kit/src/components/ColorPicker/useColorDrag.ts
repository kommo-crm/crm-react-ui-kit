import { useRef } from 'react';
import type { PointerEvent } from 'react';

import type { ColorPickerRangeProps } from './ColorPicker.props';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export const useColorDrag = (
  props: ColorPickerRangeProps,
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

  const release =
    (handler?: (event: PointerEvent<HTMLDivElement>) => void) =>
    (event: PointerEvent<HTMLDivElement>) => {
      handler?.(event);

      if (activePointer.current === event.pointerId) {
        activePointer.current = null;
      }
    };

  return {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      props.onPointerDown?.(event);

      if (
        event.defaultPrevented ||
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
      props.onPointerMove?.(event);

      if (
        !event.defaultPrevented &&
        activePointer.current === event.pointerId
      ) {
        update(event);
      }
    },
    onPointerUp: release(props.onPointerUp),
    onPointerCancel: release(props.onPointerCancel),
    onLostPointerCapture: release(props.onLostPointerCapture),
  };
};
