import React from 'react';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';

import { hasContent } from '@ui-kit/lib/react/hasContent';
import { openModal, type OpenedModal } from '@ui-kit/lib/react/openModal';

import { AlertModal } from '../../AlertModal';
import { AlertModalTheme } from '../../AlertModal.themes';

import { type ShowAlertModalOptions } from './showAlertModal.types';

/**
 * Opens `AlertModal` without JSX.
 */
export const showAlertModal = (options: ShowAlertModalOptions): OpenedModal => {
  const {
    title,
    description,
    acceptText,
    closeLabel,
    theme = AlertModalTheme,
  } = options;

  return openModal<void>(({ isOpen, dialogRef, onClose }) => {
    return (
      <AlertModal.Root
        theme={theme}
        isOpen={isOpen}
        onOpenChange={() => onClose()}
      >
        <AlertModal.Dialog ref={dialogRef}>
          <AlertModal.Header>
            <AlertModal.HeaderTitle>{title}</AlertModal.HeaderTitle>
            <AlertModal.CloseCrossButton aria-label={closeLabel} />
          </AlertModal.Header>

          {hasContent(description) ? (
            <AlertModal.Description>{description}</AlertModal.Description>
          ) : null}

          <AlertModal.Footer>
            <AlertModal.FooterActions>
              <AlertModal.Close asChild>
                <Button theme={ButtonPrimaryTheme}>{acceptText}</Button>
              </AlertModal.Close>
            </AlertModal.FooterActions>
          </AlertModal.Footer>
        </AlertModal.Dialog>
      </AlertModal.Root>
    );
  }, undefined);
};
