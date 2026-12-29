import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalHeaderProps } from './Header.props';
import { type SideModalHeaderThemeType } from './Header.themes';

import s from './SideModalHeader.module.css';

const DISPLAY_NAME = 'SideModal.Header';

type El = HTMLDivElement;

export const Header = forwardRef<El, SideModalHeaderProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<SideModalHeaderThemeType>(theme);

  useSideModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(s.header, themeClassName, className)}
    />
  );
});

Header.displayName = DISPLAY_NAME;
