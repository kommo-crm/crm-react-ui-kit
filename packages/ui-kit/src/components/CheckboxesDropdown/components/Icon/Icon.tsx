import React, { forwardRef } from 'react';
import cx from 'classnames';

import { type IconProps } from './Icon.props';

import s from './CheckboxesDropdownIcon.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Icon';

export const Icon = forwardRef<El, IconProps>((props, ref) => {
  const { className, children, ...rest } = props;

  return (
    <span {...rest} ref={ref} className={cx(s.icon, className)}>
      {children}
    </span>
  );
});

Icon.displayName = DISPLAY_NAME;
