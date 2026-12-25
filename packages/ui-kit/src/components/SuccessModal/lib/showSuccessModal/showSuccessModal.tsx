import React from 'react';

import { Button, ButtonNeutralTheme } from '@ui-kit/components/Button';

import { hasContent } from '@ui-kit/lib/react/hasContent';
import { openModal, type OpenedModal } from '@ui-kit/lib/react/openModal';

import { SuccessModal } from '../../SuccessModal';
import { SuccessModalTheme } from '../../SuccessModal.themes';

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
    theme = SuccessModalTheme,
    onAction,
  } = options;

  return openModal<void>(({ isOpen, dialogRef, onClose }) => {
    const handleActionClick = () => {
      onClose();
      onAction?.();
    };

    return (
      <SuccessModal.Root
        theme={theme}
        isOpen={isOpen}
        onOpenChange={() => onClose()}
      >
        <SuccessModal.Dialog ref={dialogRef}>
          <SuccessModal.Header>
            <SuccessModal.CloseCrossButton aria-label={closeLabel} />
          </SuccessModal.Header>

          <SuccessModal.Content>
            <SuccessModal.HeaderTitle>{title}</SuccessModal.HeaderTitle>

            {hasContent(description) ? (
              <SuccessModal.Description>{description}</SuccessModal.Description>
            ) : null}
          </SuccessModal.Content>

          {actionText ? (
            <SuccessModal.Footer>
              <SuccessModal.FooterActions>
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
