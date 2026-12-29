import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { usePaywallModalContext } from '../../PaywallModal.context';

import { type PaywallModalDescriptionProps } from './Description.props';
import { type PaywallModalDescriptionThemeType } from './Description.themes';

import s from './PaywallModalDescription.module.css';

const DISPLAY_NAME = 'PaywallModal.Description';

type El = HTMLDivElement;

export const Description = forwardRef<El, PaywallModalDescriptionProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<PaywallModalDescriptionThemeType>(theme);

    usePaywallModalContext(DISPLAY_NAME);

    return (
      <CoreModal.Description
        {...rest}
        ref={ref}
        className={cx(s.description, themeClassName, className)}
      />
    );
  }
);

Description.displayName = DISPLAY_NAME;
