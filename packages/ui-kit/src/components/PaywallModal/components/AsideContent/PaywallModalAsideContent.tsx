import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalAsideContentProps } from './AsideContent.props';
import { type PaywallModalAsideContentThemeType } from './AsideContent.themes';

import s from './PaywallModalAsideContent.module.css';

const DISPLAY_NAME = 'PaywallModal.AsideContent';

type El = HTMLDivElement;

export const AsideContent = forwardRef<El, PaywallModalAsideContentProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<PaywallModalAsideContentThemeType>(theme);

    const { setHasAsideContent } = usePaywallModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasAsideContent);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx(s.aside_content, themeClassName, className)}
      />
    );
  }
);

AsideContent.displayName = DISPLAY_NAME;
