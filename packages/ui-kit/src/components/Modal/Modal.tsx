import React, { useState } from 'react';

import { BaseModal } from '@ui-kit/components/BaseModal';

import { createPartAlias } from '@ui-kit/lib/react';

import { type ModalRootProps } from './Modal.props';
import { DISPLAY_NAME, ModalProvider } from './Modal.context';

import { Content } from './components/Content';
import { CrossCloseButton } from './components/CrossCloseButton';
import { Description } from './components/Description';
import { Dialog } from './components/Dialog';
import { Footer } from './components/Footer';
import { FooterActions } from './components/FooterActions';
import { Header } from './components/Header';
import { HeaderActions } from './components/HeaderActions';
import { Subheading } from './components/Subheading';
import { Title } from './components/Title';

const Root = (props: ModalRootProps) => {
  const [hasCrossCloseButton, setHasCrossCloseButton] = useState<boolean>();
  const [hasHeaderActions, setHasHeaderActions] = useState<boolean>();

  return (
    <ModalProvider
      hasCrossCloseButton={hasCrossCloseButton}
      hasHeaderActions={hasHeaderActions}
      setHasCrossCloseButton={setHasCrossCloseButton}
      setHasHeaderActions={setHasHeaderActions}
    >
      <BaseModal.Root {...props} />
    </ModalProvider>
  );
};

Root.displayName = `${DISPLAY_NAME}.Root`;

export const Modal = {
  Root,
  Dialog,
  Header,
  Title,
  HeaderActions,
  CrossCloseButton,
  Subheading,
  Description,
  Content,
  Footer,
  FooterActions,
  Close: createPartAlias(BaseModal.Close, `${DISPLAY_NAME}.Close`),
};
