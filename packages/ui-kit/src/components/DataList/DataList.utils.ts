import {
  type ComponentType,
  type CSSProperties,
  type HTMLAttributes,
  type RefAttributes,
} from 'react';

import { type DataListSize } from './DataList.props';

export type PolymorphicTag = ComponentType<
  HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement>
>;

/**
 * Picks the tag of an element for the root `as` family:
 * `dl` -> the given list tag (`dt` / `dd`), `div` -> `div`.
 */
export const getTag = (
  as: 'dl' | 'div',
  listTag: 'dt' | 'dd'
): PolymorphicTag =>
  (as === 'dl' ? listTag : 'div') as unknown as PolymorphicTag;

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
