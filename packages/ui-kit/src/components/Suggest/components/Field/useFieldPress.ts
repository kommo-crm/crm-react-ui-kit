import { type RefObject, useEffect, useRef } from 'react';

import { useLatestCallback } from '../../hooks/useLatestCallback';

const CONTROLS = 'a, button, input, select, textarea, [tabindex]';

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
   * Callback on a click that belongs to the field or to the page around it.
   */
  onClick: (isFieldClick: boolean) => void;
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
      const control =
        event.target instanceof Element && event.target.closest(CONTROLS);

      if (doc.activeElement === input && !(control && root.contains(control))) {
        event.preventDefault();
      }
    };

    /**
     * `element.click()` has `detail` 0 and belongs to no press.
     */
    const handleClick = (event: globalThis.MouseEvent) => {
      const isDragOut = isPressInsideRef.current && event.detail !== 0;

      isPressInsideRef.current = false;
      handleFieldClick(isDragOut || isInside(event));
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
