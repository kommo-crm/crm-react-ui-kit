import React from 'react';

import { Button, ButtonNeutralTheme } from '@ui-kit/components/Button';

import { openModal, type OpenedModal } from '@ui-kit/lib/react/openModal';

import { ErrorModal } from '../../ErrorModal';
import {
  ErrorModalCloseCrossButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterTheme,
} from '../../ErrorModal.themes';
import { ErrorModalFooterActionsTheme } from '../../components/FooterActions';
import { ErrorModalHeaderTheme } from '../../components/Header';
import { ErrorModalHeaderTitleTheme } from '../../components/HeaderTitle';

import { type ShowErrorModalOptions } from './showErrorModal.types';

/**
 * Opens `ErrorModal` without JSX.
 */
export const showErrorModal = (options: ShowErrorModalOptions): OpenedModal => {
  const {
    title,
    closeLabel,
    actionText,
    dialogTheme = ErrorModalDialogTheme,
    onAction,
  } = options;

  return openModal<void>(({ isOpen, dialogRef, onClose }) => {
    const handleActionClick = () => {
      onClose();
      onAction?.();
    };

    return (
      <ErrorModal.Root isOpen={isOpen} onOpenChange={() => onClose()}>
        <ErrorModal.Dialog theme={dialogTheme} ref={dialogRef}>
          <ErrorModal.Header theme={ErrorModalHeaderTheme}>
            <ErrorModal.HeaderTitle theme={ErrorModalHeaderTitleTheme}>
              {title}
            </ErrorModal.HeaderTitle>
            <ErrorModal.CloseCrossButton
              theme={ErrorModalCloseCrossButtonTheme}
              aria-label={closeLabel}
            />
          </ErrorModal.Header>

          {actionText ? (
            <ErrorModal.Footer theme={ErrorModalFooterTheme}>
              <ErrorModal.FooterActions theme={ErrorModalFooterActionsTheme}>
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
