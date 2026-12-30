import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalTitleProps } from './Title.props';
import { type SideModalTitleThemeType } from './Title.themes';

import s from './SideModalTitle.module.css';

const DISPLAY_NAME = 'SideModal.Title';

type El = HTMLHeadingElement;

export const Title = forwardRef<El, SideModalTitleProps>((props, ref) => {
  const { theme, className, ...rest } = props;

  const themeClassName = useThemeClassName<SideModalTitleThemeType>(theme);

  useSideModalContext(DISPLAY_NAME);

  return (
    <CoreModal.Title
      {...rest}
      ref={ref}
      className={cx(s.title, themeClassName, className)}
    />
  );
});

Title.displayName = DISPLAY_NAME;
