import React, { useState } from 'react';

import { BaseModal } from '@ui-kit/components/BaseModal';
import { getContainerTheme } from '@ui-kit/components/BaseModal/lib';

import { createPartAlias } from '@ui-kit/lib/react';

import { type PaywallModalRootProps } from './PaywallModal.props';
import { DISPLAY_NAME, PaywallModalProvider } from './PaywallModal.context';

import { AsideContent } from './components/AsideContent';
import { Content } from './components/Content';
import { Description } from './components/Description';
import { Dialog } from './components/Dialog';
import { Footer } from './components/Footer';
import { FooterActions } from './components/FooterActions';
import { Header } from './components/Header';
import { HeaderTitle } from './components/HeaderTitle';
import { Ribbon } from './components/Ribbon';

const Root = (props: PaywallModalRootProps) => {
  const { theme, children, ...rest } = props;

  const [hasAsideContent, setHasAsideContent] = useState<boolean>();
  const [hasRibbon, setHasRibbon] = useState<boolean>();

  return (
    <PaywallModalProvider
      hasAsideContent={hasAsideContent}
      setHasAsideContent={setHasAsideContent}
      hasRibbon={hasRibbon}
      setHasRibbon={setHasRibbon}
    >
      <BaseModal.Root
        {...rest}
        theme={getContainerTheme(theme, '--crm-ui-kit-paywall-modal-')}
      >
        {children}
      </BaseModal.Root>
    </PaywallModalProvider>
  );
};

Root.displayName = `${DISPLAY_NAME}.Root`;

/**
 * Appears when a feature is not in the plan or a limit is reached.
 */
export const PaywallModal = {
  Root,
  Dialog,
  Ribbon,
  Header,
  HeaderTitle,
  Description,
  Content,
  AsideContent,
  Footer,
  FooterActions,
  Close: createPartAlias(BaseModal.Close, `${DISPLAY_NAME}.Close`),
};
