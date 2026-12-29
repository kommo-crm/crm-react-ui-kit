import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalFooterActionsProps } from './FooterActions.props';
import { type SideModalFooterActionsThemeType } from './FooterActions.themes';

import s from './SideModalFooterActions.module.css';

const DISPLAY_NAME = 'SideModal.FooterActions';

type El = HTMLDivElement;

export const FooterActions = forwardRef<El, SideModalFooterActionsProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<SideModalFooterActionsThemeType>(theme);

    useSideModalContext(DISPLAY_NAME);

    return (
      <div
        {...rest}
        ref={ref}
        className={cx(s.footer_actions, themeClassName, className)}
      />
    );
  }
);

FooterActions.displayName = DISPLAY_NAME;
