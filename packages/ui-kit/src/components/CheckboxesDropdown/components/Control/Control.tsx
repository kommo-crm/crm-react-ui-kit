import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type ControlProps } from './Control.props';

import s from './CheckboxesDropdownControl.module.css';

type El = HTMLDivElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Control';

export const Control = forwardRef<El, ControlProps>((props, ref) => {
  const { className, children, ...rest } = props;

  const { isInvalid, isDisabled } = useCheckboxesDropdownContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        s.control,
        { [s.invalid]: isInvalid, [s.disabled]: isDisabled },
        className
      )}
    >
      {children}
    </div>
  );
});

Control.displayName = DISPLAY_NAME;
