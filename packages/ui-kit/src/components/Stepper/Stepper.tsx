import React, { forwardRef, useRef, useState } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { DISPLAY_NAME, StepperProvider } from './Stepper.context';
import type { StepperProps, StepperType } from './Stepper.props';
import { StepperItem, type StepperItemProps } from './components/Item';

import s from './Stepper.module.css';

/**
 * Returns the values of `Stepper.Item` elements in display order.
 * `Children.toArray` flattens arrays but keeps fragments and wrappers such as
 * a tooltip, so their `children` are searched here. An item that another
 * component renders itself is not in `children`, and the item throws.
 */
const getStepValues = (children: React.ReactNode): string[] =>
  React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<StepperItemProps>(child)) {
      return [];
    }

    return child.type === StepperItem
      ? [child.props.value]
      : getStepValues(child.props.children);
  });

const StepperRender = (
  {
    theme,
    value: valueProp,
    defaultValue,
    visitedValues: visitedValuesProp = [],
    defaultVisitedValues = [],
    onChange,
    children,
    className,
    role = 'list',
    ...rest
  }: StepperProps,
  ref: React.ForwardedRef<HTMLOListElement>
) => {
  const themeClassName = useThemeClassName(theme);
  const { current: isControlled } = useRef(valueProp !== undefined);
  const [ownState, setOwnState] = useState({
    value: defaultValue,
    visitedValues: defaultVisitedValues,
  });

  const { value, visitedValues } = isControlled
    ? { value: valueProp, visitedValues: visitedValuesProp }
    : ownState;
  const values = getStepValues(children);
  const currentIndex = value === undefined ? -1 : values.indexOf(value);

  const handleSelect = (nextValue: string) => {
    if (!isControlled) {
      /**
       * Keeps the current step and the steps before it selectable after
       * a return to an earlier step.
       */
      const passed = values.slice(0, currentIndex + 1);

      setOwnState({
        value: nextValue,
        visitedValues: [...new Set([...visitedValues, ...passed])],
      });
    }

    onChange?.(nextValue);
  };

  return (
    <StepperProvider
      currentIndex={currentIndex}
      values={values}
      visitedValues={visitedValues}
      isInteractive={!isControlled || Boolean(onChange)}
      onSelect={handleSelect}
    >
      <ol
        {...rest}
        ref={ref}
        role={role}
        className={cx(s.stepper, themeClassName, className)}
      >
        {children}
      </ol>
    </StepperProvider>
  );
};

export const Stepper = forwardRef(StepperRender) as unknown as StepperType;

Stepper.displayName = DISPLAY_NAME;
Stepper.Item = StepperItem;
