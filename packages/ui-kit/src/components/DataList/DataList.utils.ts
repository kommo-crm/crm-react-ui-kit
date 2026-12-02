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

export const toCssSize = (size?: DataListSize): string | undefined => {
  if (size === undefined) {
    return undefined;
  }

  return typeof size === 'number' ? `${size}px` : size;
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
