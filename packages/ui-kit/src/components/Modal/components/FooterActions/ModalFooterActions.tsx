import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalFooterActionsProps } from './FooterActions.props';
import { type ModalFooterActionsThemeType } from './FooterActions.themes';

import s from './ModalFooterActions.module.css';

const DISPLAY_NAME = 'Modal.FooterActions';

type El = HTMLDivElement;

export const FooterActions = forwardRef<El, ModalFooterActionsProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<ModalFooterActionsThemeType>(theme);

    useModalContext(DISPLAY_NAME);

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
