import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalTitleProps } from './Title.props';
import { type ModalTitleThemeType } from './Title.themes';

import s from './ModalTitle.module.css';

const DISPLAY_NAME = 'Modal.Title';

type El = HTMLHeadingElement;

export const Title = forwardRef<El, ModalTitleProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<ModalTitleThemeType>(theme);

  useModalContext(DISPLAY_NAME);

  return (
    <BaseModal.Title
      {...rest}
      ref={ref}
      className={cx(s.title, themeClassName, className)}
    />
  );
});

Title.displayName = DISPLAY_NAME;
