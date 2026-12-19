import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { StepperThemeType } from './Stepper.themes';

export interface StepperStep<Id extends string = string> {
  /**
   * Stable ID, unique within the ordered list.
   */
  id: Id;
  /**
   * Label displayed beside the indicator. Provide non-interactive content
   * that gives a selectable step an accessible name.
   */
  title: ReactNode;
}

export interface StepperProps<Id extends string = string>
  extends Omit<
    ComponentPropsWithoutRef<'ol'>,
    'children' | 'start' | 'reversed' | 'type' | 'dangerouslySetInnerHTML'
  > {
  /**
   * Theme applied to the ordered list, which also receives ref, className
   * and native attributes.
   */
  theme: StepperThemeType;
  /**
   * Steps in display order. Positions before the current step are completed.
   */
  steps: readonly StepperStep<Id>[];
  /**
   * Current step ID. An unknown ID leaves every step numbered.
   */
  step: Id;
  /**
   * Previously visited steps that can also be selected after the current step.
   * @default No additional visited steps.
   */
  visitedStepIds?: ReadonlySet<Id>;
  /**
   * Requests navigation with the original step object. Omit to show read-only progress.
   * To cancel activation before this callback, prevent the click during capture.
   */
  onStepChange?: (step: StepperStep<Id>) => void;
}
