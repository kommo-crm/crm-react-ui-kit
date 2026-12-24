import { type CSSProperties } from 'react';

import { type DataListTag } from './DataList.context';
import { type DataListSize } from './DataList.props';

/**
 * Picks the tag of an element for the root `as` family:
 * `dl` -> the given list tag (`dt` / `dd`), `div` -> `div`.
 */
export const getTag = <T extends 'dt' | 'dd'>(
  as: DataListTag,
  listTag: T
): T | 'div' => (as === 'dl' ? listTag : 'div');

export const toCssSize = (size?: DataListSize): string | undefined => {
  if (size === undefined) {
    return undefined;
  }

  /**
   * A bare number (also from a text control) has no unit, so it would make
   * the `calc()` of the term column invalid.
   */
  if (typeof size === 'number') {
    return `${size}px`;
  }

  const trimmed = size.trim();

  return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed;
};

/**
 * Adds the term column width CSS variable to `style`.
 * Undefined width is skipped so the CSS fallback applies.
 */
export const withTermWidth = (
  style: CSSProperties | undefined,
  width?: DataListSize
): CSSProperties | undefined => {
  const value = toCssSize(width);

  if (value === undefined) {
    return style;
  }

  return {
    '--crm-ui-kit-data-list-term-width': value,
    ...style,
  } as CSSProperties;
};
