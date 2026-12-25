import React from 'react';

import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import { hasContent } from '@ui-kit/lib/react/hasContent';
import { openModal, type OpenedModal } from '@ui-kit/lib/react/openModal';

import { PaywallModal } from '../../PaywallModal';
import { PaywallModalSmallTheme } from '../../PaywallModal.themes';

import { type ShowPaywallModalOptions } from './showPaywallModal.types';

/**
 * Opens `PaywallModal` with nothing but a text without JSX. A window with
 * a list of features and media is described in JSX.
 */
export const showPaywallModal = (
  options: ShowPaywallModalOptions
): OpenedModal => {
  const {
    ribbonLabel,
    title,
    description,
    acceptText,
    cancelText,
    theme = PaywallModalSmallTheme,
    onAccept,
    onCancel,
  } = options;

  return openModal<void>(({ isOpen, dialogRef, onClose }) => {
    const handleAcceptClick = () => {
      onClose();
      onAccept?.();
    };

    const handleCancelClick = () => {
      onClose();
      onCancel?.();
    };

    return (
      <PaywallModal.Root
        theme={theme}
        isOpen={isOpen}
        onOpenChange={() => onClose()}
      >
        <PaywallModal.Dialog ref={dialogRef}>
          {ribbonLabel ? <PaywallModal.Ribbon label={ribbonLabel} /> : null}

          <PaywallModal.Header>
            <PaywallModal.HeaderTitle>{title}</PaywallModal.HeaderTitle>
          </PaywallModal.Header>

          {hasContent(description) ? (
            <PaywallModal.Description>{description}</PaywallModal.Description>
          ) : null}

          <PaywallModal.Footer>
            <PaywallModal.FooterActions>
              <Button theme={ButtonPrimaryTheme} onClick={handleAcceptClick}>
                {acceptText}
              </Button>

              {cancelText ? (
                <Button
                  theme={ButtonSecondaryTheme}
                  onClick={handleCancelClick}
                >
                  {cancelText}
                </Button>
              ) : null}
            </PaywallModal.FooterActions>
          </PaywallModal.Footer>
        </PaywallModal.Dialog>
      </PaywallModal.Root>
    );
  }, undefined);
};
