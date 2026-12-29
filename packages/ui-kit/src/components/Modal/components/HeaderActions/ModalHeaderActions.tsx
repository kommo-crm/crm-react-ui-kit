import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalHeaderActionsProps } from './HeaderActions.props';
import { type ModalHeaderActionsThemeType } from './HeaderActions.themes';

import s from './ModalHeaderActions.module.css';

const DISPLAY_NAME = 'Modal.HeaderActions';

type El = HTMLDivElement;

export const HeaderActions = forwardRef<El, ModalHeaderActionsProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<ModalHeaderActionsThemeType>(theme);

    const { setHasHeaderActions } = useModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasHeaderActions);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx(s.header_actions, themeClassName, className)}
      />
    );
  }
);

HeaderActions.displayName = DISPLAY_NAME;
