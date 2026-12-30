import React from 'react';

import { Button, ButtonNeutralTheme } from '@ui-kit/components/Button';
import { type ModalChangeDetails } from '@ui-kit/components/CoreModal';
import { useAccept } from '@ui-kit/components/CoreModal/hooks';
import { Modal } from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';
import { hasContent } from '@ui-kit/lib/react/hasContent';

import {
  type ErrorModalProps,
  type ErrorModalRootProps,
  type ErrorModalWindowProps,
} from './ErrorModal.props';
import {
  ErrorModalCrossCloseButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterTheme,
} from './ErrorModal.themes';

import { ErrorModalDescriptionTheme } from './components/Description';
import { ErrorModalFooterActionsTheme } from './components/FooterActions';
import { ErrorModalHeaderTheme } from './components/Header';
import { ErrorModalTitleTheme } from './components/Title';

const DISPLAY_NAME = 'ErrorModal';

const Root = (props: ErrorModalRootProps) => {
  return <Modal.Root {...props} />;
};

Root.displayName = `${DISPLAY_NAME}.Root`;

const parts = {
  Root,
  Dialog: createPartAlias(Modal.Dialog, `${DISPLAY_NAME}.Dialog`, {
    /**
     * Makes a screen reader read the text out right away.
     */
    role: 'alertdialog',
  }),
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
  Footer: createPartAlias(Modal.Footer, `${DISPLAY_NAME}.Footer`),
  FooterActions: createPartAlias(
    Modal.FooterActions,
    `${DISPLAY_NAME}.FooterActions`
  ),
  Close: createPartAlias(Modal.Close, `${DISPLAY_NAME}.Close`),
};

const Window = (props: ErrorModalWindowProps) => {
  const {
    title,
    description,
    closeLabel,
    actionText,
    dialogTheme = ErrorModalDialogTheme,
  } = props;

  const { onAcceptClick, onKeyDown } = useAccept(DISPLAY_NAME);

  /**
   * Without the button Enter has nothing to press.
   */
  const handleKeyDown = actionText ? onKeyDown : undefined;

  return (
    <parts.Dialog theme={dialogTheme} onKeyDown={handleKeyDown}>
      <parts.Header theme={ErrorModalHeaderTheme}>
        <parts.Title theme={ErrorModalTitleTheme}>{title}</parts.Title>
        <parts.CrossCloseButton
          theme={ErrorModalCrossCloseButtonTheme}
          aria-label={closeLabel}
        />
      </parts.Header>

      {hasContent(description) ? (
        <parts.Description theme={ErrorModalDescriptionTheme}>
          {description}
        </parts.Description>
      ) : null}

      {actionText ? (
        <parts.Footer theme={ErrorModalFooterTheme}>
          <parts.FooterActions theme={ErrorModalFooterActionsTheme}>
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

const ReadyErrorModal = (props: ErrorModalProps) => {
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

ReadyErrorModal.displayName = DISPLAY_NAME;

/**
 * Shows an error that interrupted an action.
 *
 * With props it is a ready window. A window with another content is built from
 * the parts.
 */
export const ErrorModal = Object.assign(ReadyErrorModal, parts);
