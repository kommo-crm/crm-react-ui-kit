import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type ButtonProps } from './Button.props';

import s from './CheckboxesDropdownButton.module.css';

type El = HTMLDivElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Button';

export const Button = forwardRef<El, ButtonProps>((props, ref) => {
  const { className, children, ...rest } = props;

  const { isInvalid, isDisabled } = useCheckboxesDropdownContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        s.button,
        { [s.invalid]: isInvalid, [s.disabled]: isDisabled },
        className
      )}
    >
      {children}
    </div>
  );
});

Button.displayName = DISPLAY_NAME;
