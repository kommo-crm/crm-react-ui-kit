import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useListPlacementContext } from '../List/List.context';

import { type TabLabelProps } from './TabLabel.props';

import s from './InlineTabsTabLabel.module.css';

const DISPLAY_NAME = 'InlineTabs.TabLabel';

/**
 * Label of the tab. Truncated with an ellipsis; in the panel it grows from
 * the theme width.
 */
export const TabLabel = forwardRef<HTMLSpanElement, TabLabelProps>(
  (props, ref) => {
    const { theme, className, children, ...rest } = props;

    const themeClassName = useThemeClassName(theme);

    const { placement } = useListPlacementContext(DISPLAY_NAME);

    return (
      <span
        ref={ref}
        className={cx(
          s.tabLabel,
          placement === 'measure' && s.measure,
          themeClassName,
          className
        )}
        {...rest}
      >
        {children}
      </span>
    );
  }
);

TabLabel.displayName = DISPLAY_NAME;
