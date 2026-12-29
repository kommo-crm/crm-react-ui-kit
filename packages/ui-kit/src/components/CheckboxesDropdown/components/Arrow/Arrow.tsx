import React, { forwardRef, useContext } from 'react';
import cx from 'classnames';

import DropdownArrowIcon from '@ui-kit/icons/dropdownArrow.svg';

import {
  Spinner,
  SpinnerPrimaryTheme,
  type SpinnerTheme,
} from '@ui-kit/components/Spinner';

import { ButtonLoadingContext } from '../Button';

import { type ArrowProps } from './Arrow.props';

import s from './CheckboxesDropdownArrow.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Arrow';

const spinnerTheme: SpinnerTheme = {
  ...SpinnerPrimaryTheme,
  '--crm-ui-kit-spinner-border-color':
    'var(--crm-ui-kit-checkboxes-dropdown-loading-arrow-color)',
};

export const Arrow = forwardRef<El, ArrowProps>((props, ref) => {
  const { className, children, ...rest } = props;

  const isLoading = useContext(ButtonLoadingContext);

  return (
    <span {...rest} ref={ref} className={cx(s.arrow, className)} aria-hidden>
      {isLoading ? (
        <Spinner theme={spinnerTheme} />
      ) : (
        (children ?? <DropdownArrowIcon className={s.icon} />)
      )}
    </span>
  );
});

Arrow.displayName = DISPLAY_NAME;
