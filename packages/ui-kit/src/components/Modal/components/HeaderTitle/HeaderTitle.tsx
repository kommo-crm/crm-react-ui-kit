import React, { forwardRef } from 'react';
import cx from 'classnames';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { useModalContext } from '../../Modal.context';

import { styles as s } from '../../Modal.styles';

import { type ModalHeaderTitleProps } from './HeaderTitle.props';

const DISPLAY_NAME = 'Modal.HeaderTitle';

type El = HTMLHeadingElement;

export const HeaderTitle = forwardRef<El, ModalHeaderTitleProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    useModalContext(DISPLAY_NAME);

    return (
      <BaseModal.Title {...rest} ref={ref} className={cx(s.title, className)} />
    );
  }
);

HeaderTitle.displayName = DISPLAY_NAME;
