import React, { forwardRef } from 'react';
import cx from 'classnames';

import { type OptionProps } from './Option.props';

import s from './CheckboxesDropdownOption.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Option';

export const Option = forwardRef<El, OptionProps>((props, ref) => {
  const { className, children, title, ...rest } = props;

  return (
    <span
      {...rest}
      ref={ref}
      className={cx(s.option, className)}
      title={title ?? (typeof children === 'string' ? children : undefined)}
    >
      {children}
    </span>
  );
});

Option.displayName = DISPLAY_NAME;
