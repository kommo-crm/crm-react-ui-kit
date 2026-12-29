import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalHeaderActionsProps } from './HeaderActions.props';
import { type SideModalHeaderActionsThemeType } from './HeaderActions.themes';

import s from './SideModalHeaderActions.module.css';

const DISPLAY_NAME = 'SideModal.HeaderActions';

type El = HTMLDivElement;

export const HeaderActions = forwardRef<El, SideModalHeaderActionsProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<SideModalHeaderActionsThemeType>(theme);

    useSideModalContext(DISPLAY_NAME);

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
