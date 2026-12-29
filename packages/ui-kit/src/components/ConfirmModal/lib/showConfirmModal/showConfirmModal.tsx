import React, { useState } from 'react';

import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import { hasContent } from '@ui-kit/lib/react/hasContent';
import {
  type ModalHostProps,
  openModal,
  type OpenedModal,
} from '@ui-kit/lib/react/openModal';

import { ConfirmModal } from '../../ConfirmModal';
import {
  ConfirmModalCloseCrossButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalHeaderTitleTheme,
} from '../../ConfirmModal.themes';

import { type ShowConfirmModalOptions } from './showConfirmModal.types';

type HostProps = ModalHostProps<boolean> & ShowConfirmModalOptions;

const Host = (props: HostProps) => {
  const {
    isOpen,
    dialogRef,
    title,
    description,
    acceptText,
    cancelText,
    closeLabel,
    isDanger = false,
    dialogTheme = ConfirmModalDialogTheme,
    onAccept,
    onClose,
    onFail,
  } = props;

  const [isAccepting, setIsAccepting] = useState(false);

  const handleOpenChange = () => {
    if (!isAccepting) {
      onClose(false);
    }
  };

  const handleAccept = async () => {
    try {
      const accepting = onAccept?.();

      if (accepting) {
        setIsAccepting(true);
        await accepting;
      }

      onClose(true);
    } catch (error) {
      onFail(error);
    }
  };

  return (
    <ConfirmModal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
      <ConfirmModal.Dialog theme={dialogTheme} ref={dialogRef}>
        <ConfirmModal.Header theme={ConfirmModalHeaderTheme}>
          <ConfirmModal.HeaderTitle theme={ConfirmModalHeaderTitleTheme}>
            {title}
          </ConfirmModal.HeaderTitle>
          <ConfirmModal.CloseCrossButton
            theme={ConfirmModalCloseCrossButtonTheme}
            aria-label={closeLabel}
            disabled={isAccepting}
          />
        </ConfirmModal.Header>

        {hasContent(description) ? (
          <ConfirmModal.Description theme={ConfirmModalDescriptionTheme}>
            {description}
          </ConfirmModal.Description>
        ) : null}

        <ConfirmModal.Footer theme={ConfirmModalFooterTheme}>
          <ConfirmModal.FooterActions theme={ConfirmModalFooterActionsTheme}>
            <Button
              theme={isDanger ? ButtonDangerPrimaryTheme : ButtonPrimaryTheme}
              isLoading={isAccepting}
              onClick={handleAccept}
            >
              {acceptText}
            </Button>
            <ConfirmModal.Close asChild>
              <Button theme={ButtonSecondaryTheme} isDisabled={isAccepting}>
                {cancelText}
              </Button>
            </ConfirmModal.Close>
          </ConfirmModal.FooterActions>
        </ConfirmModal.Footer>
      </ConfirmModal.Dialog>
    </ConfirmModal.Root>
  );
};

/**
 * Opens `ConfirmModal` without JSX.
 *
 * The promise gives `true` when the action is confirmed and `onAccept` is done,
 * and `false` when the modal is closed in another way. If `onAccept` fails, the
 * modal closes and the promise is rejected with the same error.
 *
 * `close()` doesn't wait for `onAccept`: the promise gives `false`, and the
 * result of the action, an error included, is dropped.
 */
export const showConfirmModal = (
  options: ShowConfirmModalOptions
): OpenedModal<boolean> => {
  return openModal<boolean>((props) => <Host {...options} {...props} />, false);
};
