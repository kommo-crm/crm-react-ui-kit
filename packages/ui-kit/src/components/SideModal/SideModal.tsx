import React, { useState } from 'react';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { createPartAlias } from '@ui-kit/lib/react';

import { type SideModalRootProps } from './SideModal.props';
import { DISPLAY_NAME, SideModalProvider } from './SideModal.context';

import { Content } from './components/Content';
import { CrossCloseButton } from './components/CrossCloseButton';
import { Dialog } from './components/Dialog';
import { Footer } from './components/Footer';
import { FooterActions } from './components/FooterActions';
import { Header } from './components/Header';
import { HeaderActions } from './components/HeaderActions';
import { Title } from './components/Title';

const Root = (props: SideModalRootProps) => {
  const [hasCrossCloseButton, setHasCrossCloseButton] = useState<boolean>();

  return (
    <SideModalProvider
      hasCrossCloseButton={hasCrossCloseButton}
      setHasCrossCloseButton={setHasCrossCloseButton}
    >
      <CoreModal.Root {...props} />
    </SideModalProvider>
  );
};

Root.displayName = `${DISPLAY_NAME}.Root`;

export const SideModal = {
  Root,
  Dialog,
  CrossCloseButton,
  Header,
  Title,
  HeaderActions,
  Content,
  Footer,
  FooterActions,
  Close: createPartAlias(CoreModal.Close, `${DISPLAY_NAME}.Close`),
};
