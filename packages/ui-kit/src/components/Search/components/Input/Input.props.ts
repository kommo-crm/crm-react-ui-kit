import type React from 'react';

/**
 * Props of the native input. The query comes from `Search`, so the input
 * takes no `value`, `defaultValue`, `onChange` or `type`.
 */
export type InputProps = Omit<
  React.ComponentPropsWithoutRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type'
>;
