import React from 'react';

import { Button, ButtonNeutralTheme } from '@ui-kit/components/Button';

import { openModal, type OpenedModal } from '@ui-kit/lib/react/openModal';

import { ErrorModal } from '../../ErrorModal';
import { ErrorModalTheme } from '../../ErrorModal.themes';

import { type ShowErrorModalOptions } from './showErrorModal.types';

/**
 * Opens `ErrorModal` without JSX.
 */
export const showErrorModal = (options: ShowErrorModalOptions): OpenedModal => {
  const {
    title,
    closeLabel,
    actionText,
    theme = ErrorModalTheme,
    onAction,
  } = options;

  return openModal<void>(({ isOpen, dialogRef, onClose }) => {
    const handleActionClick = () => {
      onClose();
      onAction?.();
    };

    return (
      <ErrorModal.Root
        theme={theme}
        isOpen={isOpen}
        onOpenChange={() => onClose()}
      >
        <ErrorModal.Dialog ref={dialogRef}>
          <ErrorModal.Header>
            <ErrorModal.HeaderTitle>{title}</ErrorModal.HeaderTitle>
            <ErrorModal.CloseCrossButton aria-label={closeLabel} />
          </ErrorModal.Header>

          {actionText ? (
            <ErrorModal.Footer>
              <ErrorModal.FooterActions>
                <Button theme={ButtonNeutralTheme} onClick={handleActionClick}>
                  {actionText}
                </Button>
              </ErrorModal.FooterActions>
            </ErrorModal.Footer>
          ) : null}
        </ErrorModal.Dialog>
      </ErrorModal.Root>
    );
  }, undefined);
};
