import React from 'react';

import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';
import { useAccept } from '@ui-kit/components/CoreModal/hooks';
import { Modal } from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';
import { hasContent } from '@ui-kit/lib/react/hasContent';

import {
  type ConfirmModalProps,
  type ConfirmModalRootProps,
  type ConfirmModalWindowProps,
} from './ConfirmModal.props';
import {
  ConfirmModalCrossCloseButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalTitleTheme,
} from './ConfirmModal.themes';

const DISPLAY_NAME = 'ConfirmModal';

const Root = (props: ConfirmModalRootProps) => {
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

const Window = (props: ConfirmModalWindowProps) => {
  const {
    title,
    description,
    acceptText,
    cancelText,
    closeLabel,
    isDanger = false,
    onAccept,
    dialogTheme = ConfirmModalDialogTheme,
  } = props;

  const { isAccepting, onAcceptClick, onKeyDown } = useAccept(
    DISPLAY_NAME,
    onAccept
  );

  return (
    <parts.Dialog theme={dialogTheme} onKeyDown={onKeyDown}>
      <parts.Header theme={ConfirmModalHeaderTheme}>
        <parts.Title theme={ConfirmModalTitleTheme}>{title}</parts.Title>
        <parts.CrossCloseButton
          theme={ConfirmModalCrossCloseButtonTheme}
          aria-label={closeLabel}
        />
      </parts.Header>

      {hasContent(description) ? (
        <parts.Description theme={ConfirmModalDescriptionTheme}>
          {description}
        </parts.Description>
      ) : null}

      <parts.Footer theme={ConfirmModalFooterTheme}>
        <parts.FooterActions theme={ConfirmModalFooterActionsTheme}>
          <Button
            theme={isDanger ? ButtonDangerPrimaryTheme : ButtonPrimaryTheme}
            isLoading={isAccepting}
            onClick={onAcceptClick}
          >
            {acceptText}
          </Button>
          <parts.Close asChild>
            <Button theme={ButtonSecondaryTheme}>{cancelText}</Button>
          </parts.Close>
        </parts.FooterActions>
      </parts.Footer>
    </parts.Dialog>
  );
};

Window.displayName = `${DISPLAY_NAME}.Window`;

const ReadyConfirmModal = (props: ConfirmModalProps) => {
  return (
    <Root {...props}>
      <Window {...props} />
    </Root>
  );
};

ReadyConfirmModal.displayName = DISPLAY_NAME;

/**
 * Asks whether to run an action.
 *
 * With props it is a ready window. A window with another content is built from
 * the parts.
 */
export const ConfirmModal = Object.assign(ReadyConfirmModal, parts);
