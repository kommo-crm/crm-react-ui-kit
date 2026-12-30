import React, { useState } from 'react';

import { BaseModal } from '@ui-kit/components/BaseModal';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';
import { useCoreModalContext } from '@ui-kit/components/CoreModal/CoreModal.context';
import { useAccept } from '@ui-kit/components/CoreModal/hooks';

import { createPartAlias } from '@ui-kit/lib/react';
import { hasContent } from '@ui-kit/lib/react/hasContent';

import {
  type PaywallModalProps,
  type PaywallModalRootProps,
  type PaywallModalWindowProps,
} from './PaywallModal.props';
import { DISPLAY_NAME, PaywallModalProvider } from './PaywallModal.context';

import { Content } from './components/Content';
import {
  Description,
  PaywallModalDescriptionTheme,
} from './components/Description';
import { Dialog, PaywallModalDialogSmallTheme } from './components/Dialog';
import { Footer, PaywallModalFooterTheme } from './components/Footer';
import {
  FooterActions,
  PaywallModalFooterActionsTheme,
} from './components/FooterActions';
import { Header, PaywallModalHeaderTheme } from './components/Header';
import { Image } from './components/Image';
import { PaywallModalRibbonTheme, Ribbon } from './components/Ribbon';
import { PaywallModalTitleTheme, Title } from './components/Title';

const Root = (props: PaywallModalRootProps) => {
  const [hasImage, setHasImage] = useState<boolean>();
  const [hasRibbon, setHasRibbon] = useState<boolean>();

  return (
    <PaywallModalProvider
      hasImage={hasImage}
      setHasImage={setHasImage}
      hasRibbon={hasRibbon}
      setHasRibbon={setHasRibbon}
    >
      <BaseModal.Root {...props} />
    </PaywallModalProvider>
  );
};

Root.displayName = `${DISPLAY_NAME}.Root`;

const parts = {
  Root,
  Dialog,
  Ribbon,
  Header,
  Title,
  Description,
  Content,
  Image,
  Footer,
  FooterActions,
  Close: createPartAlias(BaseModal.Close, `${DISPLAY_NAME}.Close`),
};

const Window = (props: PaywallModalWindowProps) => {
  const {
    ribbonText,
    title,
    description,
    acceptText,
    onAccept,
    cancelText,
    onCancel,
    dialogTheme = PaywallModalDialogSmallTheme,
  } = props;

  const { onCloseRequest } = useCoreModalContext(DISPLAY_NAME);

  const { isAccepting, onAcceptClick, onKeyDown } = useAccept(
    DISPLAY_NAME,
    onAccept
  );

  const handleCancelClick = () => {
    onCloseRequest('close');
    onCancel?.();
  };

  return (
    <parts.Dialog theme={dialogTheme} onKeyDown={onKeyDown}>
      {ribbonText ? (
        <parts.Ribbon theme={PaywallModalRibbonTheme}>
          {ribbonText}
        </parts.Ribbon>
      ) : null}

      <parts.Header theme={PaywallModalHeaderTheme}>
        <parts.Title theme={PaywallModalTitleTheme}>{title}</parts.Title>
      </parts.Header>

      {hasContent(description) ? (
        <parts.Description theme={PaywallModalDescriptionTheme}>
          {description}
        </parts.Description>
      ) : null}

      <parts.Footer theme={PaywallModalFooterTheme}>
        <parts.FooterActions theme={PaywallModalFooterActionsTheme}>
          <Button
            theme={ButtonPrimaryTheme}
            isLoading={isAccepting}
            onClick={onAcceptClick}
          >
            {acceptText}
          </Button>

          {cancelText ? (
            <Button theme={ButtonSecondaryTheme} onClick={handleCancelClick}>
              {cancelText}
            </Button>
          ) : null}
        </parts.FooterActions>
      </parts.Footer>
    </parts.Dialog>
  );
};

Window.displayName = `${DISPLAY_NAME}.Window`;

const ReadyPaywallModal = (props: PaywallModalProps) => {
  return (
    <Root {...props}>
      <Window {...props} />
    </Root>
  );
};

ReadyPaywallModal.displayName = DISPLAY_NAME;

/**
 * Appears when a feature is not in the plan or a limit is reached.
 *
 * With props it is a ready window. A window with another content is built from
 * the parts.
 */
export const PaywallModal = Object.assign(ReadyPaywallModal, parts);
