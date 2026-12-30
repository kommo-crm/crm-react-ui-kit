import React from 'react';

import { Button, ButtonNeutralTheme } from '@ui-kit/components/Button';
import { type ModalChangeDetails } from '@ui-kit/components/CoreModal';
import { useAccept } from '@ui-kit/components/CoreModal/hooks';
import { Modal } from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';
import { hasContent } from '@ui-kit/lib/react/hasContent';

import {
  type SuccessModalProps,
  type SuccessModalRootProps,
  type SuccessModalWindowProps,
} from './SuccessModal.props';
import {
  SuccessModalCrossCloseButtonTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
} from './SuccessModal.themes';

import { Content, SuccessModalContentTheme } from './components/Content';
import { SuccessModalDescriptionTheme } from './components/Description';
import { SuccessModalFooterActionsTheme } from './components/FooterActions';
import { SuccessModalTitleTheme } from './components/Title';

const DISPLAY_NAME = 'SuccessModal';

const Root = (props: SuccessModalRootProps) => {
  return <Modal.Root {...props} />;
};

Root.displayName = `${DISPLAY_NAME}.Root`;

const parts = {
  Root,
  Dialog: createPartAlias(Modal.Dialog, `${DISPLAY_NAME}.Dialog`),
  Header: createPartAlias(Modal.Header, `${DISPLAY_NAME}.Header`),
  Title: createPartAlias(Modal.Title, `${DISPLAY_NAME}.Title`),
  CrossCloseButton: createPartAlias(
    Modal.CrossCloseButton,
    `${DISPLAY_NAME}.CrossCloseButton`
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
  Close: createPartAlias(Modal.Close, `${DISPLAY_NAME}.Close`),
};

const Window = (props: SuccessModalWindowProps) => {
  const {
    title,
    description,
    closeLabel,
    actionText,
    dialogTheme = SuccessModalDialogTheme,
  } = props;

  const { onAcceptClick, onKeyDown } = useAccept(DISPLAY_NAME);

  /**
   * Without the button Enter has nothing to press.
   */
  const handleKeyDown = actionText ? onKeyDown : undefined;

  return (
    <parts.Dialog theme={dialogTheme} onKeyDown={handleKeyDown}>
      <parts.Header theme={SuccessModalHeaderTheme}>
        <parts.CrossCloseButton
          theme={SuccessModalCrossCloseButtonTheme}
          aria-label={closeLabel}
        />
      </parts.Header>

      <parts.Content theme={SuccessModalContentTheme}>
        <parts.Title theme={SuccessModalTitleTheme}>{title}</parts.Title>

        {hasContent(description) ? (
          <parts.Description theme={SuccessModalDescriptionTheme}>
            {description}
          </parts.Description>
        ) : null}
      </parts.Content>

      {actionText ? (
        <parts.Footer theme={SuccessModalFooterTheme}>
          <parts.FooterActions theme={SuccessModalFooterActionsTheme}>
            <Button theme={ButtonNeutralTheme} onClick={onAcceptClick}>
              {actionText}
            </Button>
          </parts.FooterActions>
        </parts.Footer>
      ) : null}
    </parts.Dialog>
  );
};

Window.displayName = `${DISPLAY_NAME}.Window`;

const ReadySuccessModal = (props: SuccessModalProps) => {
  const { onOpenChange, onAction } = props;

  const handleOpenChange = (isOpen: boolean, details: ModalChangeDetails) => {
    onOpenChange?.(isOpen, details);

    if (details.reason === 'accept') {
      onAction?.();
    }
  };

  return (
    <Root {...props} onOpenChange={handleOpenChange}>
      <Window {...props} />
    </Root>
  );
};

ReadySuccessModal.displayName = DISPLAY_NAME;

/**
 * Tells that an action is done. There is no timer inside: to hide the modal by
 * itself, close it from the code.
 *
 * With props it is a ready window. A window with another content is built from
 * the parts.
 */
export const SuccessModal = Object.assign(ReadySuccessModal, parts);
