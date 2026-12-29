import React, {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';
import cx from 'classnames';

import { useLatestCallback } from '../../hooks/useLatestCallback';

import s from './SuggestCompletion.module.css';

interface CompletionProps {
  /**
   * Native element of the field.
   */
  native: HTMLElement;
  /**
   * Element of `Suggest.Field`, which the completion is placed in.
   */
  rootRef: RefObject<HTMLElement>;
  /**
   * Class of the theme of `Suggest`.
   */
  themeClassName: string;
  /**
   * Text of the field.
   */
  text: string;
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
  'direction',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
] as const;

/**
 * The styles of the page for all inputs do not reach the strut: with a width
 * or a padding of its own it would move the text.
 */
const STRUT_STYLE = {
  width: 0,
  minWidth: 0,
  height: '100%',
  padding: 0,
  margin: 0,
  border: 'none',
} as const;

/**
 * Returns the place of an element inside the root. The rectangles of the
 * browser do not fit here: they change with a `transform` of the page.
 */
const getOffset = (element: HTMLElement, root: HTMLElement | null) => {
  let { offsetLeft: left, offsetTop: top } = element;
  let parent = element.offsetParent;

  while (parent instanceof HTMLElement && parent !== root) {
    left += parent.offsetLeft + parent.clientLeft;
    top += parent.offsetTop + parent.clientTop;
    parent = parent.offsetParent;
  }

  return { left, top };
};

/**
 * Checks that the text of the field begins at the start of the line: only there
 * the completion gets right after it.
 */
const isTextAtStart = ({ textAlign, direction }: CSSStyleDeclaration) =>
  !['center', 'end', direction === 'rtl' ? 'left' : 'right'].includes(
    textAlign
  );

/**
 * Shows the rest of the highlighted option after the typed text. A native field
 * has no place for it, so it lies over the field with the same box and font.
 */
export const Completion = (props: CompletionProps) => {
  const { native, rootRef, themeClassName, text, completion, onFitChange } =
    props;

  const ref = useRef<HTMLSpanElement>(null);

  /**
   * The text of a field that has scrolled does not start at its left edge,
   * so a completion that does not fit is hidden.
   */
  const place = useLatestCallback(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    const { left, top } = getOffset(native, rootRef.current);
    const styles = getComputedStyle(native);
    const copied = COPIED_STYLES.map((name) => [name, styles[name]] as const);

    copied.forEach(([name, value]) => {
      node.style[name] = value;
    });

    node.style.left = `${left}px`;
    node.style.top = `${top}px`;
    node.style.width = `${native.offsetWidth}px`;
    node.style.height = `${native.offsetHeight}px`;

    const isFit = isTextAtStart(styles) && node.scrollWidth <= node.clientWidth;

    node.style.visibility = isFit ? 'visible' : 'hidden';
    onFitChange(isFit);
  });

  useLayoutEffect(place, [place, native, text, completion]);

  useEffect(() => {
    const observer = new ResizeObserver(place);

    observer.observe(native);

    return () => observer.disconnect();
  }, [native, place]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx(s.completion, themeClassName)}
    >
      {/**
       * The browser sets the baseline of an input as in the field: each one
       * rounds the center in its own way. The letter is never visible: without
       * a text WebKit takes the bottom edge of an input for its baseline.
       */}
      <input
        className={s.strut}
        style={STRUT_STYLE}
        form=""
        tabIndex={-1}
        readOnly
        value="x"
      />
      <span className={s.text}>
        <span className={s.typed}>{text}</span>
        {completion}
      </span>
    </span>
  );
};
