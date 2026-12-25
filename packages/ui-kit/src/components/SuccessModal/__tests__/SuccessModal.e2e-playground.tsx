import React from 'react';

import { Button, ButtonNeutralTheme } from '@ui-kit/components/Button';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import { SuccessModal, SuccessModalTheme } from '..';

export interface SuccessModalTestProps {
  title?: 'short' | 'several lines' | 'long word';
  hasDescription?: boolean;
  hasFooter?: boolean;
  stageWidth?: number;
}

const TITLES = {
  'short': 'Successfully submitted',
  'several lines': LONG_TEXT,
  'long word': LONG_WORD,
};

export const SuccessModalPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<SuccessModalTestProps>) => (
  <ComponentPlayground<SuccessModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ title = 'short', hasDescription = true, hasFooter = true }) => (
      <ModalStage>
        <SuccessModal.Root
          theme={SuccessModalTheme}
          isOpen
          onOpenChange={() => undefined}
        >
          <SuccessModal.Dialog>
            <SuccessModal.Header>
              <SuccessModal.CloseCrossButton aria-label="Close" />
            </SuccessModal.Header>

            <SuccessModal.Content>
              <SuccessModal.HeaderTitle>
                {TITLES[title]}
              </SuccessModal.HeaderTitle>
              {hasDescription && (
                <SuccessModal.Description>
                  The bot will start in a minute.
                </SuccessModal.Description>
              )}
            </SuccessModal.Content>

            {hasFooter && (
              <SuccessModal.Footer>
                <SuccessModal.FooterActions>
                  <Button theme={ButtonNeutralTheme}>Go to Salesbot</Button>
                </SuccessModal.FooterActions>
              </SuccessModal.Footer>
            )}
          </SuccessModal.Dialog>
        </SuccessModal.Root>
      </ModalStage>
    )}
  </ComponentPlayground>
);
