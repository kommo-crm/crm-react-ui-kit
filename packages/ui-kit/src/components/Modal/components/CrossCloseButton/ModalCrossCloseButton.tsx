import React, { forwardRef } from 'react';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';

import { useModalContext } from '../../Modal.context';

import { type ModalCrossCloseButtonProps } from './CrossCloseButton.props';

const DISPLAY_NAME = 'Modal.CrossCloseButton';

type El = HTMLButtonElement;

export const CrossCloseButton = forwardRef<El, ModalCrossCloseButtonProps>(
  (props, ref) => {
    const { setHasCrossCloseButton } = useModalContext(DISPLAY_NAME);

    useRegisteredPart(true, setHasCrossCloseButton);

    return <BaseModal.CrossCloseButton {...props} ref={ref} />;
  }
);

CrossCloseButton.displayName = DISPLAY_NAME;
