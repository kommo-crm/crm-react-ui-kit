import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalHeaderProps } from './Header.props';
import { type ModalHeaderThemeType } from './Header.themes';

import s from './ModalHeader.module.css';

const DISPLAY_NAME = 'Modal.Header';

type El = HTMLDivElement;

export const Header = forwardRef<El, ModalHeaderProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<ModalHeaderThemeType>(theme);

  const { hasCloseCrossButton } = useModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        s.header,
        { [s.header_with_close_cross_button]: hasCloseCrossButton },
        themeClassName,
        className
      )}
    />
  );
});

Header.displayName = DISPLAY_NAME;
