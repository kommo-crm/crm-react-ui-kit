import React, { forwardRef } from 'react';
import cx from 'classnames';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useModalContext } from '../../Modal.context';

import { type ModalDescriptionProps } from './Description.props';
import { type ModalDescriptionThemeType } from './Description.themes';

import s from './ModalDescription.module.css';

const DISPLAY_NAME = 'Modal.Description';

type El = HTMLDivElement;

export const Description = forwardRef<El, ModalDescriptionProps>(
  (props, ref) => {
    const { theme, className, ...rest } = props;

    const themeClassName = useThemeClassName<ModalDescriptionThemeType>(theme);

    useModalContext(DISPLAY_NAME);

    return (
      <CoreModal.Description
        {...rest}
        ref={ref}
        className={cx(s.description, themeClassName, className)}
      />
    );
  }
);

Description.displayName = DISPLAY_NAME;
