import { type DOMAttributes } from 'react';

export interface FocusScopeOptions {
  /**
   * Pass `false` when the exit animation starts: the focus returns at once.
   * If the element opens again before it is unmounted, `true` brings the focus
   * back into it.
   * @default true
   */
  isOpen?: boolean;
}

export type FocusScopeProps = Pick<
  DOMAttributes<HTMLElement>,
  'onFocusCapture'
>;
