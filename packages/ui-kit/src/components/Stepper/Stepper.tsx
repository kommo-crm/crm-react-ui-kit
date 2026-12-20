import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import Check from '@ui-kit/icons/stepper-check.svg';
import Chevron from '@ui-kit/icons/stepper-chevron.svg';

import type { StepperProps } from './Stepper.props';

import s from './Stepper.module.css';

const StepperRender = <Id extends string>(
  {
    theme,
    steps,
    step,
    visitedStepIds,
    onStepChange,
    className,
    role = 'list',
    ...rest
  }: StepperProps<Id>,
  ref: React.ForwardedRef<HTMLOListElement>
) => {
  const themeClassName = useThemeClassName(theme);
  const currentIndex = steps.findIndex(({ id }) => id === step);

  return (
    <ol
      {...rest}
      ref={ref}
      role={role}
      className={cx(s.stepper, themeClassName, className)}
    >
      {steps.map((item, index) => {
        const isCurrent = index === currentIndex;
        const isCompleted = index < currentIndex;
        const isAvailable = isCompleted || visitedStepIds?.has(item.id);

        return (
          <li
            key={item.id}
            className={s.item}
            aria-current={isCurrent ? 'step' : undefined}
          >
            {index > 0 && (
              <Chevron aria-hidden="true" className={s.separator} />
            )}
            <span
              aria-hidden="true"
              className={cx(s.indicator, isCompleted && s.completed)}
            >
              {isCompleted ? <Check className={s.check} /> : index + 1}
            </span>
            {onStepChange && isAvailable && !isCurrent ? (
              <button
                type="button"
                className={cx(s.label, s.button)}
                onClick={(event) => {
                  if (!event.defaultPrevented) {
                    onStepChange(item);
                  }
                }}
              >
                {item.title}
              </button>
            ) : (
              <span
                className={cx(
                  s.label,
                  !isCurrent && !isAvailable && s.unvisited
                )}
              >
                {item.title}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
};

const StepperRoot = forwardRef(StepperRender);

StepperRoot.displayName = 'Stepper';

export const Stepper = StepperRoot as {
  <Id extends string = string>(
    props: StepperProps<Id> & React.RefAttributes<HTMLOListElement>
  ): React.ReactElement | null;
  displayName?: string;
};
