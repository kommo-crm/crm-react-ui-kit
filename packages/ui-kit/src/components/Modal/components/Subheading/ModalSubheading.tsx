import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalSubheadingProps } from './Subheading.props';
import { type ModalSubheadingThemeType } from './Subheading.themes';

import s from './ModalSubheading.module.css';

const DISPLAY_NAME = 'Modal.Subheading';

type El = HTMLDivElement;

export const Subheading = forwardRef<El, ModalSubheadingProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<ModalSubheadingThemeType>(theme);

  const { hasHeaderActions } = useModalContext(DISPLAY_NAME);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        s.subheading,
        { [s.subheading_under_actions]: hasHeaderActions },
        themeClassName,
        className
      )}
    />
  );
});

Subheading.displayName = DISPLAY_NAME;
