import React, { forwardRef } from 'react';
import cx from 'classnames';

import DropdownArrowIcon from '@ui-kit/icons/dropdownArrow.svg';

import {
  Spinner,
  SpinnerPrimaryTheme,
  type SpinnerTheme,
} from '@ui-kit/components/Spinner';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type ArrowProps } from './Arrow.props';

import s from './CheckboxesDropdownArrow.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Arrow';

const spinnerTheme: SpinnerTheme = {
  ...SpinnerPrimaryTheme,
  '--crm-ui-kit-spinner-border-color':
    'var(--crm-ui-kit-checkboxes-dropdown-spinner-color)',
};

export const Arrow = forwardRef<El, ArrowProps>((props, ref) => {
  const { className, children, ...rest } = props;

  const { isLoading } = useCheckboxesDropdownContext(DISPLAY_NAME);

  const getContent = () => {
    if (isLoading) {
      return <Spinner theme={spinnerTheme} />;
    }

    return children ?? <DropdownArrowIcon className={s.icon} />;
  };

  return (
    <span {...rest} ref={ref} className={cx(s.arrow, className)} aria-hidden>
      {getContent()}
    </span>
  );
});

Arrow.displayName = DISPLAY_NAME;
