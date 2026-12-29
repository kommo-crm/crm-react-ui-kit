import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalHeaderTitleProps } from './HeaderTitle.props';
import { type ModalHeaderTitleThemeType } from './HeaderTitle.themes';

import s from './ModalHeaderTitle.module.css';

const DISPLAY_NAME = 'Modal.HeaderTitle';

type El = HTMLHeadingElement;

export const HeaderTitle = forwardRef<El, ModalHeaderTitleProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName = useThemeClassName<ModalHeaderTitleThemeType>(theme);

    useModalContext(DISPLAY_NAME);

    return (
      <BaseModal.Title
        {...rest}
        ref={ref}
        className={cx(s.title, themeClassName, className)}
      />
    );
  }
);

HeaderTitle.displayName = DISPLAY_NAME;
