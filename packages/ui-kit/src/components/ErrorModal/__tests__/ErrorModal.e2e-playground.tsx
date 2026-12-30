import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import { ErrorModal } from '..';

export interface ErrorModalTestProps {
  title?: 'short' | 'several lines' | 'long word';
  hasDescription?: boolean;
  hasFooter?: boolean;
  stageWidth?: number;
}

const TITLES = {
  'short': 'Oops! Something went wrong',
  'several lines': LONG_TEXT,
  'long word': LONG_WORD,
};

export const ErrorModalPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ErrorModalTestProps>) => (
  <ComponentPlayground<ErrorModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ title = 'short', hasDescription = false, hasFooter = true }) => (
      <ModalStage>
        <ErrorModal
          isOpen
          onOpenChange={() => undefined}
          title={TITLES[title]}
          description={hasDescription ? LONG_TEXT : undefined}
          closeLabel="Close"
          actionText={hasFooter ? 'Try again' : undefined}
        />
      </ModalStage>
    )}
  </ComponentPlayground>
);
