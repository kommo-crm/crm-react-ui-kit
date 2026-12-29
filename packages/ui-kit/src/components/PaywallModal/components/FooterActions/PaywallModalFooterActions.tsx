import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalFooterActionsProps } from './FooterActions.props';
import { type PaywallModalFooterActionsThemeType } from './FooterActions.themes';

import s from './PaywallModalFooterActions.module.css';

const DISPLAY_NAME = 'PaywallModal.FooterActions';

type El = HTMLDivElement;

export const FooterActions = forwardRef<El, PaywallModalFooterActionsProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<PaywallModalFooterActionsThemeType>(theme);

    usePaywallModalContext(DISPLAY_NAME);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx(s.footer_actions, themeClassName, className)}
      />
    );
  }
);

FooterActions.displayName = DISPLAY_NAME;
