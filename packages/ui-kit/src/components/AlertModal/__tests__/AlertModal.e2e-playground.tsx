import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import { AlertModal } from '..';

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
        <AlertModal
          isOpen
          onOpenChange={() => undefined}
          title={TEXTS[text].title}
          description={TEXTS[text].description}
          acceptText="Got it"
          closeLabel="Close"
        />
      </ModalStage>
    )}
  </ComponentPlayground>
);
