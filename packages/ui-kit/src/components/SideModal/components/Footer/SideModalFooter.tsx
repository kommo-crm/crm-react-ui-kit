import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalFooterProps } from './Footer.props';
import { type SideModalFooterThemeType } from './Footer.themes';

import s from './SideModalFooter.module.css';

const DISPLAY_NAME = 'SideModal.Footer';

type El = HTMLDivElement;

export const Footer = forwardRef<El, SideModalFooterProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<SideModalFooterThemeType>(theme);

  useSideModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(s.footer, themeClassName, className)}
    />
  );
});

Footer.displayName = DISPLAY_NAME;
