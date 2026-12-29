import type React from 'react';

import { type SearchInputThemeType } from './Input.themes';

/**
 * Props of the native input. The query comes from `Search`, so the input
 * takes no `value`, `defaultValue`, `onChange` or `type`.
 */
export interface InputProps
  extends Omit<
    React.ComponentPropsWithoutRef<'input'>,
    'value' | 'defaultValue' | 'onChange' | 'type'
  > {
  /**
   * Object with CSS theme properties.
   */
  theme: SearchInputThemeType;
}
