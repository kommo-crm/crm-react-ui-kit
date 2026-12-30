import React, { useRef } from 'react';

import { SharedOverlay } from '@ui-kit/components/CoreModal/components/SharedOverlay';

import { Dialog } from '../Dialog';
import { Root } from '../Root';

import { type BaseModalSuspenseProps } from './Suspense.props';

const DISPLAY_NAME = 'BaseModal.Suspense';

/**
 * Shows the overlay with a spinner while the code of the window is loading.
 * Stands outside of `Root` of the window, which may be any window of the kit.
 */
export const Suspense = (props: BaseModalSuspenseProps) => {
  const {
    theme,
    isOpen,
    onOpenChange,
    isCloseOnPageChangeEnabled,
    'aria-label': ariaLabel,
    children,
  } = props;

  const hasBeenOpenRef = useRef(false);

  if (isOpen) {
    hasBeenOpenRef.current = true;
  }

  const loader = (
    <Root
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isCloseOnPageChangeEnabled={isCloseOnPageChangeEnabled}
    >
      <Dialog theme={theme} aria-label={ariaLabel} isLoading />
    </Root>
  );

  return (
    <SharedOverlay loader={loader}>
      {hasBeenOpenRef.current ? children : null}
    </SharedOverlay>
  );
};

Suspense.displayName = DISPLAY_NAME;
