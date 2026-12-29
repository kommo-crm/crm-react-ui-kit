import React, { useCallback, useRef } from 'react';

import { ModalLoaderContext } from '@ui-kit/components/CoreModal/CoreModal.loader';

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
    'aria-label': ariaLabel,
    children,
  } = props;

  const loaderShownAtRef = useRef<number | null>(null);
  const hasBeenOpenRef = useRef(false);

  if (isOpen) {
    hasBeenOpenRef.current = true;
  } else {
    loaderShownAtRef.current = null;
  }

  const setLoaderNode = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      loaderShownAtRef.current = performance.now();
    }
  }, []);

  const loader = (
    <Root isOpen={isOpen} onOpenChange={onOpenChange}>
      <Dialog
        ref={setLoaderNode}
        theme={theme}
        aria-label={ariaLabel}
        isLoading
      />
    </Root>
  );

  return (
    <React.Suspense fallback={loader}>
      <ModalLoaderContext.Provider value={loaderShownAtRef}>
        {hasBeenOpenRef.current ? children : null}
      </ModalLoaderContext.Provider>
    </React.Suspense>
  );
};

Suspense.displayName = DISPLAY_NAME;
