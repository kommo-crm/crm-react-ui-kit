import React from 'react';

import { Modal } from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';

import { type SuccessModalRootProps } from './SuccessModal.props';

import { Content } from './components/Content';

const DISPLAY_NAME = 'SuccessModal';

const Root = (props: SuccessModalRootProps) => {
  return <Modal.Root {...props} />;
};

Root.displayName = `${DISPLAY_NAME}.Root`;

/**
 * Tells that an action is done.
 */
export const SuccessModal = {
  Root,
  Dialog: createPartAlias(Modal.Dialog, `${DISPLAY_NAME}.Dialog`),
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
  Content,
  Footer: createPartAlias(Modal.Footer, `${DISPLAY_NAME}.Footer`),
  FooterActions: createPartAlias(
    Modal.FooterActions,
    `${DISPLAY_NAME}.FooterActions`
  ),
};
