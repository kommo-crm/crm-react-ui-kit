import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalTitleProps } from './Title.props';
import { type PaywallModalTitleThemeType } from './Title.themes';

import s from './PaywallModalTitle.module.css';

const DISPLAY_NAME = 'PaywallModal.Title';

type El = HTMLHeadingElement;

export const Title = forwardRef<El, PaywallModalTitleProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<PaywallModalTitleThemeType>(theme);

  usePaywallModalContext(DISPLAY_NAME);

  return (
    <BaseModal.Title
      {...rest}
      ref={ref}
      className={cx(s.title, themeClassName, className)}
    />
  );
});

Title.displayName = DISPLAY_NAME;
