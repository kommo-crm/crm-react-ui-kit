import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalHeaderProps } from './Header.props';
import { type PaywallModalHeaderThemeType } from './Header.themes';

import s from './PaywallModalHeader.module.css';

const DISPLAY_NAME = 'PaywallModal.Header';

type El = HTMLDivElement;

export const Header = forwardRef<El, PaywallModalHeaderProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<PaywallModalHeaderThemeType>(theme);

  /**
   * With the media the ribbon stands above it, not above the header.
   */
  const { hasAsideContent, hasRibbon } = usePaywallModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        s.header,
        { [s.header_under_ribbon]: hasRibbon && !hasAsideContent },
        themeClassName,
        className
      )}
    />
  );
});

Header.displayName = DISPLAY_NAME;
