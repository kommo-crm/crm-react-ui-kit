import React, { forwardRef, useContext } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { EMPTY_DISPLAY_NAME } from '../../Select.parts';

import { SelectStatusContext } from '../Content/Content.context';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { type SelectStatusThemeType } from '../Status';

import { SelectEmptyProps } from './Empty.props';

import s from '../Status/SelectStatusRow.module.css';

/**
 * Shows its row when no option is shown, unless `Select.Loading` is shown
 * or `Select.Error` is mounted. The `div` with `role="status"` stays empty
 * and takes no place otherwise: a screen reader reads the text that
 * appears in a region it already knows.
 */
export const SelectEmpty = forwardRef<HTMLDivElement, SelectEmptyProps>(
  (props, ref) => {
    const { theme, children, className, ...rest } = props;

    useContentPart(EMPTY_DISPLAY_NAME);

    const { isLoading, isError, optionsCount } =
      useContext(SelectStatusContext);

    const themeClassName = useThemeClassName<SelectStatusThemeType>(theme);

    /**
     * `null` – the options have not reported their number yet: a row shown
     * for one render would move the value from the middle of the list
     * on open.
     */
    const isShown = !isLoading && !isError && optionsCount === 0;

    return (
      <div
        ref={ref}
        className={cx({ [s.row]: isShown }, themeClassName, className)}
        {...rest}
        role="status"
      >
        {isShown && children}
      </div>
    );
  }
);

SelectEmpty.displayName = EMPTY_DISPLAY_NAME;
