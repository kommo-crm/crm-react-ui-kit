import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalFooterProps } from './Footer.props';
import { type ModalFooterThemeType } from './Footer.themes';

import s from './ModalFooter.module.css';

const DISPLAY_NAME = 'Modal.Footer';

type El = HTMLDivElement;

export const Footer = forwardRef<El, ModalFooterProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<ModalFooterThemeType>(theme);

  useModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(s.footer, themeClassName, className)}
    />
  );
});

Footer.displayName = DISPLAY_NAME;
