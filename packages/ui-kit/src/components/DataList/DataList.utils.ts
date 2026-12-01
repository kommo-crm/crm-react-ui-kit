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

type CssVars = Record<string, string | undefined>;

export const toCssSize = (size?: DataListSize): string | undefined => {
  if (size === undefined) {
    return undefined;
  }

  return typeof size === 'number' ? `${size}px` : size;
};

/**
 * Merges the term column CSS variables into `style`.
 * Undefined sizes are skipped so the CSS fallbacks apply.
 */
export const withTermSizes = (
  style: CSSProperties | undefined,
  sizes: {
    width?: DataListSize;
    minWidth?: DataListSize;
    maxWidth?: DataListSize;
  }
): CSSProperties | undefined => {
  const vars: CssVars = {
    '--crm-ui-kit-data-list-term-width': toCssSize(sizes.width),
    '--crm-ui-kit-data-list-term-min-width': toCssSize(sizes.minWidth),
    '--crm-ui-kit-data-list-term-max-width': toCssSize(sizes.maxWidth),
  };

  const defined = Object.keys(vars).filter((key) => vars[key] !== undefined);

  if (!defined.length) {
    return style;
  }

  const result: CssVars = {};

  defined.forEach((key) => {
    result[key] = vars[key];
  });

  return { ...result, ...style } as CSSProperties;
};
