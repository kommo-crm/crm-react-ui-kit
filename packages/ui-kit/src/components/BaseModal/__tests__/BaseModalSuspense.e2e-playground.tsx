import React, { lazy, useState } from 'react';

import {
  SideModal,
  SideModalContentTheme,
  SideModalDialogTheme,
} from '@ui-kit/components/SideModal';
import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

import '@ui-kit/stylesheets/theme.css';

import { BaseModal, BaseModalDialogTheme } from '..';

declare global {
  interface Window {
    /**
     * Delivers the code of the lazy window.
     */
    finishLoading: () => void;
    /**
     * Opens one more window above the others.
     */
    openCover: () => void;
  }
}

interface WindowProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const CenteredWindow = ({ isOpen, onOpenChange }: WindowProps) => (
  <BaseModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
    <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Window">
      {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
      <input aria-label="Field" autoFocus />
    </BaseModal.Dialog>
  </BaseModal.Root>
);

const SpinnerWindow = ({ isOpen, onOpenChange }: WindowProps) => (
  <BaseModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
    <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Window">
      <Spinner theme={SpinnerPrimaryTheme} />
    </BaseModal.Dialog>
  </BaseModal.Root>
);

const LoadingWindow = ({ isOpen, onOpenChange }: WindowProps) => (
  <BaseModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
    <BaseModal.Dialog
      theme={BaseModalDialogTheme}
      aria-label="Window"
      isLoading
    />
  </BaseModal.Root>
);

const SideWindow = ({ isOpen, onOpenChange }: WindowProps) => (
  <SideModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
    <SideModal.Dialog theme={SideModalDialogTheme} aria-label="Window">
      <SideModal.Content theme={SideModalContentTheme}>
        {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
        <input aria-label="Field" autoFocus />
      </SideModal.Content>
    </SideModal.Dialog>
  </SideModal.Root>
);

const createLazyWindow = (component: typeof CenteredWindow) => {
  return lazy(() => {
    return new Promise<{ default: typeof CenteredWindow }>((resolve) => {
      window.finishLoading = () => resolve({ default: component });
    });
  });
};

const LAZY_WINDOWS = {
  center: createLazyWindow(CenteredWindow),
  side: createLazyWindow(SideWindow),
  loading: createLazyWindow(LoadingWindow),
  spinner: createLazyWindow(SpinnerWindow),
};

/**
 * Has a state of its own: the page doesn't render the loader again when the
 * window above it opens.
 */
const Cover = () => {
  const [isOpen, setIsOpen] = useState(false);

  window.openCover = () => setIsOpen(true);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <BaseModal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
      <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Cover" />
    </BaseModal.Root>
  );
};

export const SuspensePlayground = (props: {
  kind: keyof typeof LAZY_WINDOWS;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  const LazyWindow = LAZY_WINDOWS[props.kind];

  return (
    <>
      <button onClick={() => handleOpenChange(true)}>Open window</button>

      <BaseModal.Suspense
        theme={BaseModalDialogTheme}
        aria-label="Loading"
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <LazyWindow isOpen={isOpen} onOpenChange={handleOpenChange} />
      </BaseModal.Suspense>

      <Cover />
    </>
  );
};
