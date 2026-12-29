import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalFooterProps } from './Footer.props';
import { type PaywallModalFooterThemeType } from './Footer.themes';

import s from './PaywallModalFooter.module.css';

const DISPLAY_NAME = 'PaywallModal.Footer';

type El = HTMLDivElement;

export const Footer = forwardRef<El, PaywallModalFooterProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<PaywallModalFooterThemeType>(theme);

  usePaywallModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(s.footer, themeClassName, className)}
    />
  );
});

Footer.displayName = DISPLAY_NAME;
