import type {
  ComponentPropsWithoutRef,
  ForwardRefExoticComponent,
  ReactElement,
  ReactNode,
  RefAttributes,
} from 'react';

import type { StepperThemeType } from './Stepper.themes';

interface StepperBaseProps<Value extends string>
  extends Omit<
    ComponentPropsWithoutRef<'ol'>,
    | 'children'
    | 'dangerouslySetInnerHTML'
    | 'defaultValue'
    | 'onChange'
    | 'reversed'
    | 'start'
    | 'type'
  > {
  /**
   * Object with CSS theme properties.
   */
  theme: StepperThemeType;
  /**
   * `Stepper.Item` elements in display order, directly or inside arrays,
   * fragments and wrappers such as a tooltip. The order sets the numbers and
   * the completed steps.
   */
  children: ReactNode;
  /**
   * Called with the value of the step that the user selects. Selecting the
   * current step does not call it. A controlled `Stepper` without it is
   * read-only: its steps are plain text. To cancel a selection, call
   * `event.preventDefault()` in `onClickCapture` of `Stepper` or
   * `Stepper.Item`: `onClick` runs after the selection.
   */
  onChange?: (value: Value) => void;
}

export interface ControlledStepperProps<Value extends string = string>
  extends StepperBaseProps<Value> {
  /**
   * The value of the current step when it is stored by the parent (controlled
   * mode). The steps before it are completed. With a value that no step has,
   * there is no current step and no completed steps.
   */
  value: Value;
  /**
   * Values of the steps after the current one that the user can also select.
   * The parent stores them together with `value`: `Stepper` does not add the
   * steps that were current. By default the user can return only to the steps
   * before the current one.
   * @default []
   */
  visitedValues?: readonly Value[];
  /**
   * Not allowed together with `value`.
   */
  defaultValue?: never;
  /**
   * Not allowed together with `value`.
   */
  defaultVisitedValues?: never;
}

export interface UncontrolledStepperProps<Value extends string = string>
  extends StepperBaseProps<Value> {
  /**
   * The value of the step that is current on the first render when `Stepper`
   * stores the current step itself (uncontrolled mode). The current step and
   * the steps before it stay selectable after a return to an earlier step.
   * To start over, change `key`.
   */
  defaultValue: Value;
  /**
   * Values of the steps after `defaultValue` that the user can select from
   * the first render.
   * @default []
   */
  defaultVisitedValues?: readonly Value[];
  /**
   * Not allowed together with `defaultValue`.
   */
  value?: never;
  /**
   * Not allowed together with `defaultValue`.
   */
  visitedValues?: never;
}

/**
 * `ref`, `className` and the native attributes go to the ordered list. The mode
 * is chosen on mount and does not change while `Stepper` is mounted.
 */
export type StepperProps<Value extends string = string> =
  | ControlledStepperProps<Value>
  | UncontrolledStepperProps<Value>;

/**
 * `ref`, `className` and the native attributes go to the list item.
 */
export interface StepperItemProps
  extends Omit<
    ComponentPropsWithoutRef<'li'>,
    'children' | 'dangerouslySetInnerHTML' | 'value'
  > {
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

export interface StepperContextProps {
  /**
   * Position of the current step in `values`; -1 — no step is current.
   */
  currentIndex: number;
  /**
   * Values of all steps in display order.
   */
  values: readonly string[];
  /**
   * Values of the steps that can be selected in addition to the steps before
   * the current one. May include the current step and values that no step has.
   */
  visitedValues: readonly string[];
  /**
   * Whether the available steps are buttons.
   */
  isInteractive: boolean;
  /**
   * Callback on the selection of a step that is not current.
   */
  onSelect: (value: string) => void;
}

export type StepperType = {
  <Value extends string = string>(
    props: StepperProps<Value> & RefAttributes<HTMLOListElement>
  ): ReactElement | null;
  /**
   * Name of the component in React DevTools.
   */
  displayName?: string;
  /**
   * Step of the process.
   */
  Item: ForwardRefExoticComponent<
    StepperItemProps & RefAttributes<HTMLLIElement>
  >;
};
