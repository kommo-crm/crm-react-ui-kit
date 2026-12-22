import type React from 'react';

/**
 * Props of the column of the selected options. `ref`, `className` and
 * the rest of the props go to the `span` of the column.
 */
export interface ValueListProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  /**
   * How many selected options are shown before the text about the rest.
   * A number below 1 shows one option.
   * @default 5
   */
  maxVisibleValues?: number;
  /**
   * Text after the shown options; gets the number of the hidden ones,
   * e.g. `(count) => \`+${count} options\``.
   */
  getMoreLabel: (count: number) => React.ReactNode;
}
