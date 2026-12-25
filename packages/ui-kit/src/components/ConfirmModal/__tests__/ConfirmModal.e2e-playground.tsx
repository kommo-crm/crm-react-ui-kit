import React from 'react';

import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import { ConfirmModal, ConfirmModalTheme } from '..';

export interface ConfirmModalTestProps {
  text?: 'short' | 'several lines' | 'long word';
  stageWidth?: number;
}

const TEXTS = {
  'short': {
    title: 'Delete the pipeline?',
    description: 'All 24 leads will move to the archive.',
  },
  'several lines': { title: LONG_TEXT, description: LONG_TEXT },
  'long word': { title: LONG_WORD, description: LONG_WORD },
};

export const ConfirmModalPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ConfirmModalTestProps>) => (
  <ComponentPlayground<ConfirmModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ text = 'short' }) => (
      <ModalStage>
        <ConfirmModal.Root
          theme={ConfirmModalTheme}
          isOpen
          onOpenChange={() => undefined}
        >
          <ConfirmModal.Dialog>
            <ConfirmModal.Header>
              <ConfirmModal.HeaderTitle>
                {TEXTS[text].title}
              </ConfirmModal.HeaderTitle>
              <ConfirmModal.CloseCrossButton aria-label="Close" />
            </ConfirmModal.Header>

            <ConfirmModal.Description>
              {TEXTS[text].description}
            </ConfirmModal.Description>

            <ConfirmModal.Footer>
              <ConfirmModal.FooterActions>
                <Button theme={ButtonDangerPrimaryTheme}>Delete</Button>
                <ConfirmModal.Close asChild>
                  <Button theme={ButtonSecondaryTheme}>Cancel</Button>
                </ConfirmModal.Close>
              </ConfirmModal.FooterActions>
            </ConfirmModal.Footer>
          </ConfirmModal.Dialog>
        </ConfirmModal.Root>
      </ModalStage>
    )}
  </ComponentPlayground>
);
