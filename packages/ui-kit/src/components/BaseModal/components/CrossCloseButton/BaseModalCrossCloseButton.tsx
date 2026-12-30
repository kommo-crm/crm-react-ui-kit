import React, { forwardRef } from 'react';
import cx from 'classnames';

import CloseIcon from '@ui-kit/icons/close.svg';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type BaseModalCrossCloseButtonProps } from './CrossCloseButton.props';
import { type BaseModalCrossCloseButtonThemeType } from './CrossCloseButton.themes';

import s from './BaseModalCrossCloseButton.module.css';

const DISPLAY_NAME = 'BaseModal.CrossCloseButton';

type El = HTMLButtonElement;

export const CrossCloseButton = forwardRef<El, BaseModalCrossCloseButtonProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<BaseModalCrossCloseButtonThemeType>(theme);

    return (
      <CoreModal.Close
        {...rest}
        ref={ref}
        className={cx(s.cross_close_button, themeClassName, className)}
      >
        <CloseIcon className={s.icon} aria-hidden />
      </CoreModal.Close>
    );
  }
);

CrossCloseButton.displayName = DISPLAY_NAME;
