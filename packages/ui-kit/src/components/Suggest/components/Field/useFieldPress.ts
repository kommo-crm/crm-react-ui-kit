import { type RefObject, useEffect, useRef } from 'react';

import { useLatestCallback } from '../../hooks/useLatestCallback';
import { findControl } from '../../utils/controls';

interface PageClick {
  /**
   * Flag, the click belongs to the field, not to the page around it.
   */
  isFieldClick: boolean;
  /**
   * Flag, the click ends a press. Enter in a form and `element.click()` give
   * a click without one.
   */
  isPress: boolean;
}

interface FieldPressOptions {
  /**
   * Flag, the field handles the mouse.
   */
  isEnabled: boolean;
  /**
   * Native input of the field.
   */
  inputRef: RefObject<HTMLInputElement>;
  /**
   * Class of the element that holds the input, its icons and its error.
   */
  rootClassName: string;
  /**
   * Callback on each click on the page.
   */
  onClick: (click: PageClick) => void;
}

/**
 * Tells the clicks of the field from the clicks outside. A selection of the
 * text that ends outside gives a click on the page, yet it belongs to the field.
 */
export const useFieldPress = (options: FieldPressOptions) => {
  const { isEnabled, inputRef, rootClassName, onClick } = options;

  const isPressInsideRef = useRef(false);
  const handleFieldClick = useLatestCallback(onClick);

  useEffect(() => {
    const input = inputRef.current;
    const root = input?.closest(`.${rootClassName}`);

    if (!isEnabled || !input || !root) {
      return undefined;
    }

    const doc = input.ownerDocument;
    const isInside = (event: Event) => event.composedPath().includes(root);

    const handlePointerDown = (event: Event) => {
      isPressInsideRef.current = isInside(event);
    };

    /**
     * A press on the icon or the spinner keeps the focus in the input: leaving
     * it would end the edit.
     */
    const handleMouseDown = (event: Event) => {
      if (doc.activeElement === input && !findControl(event.target, root)) {
        event.preventDefault();
      }
    };

    const handleClick = (event: globalThis.MouseEvent) => {
      const isPress = event.detail !== 0;
      const isDragOut = isPress && isPressInsideRef.current;

      isPressInsideRef.current = false;
      handleFieldClick({
        isFieldClick: isDragOut || isInside(event),
        isPress,
      });
    };

    doc.addEventListener('pointerdown', handlePointerDown, true);
    root.addEventListener('mousedown', handleMouseDown);
    doc.addEventListener('click', handleClick, true);

    return () => {
      doc.removeEventListener('pointerdown', handlePointerDown, true);
      root.removeEventListener('mousedown', handleMouseDown);
      doc.removeEventListener('click', handleClick, true);
    };
  }, [isEnabled, inputRef, rootClassName, handleFieldClick]);
};
