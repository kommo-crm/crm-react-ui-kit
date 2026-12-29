import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import StepperCheckIcon from '@ui-kit/icons/stepperCheck.svg';
import StepperChevronIcon from '@ui-kit/icons/stepperChevron.svg';

import { useStepperContext } from '../../Stepper.context';

import type { StepperItemProps } from './Item.props';

import s from './StepperItem.module.css';

const DISPLAY_NAME = 'Stepper.Item';

export const StepperItem = forwardRef<HTMLLIElement, StepperItemProps>(
  ({ theme, value, children, className, ...rest }, ref) => {
    const themeClassName = useThemeClassName(theme);
    const context = useStepperContext(DISPLAY_NAME);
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
      <li {...rest} ref={ref} className={cx(s.item, themeClassName, className)}>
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

StepperItem.displayName = DISPLAY_NAME;
