import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useSideModalContext } from '../../SideModal.context';

import { type SideModalHeaderTitleProps } from './HeaderTitle.props';
import { type SideModalHeaderTitleThemeType } from './HeaderTitle.themes';

import s from './SideModalHeaderTitle.module.css';

const DISPLAY_NAME = 'SideModal.HeaderTitle';

type El = HTMLHeadingElement;

export const HeaderTitle = forwardRef<El, SideModalHeaderTitleProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName =
      useThemeClassName<SideModalHeaderTitleThemeType>(theme);

    useSideModalContext(DISPLAY_NAME);

    return (
      <CoreModal.Title
        {...rest}
        ref={ref}
        className={cx(s.title, themeClassName, className)}
      />
    );
  }
);

HeaderTitle.displayName = DISPLAY_NAME;
