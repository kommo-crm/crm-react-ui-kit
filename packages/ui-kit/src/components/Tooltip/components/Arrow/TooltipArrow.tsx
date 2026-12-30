import React, { forwardRef } from 'react';
import { Arrow as RadixTooltipArrow } from '@radix-ui/react-tooltip';
import cx from 'classnames';

import { Arrow as ArrowPrimitive } from '@ui-kit/components/Arrow';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import type { TooltipArrowProps } from './Arrow.props';

import s from './TooltipArrow.module.css';

const DISPLAY_NAME = 'Tooltip.Arrow';

export const Arrow = forwardRef<SVGSVGElement, TooltipArrowProps>(
  (props, ref) => {
    const { theme, className, borderClassName, ...rest } = props;

    const themeClassName = useThemeClassName(theme);

    return (
      <ArrowPrimitive
        ref={ref}
        as={RadixTooltipArrow}
        width={12}
        height={5}
        className={cx(s.arrow, themeClassName, className)}
        borderClassName={cx(s.arrow_border, themeClassName, borderClassName)}
        {...rest}
      />
    );
  }
);

Arrow.displayName = DISPLAY_NAME;
