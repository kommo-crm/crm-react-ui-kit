import React from 'react';

import { Modal } from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';

import { type ErrorModalRootProps } from './ErrorModal.props';

const DISPLAY_NAME = 'ErrorModal';

const Root = (props: ErrorModalRootProps) => {
  return <Modal.Root {...props} />;
};

Root.displayName = `${DISPLAY_NAME}.Root`;

/**
 * Shows an error that interrupted an action.
 */
export const ErrorModal = {
  Root,
  Dialog: createPartAlias(Modal.Dialog, `${DISPLAY_NAME}.Dialog`, {
    /**
     * Makes a screen reader read the text out right away.
     */
    role: 'alertdialog',
  }),
  Header: createPartAlias(Modal.Header, `${DISPLAY_NAME}.Header`),
  HeaderTitle: createPartAlias(
    Modal.HeaderTitle,
    `${DISPLAY_NAME}.HeaderTitle`
  ),
  CloseCrossButton: createPartAlias(
    Modal.CloseCrossButton,
    `${DISPLAY_NAME}.CloseCrossButton`
  ),
  Footer: createPartAlias(Modal.Footer, `${DISPLAY_NAME}.Footer`),
  FooterActions: createPartAlias(
    Modal.FooterActions,
    `${DISPLAY_NAME}.FooterActions`
  ),
};
