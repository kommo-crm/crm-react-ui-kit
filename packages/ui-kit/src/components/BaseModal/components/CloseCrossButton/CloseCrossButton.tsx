import React, { forwardRef } from 'react';
import cx from 'classnames';

import CloseIcon from '@ui-kit/icons/close.svg';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { styles as s } from '../../BaseModal.styles';

import { type BaseModalCloseCrossButtonProps } from './CloseCrossButton.props';

const DISPLAY_NAME = 'BaseModal.CloseCrossButton';

type El = HTMLButtonElement;

export const CloseCrossButton = forwardRef<El, BaseModalCloseCrossButtonProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    return (
      <CoreModal.Close
        {...rest}
        ref={ref}
        className={cx(s.close_cross_button, className)}
      >
        <CloseIcon className={s.icon} aria-hidden />
      </CoreModal.Close>
    );
  }
);

CloseCrossButton.displayName = DISPLAY_NAME;
