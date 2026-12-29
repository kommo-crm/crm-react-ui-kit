import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalHeaderTitleProps } from './HeaderTitle.props';
import { type PaywallModalHeaderTitleThemeType } from './HeaderTitle.themes';

import s from './PaywallModalHeaderTitle.module.css';

const DISPLAY_NAME = 'PaywallModal.HeaderTitle';

type El = HTMLHeadingElement;

export const HeaderTitle = forwardRef<El, PaywallModalHeaderTitleProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<PaywallModalHeaderTitleThemeType>(theme);

    usePaywallModalContext(DISPLAY_NAME);

    return (
      <BaseModal.Title
        {...rest}
        ref={ref}
        className={cx(s.title, themeClassName, className)}
      />
    );
  }
);

HeaderTitle.displayName = DISPLAY_NAME;
