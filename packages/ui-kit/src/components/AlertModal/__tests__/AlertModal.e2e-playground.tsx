import React from 'react';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import {
  AlertModal,
  AlertModalCloseCrossButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalHeaderTitleTheme,
} from '..';

export interface AlertModalTestProps {
  text?: 'short' | 'several lines' | 'long word';
  stageWidth?: number;
}

const TEXTS = {
  'short': {
    title: 'The new menu is on',
    description: 'You can switch back to the classic menu at any time.',
  },
  'several lines': { title: LONG_TEXT, description: LONG_TEXT },
  'long word': { title: LONG_WORD, description: LONG_WORD },
};

export const AlertModalPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<AlertModalTestProps>) => (
  <ComponentPlayground<AlertModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ text = 'short' }) => (
      <ModalStage>
        <AlertModal.Root isOpen onOpenChange={() => undefined}>
          <AlertModal.Dialog theme={AlertModalDialogTheme}>
            <AlertModal.Header theme={AlertModalHeaderTheme}>
              <AlertModal.HeaderTitle theme={AlertModalHeaderTitleTheme}>
                {TEXTS[text].title}
              </AlertModal.HeaderTitle>
              <AlertModal.CloseCrossButton
                theme={AlertModalCloseCrossButtonTheme}
                aria-label="Close"
              />
            </AlertModal.Header>

            <AlertModal.Description theme={AlertModalDescriptionTheme}>
              {TEXTS[text].description}
            </AlertModal.Description>

            <AlertModal.Footer theme={AlertModalFooterTheme}>
              <AlertModal.FooterActions theme={AlertModalFooterActionsTheme}>
                <AlertModal.Close asChild>
                  <Button theme={ButtonPrimaryTheme}>Got it</Button>
                </AlertModal.Close>
              </AlertModal.FooterActions>
            </AlertModal.Footer>
          </AlertModal.Dialog>
        </AlertModal.Root>
      </ModalStage>
    )}
  </ComponentPlayground>
);
