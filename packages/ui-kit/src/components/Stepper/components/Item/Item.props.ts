import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { StepperItemThemeType } from './Item.themes';

/**
 * `ref`, `className` and the native attributes go to the list item.
 */
export interface StepperItemProps
  extends Omit<
    ComponentPropsWithoutRef<'li'>,
    'children' | 'dangerouslySetInnerHTML' | 'value'
  > {
  /**
   * Object with CSS theme properties.
   */
  theme: StepperItemThemeType;
  /**
   * The value of the step, unique within `Stepper`.
   */
  value: string;
  /**
   * Label of the step. Provide non-interactive content that gives a selectable
   * step an accessible name.
   */
  children: ReactNode;
}
