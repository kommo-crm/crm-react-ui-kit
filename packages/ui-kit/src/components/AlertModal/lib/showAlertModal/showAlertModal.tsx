import React from 'react';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';

import { hasContent } from '@ui-kit/lib/react/hasContent';
import { openModal, type OpenedModal } from '@ui-kit/lib/react/openModal';

import { AlertModal } from '../../AlertModal';
import {
  AlertModalCloseCrossButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalHeaderTitleTheme,
} from '../../AlertModal.themes';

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
    dialogTheme = AlertModalDialogTheme,
  } = options;

  return openModal<void>(({ isOpen, dialogRef, onClose }) => {
    return (
      <AlertModal.Root isOpen={isOpen} onOpenChange={() => onClose()}>
        <AlertModal.Dialog theme={dialogTheme} ref={dialogRef}>
          <AlertModal.Header theme={AlertModalHeaderTheme}>
            <AlertModal.HeaderTitle theme={AlertModalHeaderTitleTheme}>
              {title}
            </AlertModal.HeaderTitle>
            <AlertModal.CloseCrossButton
              theme={AlertModalCloseCrossButtonTheme}
              aria-label={closeLabel}
            />
          </AlertModal.Header>

          {hasContent(description) ? (
            <AlertModal.Description theme={AlertModalDescriptionTheme}>
              {description}
            </AlertModal.Description>
          ) : null}

          <AlertModal.Footer theme={AlertModalFooterTheme}>
            <AlertModal.FooterActions theme={AlertModalFooterActionsTheme}>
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
