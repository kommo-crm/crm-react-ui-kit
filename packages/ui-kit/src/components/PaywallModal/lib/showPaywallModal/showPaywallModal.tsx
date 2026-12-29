import React from 'react';

import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import { hasContent } from '@ui-kit/lib/react/hasContent';
import { openModal, type OpenedModal } from '@ui-kit/lib/react/openModal';

import { PaywallModal } from '../../PaywallModal';
import { PaywallModalDescriptionTheme } from '../../components/Description';
import { PaywallModalDialogSmallTheme } from '../../components/Dialog';
import { PaywallModalFooterActionsTheme } from '../../components/FooterActions';
import { PaywallModalFooterTheme } from '../../components/Footer';
import { PaywallModalHeaderTheme } from '../../components/Header';
import { PaywallModalHeaderTitleTheme } from '../../components/HeaderTitle';
import { PaywallModalRibbonTheme } from '../../components/Ribbon';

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
    dialogTheme = PaywallModalDialogSmallTheme,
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
      <PaywallModal.Root isOpen={isOpen} onOpenChange={() => onClose()}>
        <PaywallModal.Dialog theme={dialogTheme} ref={dialogRef}>
          {ribbonLabel ? (
            <PaywallModal.Ribbon
              theme={PaywallModalRibbonTheme}
              label={ribbonLabel}
            />
          ) : null}

          <PaywallModal.Header theme={PaywallModalHeaderTheme}>
            <PaywallModal.HeaderTitle theme={PaywallModalHeaderTitleTheme}>
              {title}
            </PaywallModal.HeaderTitle>
          </PaywallModal.Header>

          {hasContent(description) ? (
            <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
              {description}
            </PaywallModal.Description>
          ) : null}

          <PaywallModal.Footer theme={PaywallModalFooterTheme}>
            <PaywallModal.FooterActions theme={PaywallModalFooterActionsTheme}>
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
