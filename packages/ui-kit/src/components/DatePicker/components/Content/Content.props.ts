import type { ComponentPropsWithoutRef } from 'react';

/**
 * className, style, ref and native attributes target the popup surface. It has
 * `role="dialog"` and `aria-label="Calendar"` unless they are passed, and no
 * `z-index` of its own.
 */
export type DatePickerContentProps = ComponentPropsWithoutRef<'div'>;
