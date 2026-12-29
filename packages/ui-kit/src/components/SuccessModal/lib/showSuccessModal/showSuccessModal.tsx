import React from 'react';

import { Button, ButtonNeutralTheme } from '@ui-kit/components/Button';

import { hasContent } from '@ui-kit/lib/react/hasContent';
import { openModal, type OpenedModal } from '@ui-kit/lib/react/openModal';

import { SuccessModal } from '../../SuccessModal';
import {
  SuccessModalCloseCrossButtonTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
} from '../../SuccessModal.themes';
import { SuccessModalContentTheme } from '../../components/Content';
import { SuccessModalDescriptionTheme } from '../../components/Description';
import { SuccessModalFooterActionsTheme } from '../../components/FooterActions';
import { SuccessModalHeaderTitleTheme } from '../../components/HeaderTitle';

import { type ShowSuccessModalOptions } from './showSuccessModal.types';

/**
 * Opens `SuccessModal` without JSX. There is no timer inside: to hide the modal
 * by itself, call `close()` of the result.
 */
export const showSuccessModal = (
  options: ShowSuccessModalOptions
): OpenedModal => {
  const {
    title,
    description,
    closeLabel,
    actionText,
    dialogTheme = SuccessModalDialogTheme,
    onAction,
  } = options;

  return openModal<void>(({ isOpen, dialogRef, onClose }) => {
    const handleActionClick = () => {
      onClose();
      onAction?.();
    };

    return (
      <SuccessModal.Root isOpen={isOpen} onOpenChange={() => onClose()}>
        <SuccessModal.Dialog theme={dialogTheme} ref={dialogRef}>
          <SuccessModal.Header theme={SuccessModalHeaderTheme}>
            <SuccessModal.CloseCrossButton
              theme={SuccessModalCloseCrossButtonTheme}
              aria-label={closeLabel}
            />
          </SuccessModal.Header>

          <SuccessModal.Content theme={SuccessModalContentTheme}>
            <SuccessModal.HeaderTitle theme={SuccessModalHeaderTitleTheme}>
              {title}
            </SuccessModal.HeaderTitle>

            {hasContent(description) ? (
              <SuccessModal.Description theme={SuccessModalDescriptionTheme}>
                {description}
              </SuccessModal.Description>
            ) : null}
          </SuccessModal.Content>

          {actionText ? (
            <SuccessModal.Footer theme={SuccessModalFooterTheme}>
              <SuccessModal.FooterActions
                theme={SuccessModalFooterActionsTheme}
              >
                <Button theme={ButtonNeutralTheme} onClick={handleActionClick}>
                  {actionText}
                </Button>
              </SuccessModal.FooterActions>
            </SuccessModal.Footer>
          ) : null}
        </SuccessModal.Dialog>
      </SuccessModal.Root>
    );
  }, undefined);
};
