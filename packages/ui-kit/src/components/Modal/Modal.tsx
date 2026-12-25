import React, { useState } from 'react';

import { BaseModal } from '@ui-kit/components/BaseModal';
import { getContainerTheme } from '@ui-kit/components/BaseModal/lib';

import { createPartAlias } from '@ui-kit/lib/react';

import { type ModalRootProps } from './Modal.props';
import { DISPLAY_NAME, ModalProvider } from './Modal.context';

import { AsideContent } from './components/AsideContent';
import { Content } from './components/Content';
import { Description } from './components/Description';
import { Dialog } from './components/Dialog';
import { Footer } from './components/Footer';
import { FooterActions } from './components/FooterActions';
import { Header } from './components/Header';
import { HeaderActions } from './components/HeaderActions';
import { HeaderTitle } from './components/HeaderTitle';
import { CloseCrossButton } from './components/CloseCrossButton';
import { Subheading } from './components/Subheading';

const Root = (props: ModalRootProps) => {
  const { theme, children, ...rest } = props;

  const [hasCloseCrossButton, setHasCloseCrossButton] = useState<boolean>();
  const [hasAsideContent, setHasAsideContent] = useState<boolean>();

  return (
    <ModalProvider
      hasCloseCrossButton={hasCloseCrossButton}
      hasAsideContent={hasAsideContent}
      setHasCloseCrossButton={setHasCloseCrossButton}
      setHasAsideContent={setHasAsideContent}
    >
      <BaseModal.Root
        {...rest}
        theme={getContainerTheme(theme, '--crm-ui-kit-modal-')}
      >
        {children}
      </BaseModal.Root>
    </ModalProvider>
  );
};

Root.displayName = `${DISPLAY_NAME}.Root`;

export const Modal = {
  Root,
  Dialog,
  Header,
  HeaderTitle,
  HeaderActions,
  CloseCrossButton,
  Subheading,
  Description,
  Content,
  AsideContent,
  Footer,
  FooterActions,
  Close: createPartAlias(BaseModal.Close, `${DISPLAY_NAME}.Close`),
};
