import React, { forwardRef } from 'react';
import cx from 'classnames';

import CloseIcon from '@ui-kit/icons/close.svg';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalCrossCloseButtonProps } from './CrossCloseButton.props';
import { type SideModalCrossCloseButtonThemeType } from './CrossCloseButton.themes';

import s from './SideModalCrossCloseButton.module.css';

const DISPLAY_NAME = 'SideModal.CrossCloseButton';

type El = HTMLButtonElement;

export const CrossCloseButton = forwardRef<El, SideModalCrossCloseButtonProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<SideModalCrossCloseButtonThemeType>(theme);

    const { setHasCrossCloseButton } = useSideModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasCrossCloseButton);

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
