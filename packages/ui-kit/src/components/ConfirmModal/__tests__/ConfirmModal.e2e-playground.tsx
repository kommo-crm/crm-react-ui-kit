import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import { ConfirmModal } from '..';

export interface ConfirmModalTestProps {
  text?: 'short' | 'several lines' | 'long word';
  isDanger?: boolean;
  isAccepting?: boolean;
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

/**
 * Keeps the loader on the main button after a click.
 */
const handleAccept = () => new Promise(() => undefined);

export const ConfirmModalPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ConfirmModalTestProps>) => (
  <ComponentPlayground<ConfirmModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ text = 'short', isDanger = true }) => (
      <ModalStage>
        <ConfirmModal
          isOpen
          onOpenChange={() => undefined}
          title={TEXTS[text].title}
          description={TEXTS[text].description}
          acceptText="Delete"
          cancelText="Cancel"
          closeLabel="Close"
          isDanger={isDanger}
          onAccept={handleAccept}
        />
      </ModalStage>
    )}
  </ComponentPlayground>
);
