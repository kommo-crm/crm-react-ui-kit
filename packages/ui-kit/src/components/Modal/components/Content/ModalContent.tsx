import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalContentProps } from './Content.props';
import { type ModalContentThemeType } from './Content.themes';

import s from './ModalContent.module.css';

const DISPLAY_NAME = 'Modal.Content';

type El = HTMLDivElement;

export const Content = forwardRef<El, ModalContentProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<ModalContentThemeType>(theme);

  useModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(s.content, themeClassName, className)}
    />
  );
});

Content.displayName = DISPLAY_NAME;
