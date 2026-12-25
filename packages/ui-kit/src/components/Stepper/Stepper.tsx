import React, { forwardRef, useRef, useState } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import StepperCheckIcon from '@ui-kit/icons/stepperCheck.svg';
import StepperChevronIcon from '@ui-kit/icons/stepperChevron.svg';

import {
  DISPLAY_NAME,
  StepperProvider,
  useStepperContext,
} from './Stepper.context';
import type {
  StepperItemProps,
  StepperProps,
  StepperType,
} from './Stepper.props';

import s from './Stepper.module.css';

const ITEM_DISPLAY_NAME = 'Stepper.Item';

export const Item = forwardRef<HTMLLIElement, StepperItemProps>(
  ({ value, children, className, ...rest }, ref) => {
    const context = useStepperContext(ITEM_DISPLAY_NAME);
    const index = context.values.indexOf(value);

    if (index < 0) {
      throw new Error(
        '`Stepper.Item` must be in the JSX inside `Stepper`, directly or in wrappers: an item that another component renders itself has no number'
      );
    }

    const isCurrent = index === context.currentIndex;
    const isCompleted = index < context.currentIndex;
    const isAvailable = isCompleted || context.visitedValues.includes(value);
    const ariaCurrent = isCurrent ? 'step' : undefined;

    return (
      <li {...rest} ref={ref} className={cx(s.item, className)}>
        {index > 0 && (
          <StepperChevronIcon aria-hidden="true" className={s.separator} />
        )}
        <span
          aria-hidden="true"
          className={cx(s.indicator, isCompleted && s.completed)}
        >
          {isCompleted ? <StepperCheckIcon className={s.check} /> : index + 1}
        </span>
        {context.isInteractive && (isAvailable || isCurrent) ? (
          <button
            type="button"
            aria-current={ariaCurrent}
            className={cx(s.label, s.button, !isCurrent && s.available)}
            onClick={(event) => {
              if (!event.defaultPrevented && !isCurrent) {
                context.onSelect(value);
              }
            }}
          >
            {children}
          </button>
        ) : (
          <span
            aria-current={ariaCurrent}
            className={cx(s.label, !isCurrent && !isAvailable && s.unvisited)}
          >
            {children}
          </span>
        )}
      </li>
    );
  }
);

Item.displayName = ITEM_DISPLAY_NAME;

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

    return child.type === Item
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
Stepper.Item = Item;
