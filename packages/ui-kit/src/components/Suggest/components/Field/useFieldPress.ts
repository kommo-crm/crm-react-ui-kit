import {
  type MutableRefObject,
  type RefObject,
  useEffect,
  useRef,
} from 'react';

import { useLatestCallback } from '../../hooks/useLatestCallback';
import { type SuggestFieldElement } from '../../Suggest.types';
import { findControl } from '../../utils/controls';

interface FieldPressOptions {
  /**
   * Flag, the field handles the mouse.
   */
  isEnabled: boolean;
  /**
   * Native element of the field; null – it is not known.
   */
  native: SuggestFieldElement | null;
  /**
   * Element that holds the field, its icons and its error.
   */
  rootRef: RefObject<HTMLElement>;
  /**
   * Flag, the last press belongs to the list.
   */
  isListPressRef: MutableRefObject<boolean>;
  /**
   * Callback on each press of the mouse or of a key, before its handlers.
   */
  onPress: () => void;
  /**
   * Callback on a click outside the field and the list, before the handlers
   * of the page.
   */
  onClickOutside: () => void;
}

/**
 * Tells the clicks of the field and the list from the clicks outside. A press
 * that ends outside gives a click on the page, yet it belongs to the part
 * where it has started.
 */
export const useFieldPress = (options: FieldPressOptions) => {
  const {
    isEnabled,
    native,
    rootRef,
    isListPressRef,
    onPress,
    onClickOutside,
  } = options;

  const isPressInsideRef = useRef(false);
  const handlePress = useLatestCallback(onPress);
  const handleClickOutside = useLatestCallback(onClickOutside);

  useEffect(() => {
    const root = rootRef.current;

    if (!isEnabled || !native || !root) {
      return undefined;
    }

    const doc = native.ownerDocument;

    const handlePointerDown = (event: Event) => {
      isPressInsideRef.current = event.composedPath().includes(root);
      isListPressRef.current = false;
      handlePress();
    };

    /**
     * The focus can come from the code during a press outside, e.g. from
     * `onMouseDown` of a button: the `click` after it would close the list.
     */
    const handleFocusIn = () => {
      isPressInsideRef.current = true;
    };

    /**
     * A press on the icon or the spinner keeps the focus in the field: leaving
     * it would end the edit.
     */
    const handleMouseDown = (event: Event) => {
      if (doc.activeElement === native && !findControl(event.target, root)) {
        event.preventDefault();
      }
    };

    /**
     * Enter in a form and `element.click()` give a click with `detail` 0:
     * it belongs to no press, and the user is still in the field.
     */
    const handleClick = (event: globalThis.MouseEvent) => {
      const isOwn =
        event.detail === 0 ||
        isPressInsideRef.current ||
        isListPressRef.current;

      if (!isOwn) {
        handleClickOutside();
      }
    };

    doc.addEventListener('pointerdown', handlePointerDown, true);
    doc.addEventListener('keydown', handlePress, true);
    root.addEventListener('focusin', handleFocusIn);
    root.addEventListener('mousedown', handleMouseDown);
    doc.addEventListener('click', handleClick, true);

    return () => {
      doc.removeEventListener('pointerdown', handlePointerDown, true);
      doc.removeEventListener('keydown', handlePress, true);
      root.removeEventListener('focusin', handleFocusIn);
      root.removeEventListener('mousedown', handleMouseDown);
      doc.removeEventListener('click', handleClick, true);
    };
  }, [
    isEnabled,
    native,
    rootRef,
    isListPressRef,
    handlePress,
    handleClickOutside,
  ]);
};
