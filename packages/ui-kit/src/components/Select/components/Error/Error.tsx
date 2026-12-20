import React, { forwardRef, useContext, useLayoutEffect } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { ERROR_DISPLAY_NAME } from '../../Select.parts';

import {
  SelectStatusContext,
  useSelectListContext,
} from '../Content/Content.context';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { type SelectStatusThemeType } from '../Status';

import { SelectErrorProps } from './Error.props';

import s from '../Status/SelectStatusRow.module.css';

/**
 * While mounted, hides the options and shows its row where it is placed.
 * `Select.Loading` takes precedence: a new request is in progress.
 */
export const SelectError = forwardRef<HTMLDivElement, SelectErrorProps>(
  (props, ref) => {
    const { theme, children, className, ...rest } = props;

    useContentPart(ERROR_DISPLAY_NAME);

    const { registerStatus } = useSelectListContext(ERROR_DISPLAY_NAME);

    const { isLoading } = useContext(SelectStatusContext);

    const themeClassName = useThemeClassName<SelectStatusThemeType>(theme);

    useLayoutEffect(() => registerStatus('error'), [registerStatus]);

    if (isLoading) {
      return null;
    }

    return (
      <div
        ref={ref}
        className={cx(s.row, s.error, themeClassName, className)}
        {...rest}
        role="alert"
      >
        {children}
      </div>
    );
  }
);

SelectError.displayName = ERROR_DISPLAY_NAME;
