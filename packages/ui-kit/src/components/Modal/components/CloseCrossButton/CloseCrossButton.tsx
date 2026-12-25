import React, { forwardRef } from 'react';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';

import { useModalContext } from '../../Modal.context';

import { type ModalCloseCrossButtonProps } from './CloseCrossButton.props';

const DISPLAY_NAME = 'Modal.CloseCrossButton';

type El = HTMLButtonElement;

export const CloseCrossButton = forwardRef<El, ModalCloseCrossButtonProps>(
  (props, ref) => {
    const { setHasCloseCrossButton } = useModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasCloseCrossButton);

    return <BaseModal.CloseCrossButton {...props} ref={ref} />;
  }
);

CloseCrossButton.displayName = DISPLAY_NAME;
