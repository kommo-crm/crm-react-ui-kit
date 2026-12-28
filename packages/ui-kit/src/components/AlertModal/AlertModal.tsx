import React from 'react';

import { Modal } from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';

import { type AlertModalRootProps } from './AlertModal.props';

const DISPLAY_NAME = 'AlertModal';

const Root = (props: AlertModalRootProps) => {
  return <Modal.Root {...props} />;
};

Root.displayName = `${DISPLAY_NAME}.Root`;

/**
 * Tells about an event that needs no decision.
 */
export const AlertModal = {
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
  Description: createPartAlias(
    Modal.Description,
    `${DISPLAY_NAME}.Description`
  ),
  Footer: createPartAlias(Modal.Footer, `${DISPLAY_NAME}.Footer`),
  FooterActions: createPartAlias(
    Modal.FooterActions,
    `${DISPLAY_NAME}.FooterActions`
  ),
  Close: createPartAlias(Modal.Close, `${DISPLAY_NAME}.Close`),
};
