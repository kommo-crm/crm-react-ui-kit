import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import cx from 'classnames';

import { useLatestCallback } from '../../hooks/useLatestCallback';
import { useSuggestContext } from '../../Suggest.context';

import s from './SuggestCompletion.module.css';

interface CompletionProps {
  /**
   * Display name of the field, for the error of the context.
   */
  fieldName: string;
  /**
   * Rest of the highlighted option after the text of the field.
   */
  completion: string;
  /**
   * Callback on a measurement: whether the completion fits the field.
   */
  onFitChange: (isFit: boolean) => void;
}

/**
 * Styles that place the text of the completion right after the typed one.
 */
const COPIED_STYLES = [
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'letterSpacing',
  'lineHeight',
  'textTransform',
  'paddingLeft',
  'paddingRight',
] as const;

/**
 * Shows the rest of the highlighted option after the typed text. `Input` has
 * no place for it, so it goes into the frame of the field through a portal and
 * takes the box and the font of the input.
 */
export const Completion = (props: CompletionProps) => {
  const { fieldName, completion, onFitChange } = props;

  const { text, frame, inputRef, themeClassName } =
    useSuggestContext(fieldName);

  const ref = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  /**
   * The text of a field that has scrolled does not start at its left edge,
   * so a completion that does not fit is hidden.
   */
  const place = useLatestCallback(() => {
    const node = ref.current;
    const textNode = textRef.current;
    const input = inputRef.current;

    if (!node || !textNode || !input) {
      return;
    }

    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = input;
    const styles = getComputedStyle(input);
    const copied = COPIED_STYLES.map((name) => [name, styles[name]] as const);

    copied.forEach(([name, value]) => {
      node.style[name] = value;
    });

    node.style.left = `${offsetLeft}px`;
    node.style.top = `${offsetTop}px`;
    node.style.width = `${offsetWidth}px`;
    node.style.height = `${offsetHeight}px`;

    const isFit = node.scrollWidth <= node.clientWidth;

    /**
     * The browser centers the text of an input by whole pixels, rounded up.
     */
    textNode.style.marginTop = `${Math.ceil((offsetHeight - textNode.offsetHeight) / 2)}px`;
    node.style.visibility = isFit ? 'visible' : 'hidden';
    onFitChange(isFit);
  });

  useLayoutEffect(place, [place, frame, text, completion]);

  useEffect(() => {
    const input = inputRef.current;

    if (!input) {
      return undefined;
    }

    const observer = new ResizeObserver(place);

    observer.observe(input);

    return () => observer.disconnect();
  }, [inputRef, place]);

  if (!frame) {
    return null;
  }

  return createPortal(
    <span
      ref={ref}
      aria-hidden="true"
      className={cx(s.completion, themeClassName)}
    >
      <span ref={textRef} className={s.text}>
        <span className={s.typed}>{text}</span>
        {completion}
      </span>
    </span>,
    frame
  );
};
