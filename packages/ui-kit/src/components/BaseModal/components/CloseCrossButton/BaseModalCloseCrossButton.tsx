import React, { forwardRef } from 'react';
import cx from 'classnames';

import CloseIcon from '@ui-kit/icons/close.svg';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type BaseModalCloseCrossButtonProps } from './CloseCrossButton.props';
import { type BaseModalCloseCrossButtonThemeType } from './CloseCrossButton.themes';

import s from './BaseModalCloseCrossButton.module.css';

const DISPLAY_NAME = 'BaseModal.CloseCrossButton';

type El = HTMLButtonElement;

export const CloseCrossButton = forwardRef<El, BaseModalCloseCrossButtonProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<BaseModalCloseCrossButtonThemeType>(theme);

    return (
      <CoreModal.Close
        {...rest}
        ref={ref}
        className={cx(s.close_cross_button, themeClassName, className)}
      >
        <CloseIcon className={s.icon} aria-hidden />
      </CoreModal.Close>
    );
  }
);

CloseCrossButton.displayName = DISPLAY_NAME;
