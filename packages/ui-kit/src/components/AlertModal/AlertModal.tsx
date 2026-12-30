import React from 'react';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';
import { useAccept } from '@ui-kit/components/CoreModal/hooks';
import { Modal } from '@ui-kit/components/Modal';

import { createPartAlias } from '@ui-kit/lib/react';
import { hasContent } from '@ui-kit/lib/react/hasContent';

import {
  type AlertModalProps,
  type AlertModalRootProps,
  type AlertModalWindowProps,
} from './AlertModal.props';
import {
  AlertModalCrossCloseButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalTitleTheme,
} from './AlertModal.themes';

const DISPLAY_NAME = 'AlertModal';

const Root = (props: AlertModalRootProps) => {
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

const Window = (props: AlertModalWindowProps) => {
  const {
    title,
    description,
    acceptText,
    closeLabel,
    dialogTheme = AlertModalDialogTheme,
  } = props;

  const { onAcceptClick, onKeyDown } = useAccept(DISPLAY_NAME);

  return (
    <parts.Dialog theme={dialogTheme} onKeyDown={onKeyDown}>
      <parts.Header theme={AlertModalHeaderTheme}>
        <parts.Title theme={AlertModalTitleTheme}>{title}</parts.Title>
        <parts.CrossCloseButton
          theme={AlertModalCrossCloseButtonTheme}
          aria-label={closeLabel}
        />
      </parts.Header>

      {hasContent(description) ? (
        <parts.Description theme={AlertModalDescriptionTheme}>
          {description}
        </parts.Description>
      ) : null}

      <parts.Footer theme={AlertModalFooterTheme}>
        <parts.FooterActions theme={AlertModalFooterActionsTheme}>
          <Button theme={ButtonPrimaryTheme} onClick={onAcceptClick}>
            {acceptText}
          </Button>
        </parts.FooterActions>
      </parts.Footer>
    </parts.Dialog>
  );
};

Window.displayName = `${DISPLAY_NAME}.Window`;

const ReadyAlertModal = (props: AlertModalProps) => {
  return (
    <Root {...props}>
      <Window {...props} />
    </Root>
  );
};

ReadyAlertModal.displayName = DISPLAY_NAME;

/**
 * Tells about an event that needs no decision.
 *
 * With props it is a ready window. A window with another content is built from
 * the parts.
 */
export const AlertModal = Object.assign(ReadyAlertModal, parts);
