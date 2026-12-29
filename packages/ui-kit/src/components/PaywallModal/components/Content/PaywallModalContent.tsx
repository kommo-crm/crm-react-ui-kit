import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalContentProps } from './Content.props';
import { type PaywallModalContentThemeType } from './Content.themes';

import s from './PaywallModalContent.module.css';

const DISPLAY_NAME = 'PaywallModal.Content';

type El = HTMLDivElement;

export const Content = forwardRef<El, PaywallModalContentProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<PaywallModalContentThemeType>(theme);

    usePaywallModalContext(DISPLAY_NAME);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx(s.content, themeClassName, className)}
      />
    );
  }
);

Content.displayName = DISPLAY_NAME;
