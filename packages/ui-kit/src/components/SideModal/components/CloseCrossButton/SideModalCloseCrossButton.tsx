import React, { forwardRef } from 'react';
import cx from 'classnames';

import CloseIcon from '@ui-kit/icons/close.svg';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalCloseCrossButtonProps } from './CloseCrossButton.props';
import { type SideModalCloseCrossButtonThemeType } from './CloseCrossButton.themes';

import s from './SideModalCloseCrossButton.module.css';

const DISPLAY_NAME = 'SideModal.CloseCrossButton';

type El = HTMLButtonElement;

export const CloseCrossButton = forwardRef<El, SideModalCloseCrossButtonProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<SideModalCloseCrossButtonThemeType>(theme);

    const { setHasCloseCrossButton } = useSideModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasCloseCrossButton);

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
