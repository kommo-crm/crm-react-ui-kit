import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type IconProps } from './Icon.props';
import { type CheckboxesDropdownIconThemeType } from './Icon.themes';

import s from './CheckboxesDropdownIcon.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Icon';

export const Icon = forwardRef<El, IconProps>((props, ref) => {
  const { theme, className, children, ...rest } = props;

  const themeClassName =
    useThemeClassName<CheckboxesDropdownIconThemeType>(theme);

  return (
    <span {...rest} ref={ref} className={cx(s.icon, themeClassName, className)}>
      {children}
    </span>
  );
});

Icon.displayName = DISPLAY_NAME;
