import React, { forwardRef } from 'react';
import cx from 'classnames';

import CloseIcon from '@ui-kit/icons/close.svg';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';

import { useSideModalContext } from '../../SideModal.context';

import { styles as s } from '../../SideModal.styles';

import { type SideModalCloseCrossButtonProps } from './CloseCrossButton.props';

const DISPLAY_NAME = 'SideModal.CloseCrossButton';

type El = HTMLButtonElement;

export const CloseCrossButton = forwardRef<El, SideModalCloseCrossButtonProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    const { setHasCloseCrossButton } = useSideModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasCloseCrossButton);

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
