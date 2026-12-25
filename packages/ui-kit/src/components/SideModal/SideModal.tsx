import React, { useState } from 'react';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { createPartAlias } from '@ui-kit/lib/react';

import { type SideModalRootProps } from './SideModal.props';
import { type SideModalThemeType } from './SideModal.themes';
import { DISPLAY_NAME, SideModalProvider } from './SideModal.context';

import { CloseCrossButton } from './components/CloseCrossButton';
import { Content } from './components/Content';
import { Dialog } from './components/Dialog';
import { Footer } from './components/Footer';
import { FooterActions } from './components/FooterActions';
import { Header } from './components/Header';
import { HeaderActions } from './components/HeaderActions';
import { HeaderTitle } from './components/HeaderTitle';

const Root = (props: SideModalRootProps) => {
  const { theme, children, ...rest } = props;

  const themeClassName = useThemeClassName<SideModalThemeType>(theme);

  const [hasCloseCrossButton, setHasCloseCrossButton] = useState<boolean>();

  return (
    <SideModalProvider
      themeClassName={themeClassName}
      hasCloseCrossButton={hasCloseCrossButton}
      setHasCloseCrossButton={setHasCloseCrossButton}
    >
      <CoreModal.Root {...rest}>{children}</CoreModal.Root>
    </SideModalProvider>
  );
};

Root.displayName = `${DISPLAY_NAME}.Root`;

export const SideModal = {
  Root,
  Dialog,
  CloseCrossButton,
  Header,
  HeaderTitle,
  HeaderActions,
  Content,
  Footer,
  FooterActions,
  Close: createPartAlias(CoreModal.Close, `${DISPLAY_NAME}.Close`),
};
