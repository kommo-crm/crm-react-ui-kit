import React, { forwardRef, useContext } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import DropdownArrowIcon from '@ui-kit/icons/dropdownArrow.svg';

import {
  Spinner,
  SpinnerPrimaryTheme,
  type SpinnerTheme,
} from '@ui-kit/components/Spinner';

import { ButtonLoadingContext } from '../Button';

import { type ArrowProps } from './Arrow.props';
import { type CheckboxesDropdownArrowThemeType } from './Arrow.themes';

import s from './CheckboxesDropdownArrow.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Arrow';

const spinnerTheme: SpinnerTheme = {
  ...SpinnerPrimaryTheme,
  '--crm-ui-kit-spinner-border-color':
    'var(--crm-ui-kit-checkboxes-dropdown-arrow-loading-color)',
};

export const Arrow = forwardRef<El, ArrowProps>((props, ref) => {
  const { theme, className, children, ...rest } = props;

  const themeClassName =
    useThemeClassName<CheckboxesDropdownArrowThemeType>(theme);

  const isLoading = useContext(ButtonLoadingContext);

  return (
    <span
      {...rest}
      ref={ref}
      className={cx(s.arrow, themeClassName, className)}
      aria-hidden
    >
      {isLoading ? (
        <Spinner theme={spinnerTheme} />
      ) : (
        (children ?? <DropdownArrowIcon className={s.icon} />)
      )}
    </span>
  );
});

Arrow.displayName = DISPLAY_NAME;
