import React from 'react';

import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import {
  BaseModal,
  BaseModalCrossCloseButtonTheme,
  BaseModalDialogTheme,
} from '..';

export interface BaseModalTestProps {
  content: 'text' | 'long word' | 'higher than screen';
  stageWidth?: number;
  isScrolledToEnd?: boolean;
  isLoading?: boolean;
  hasCrossCloseButton?: boolean;
}

const LINES_COUNT = 30;

const Content = ({ content }: Pick<BaseModalTestProps, 'content'>) => {
  if (content === 'higher than screen') {
    return Array.from({ length: LINES_COUNT }, (_, index) => (
      <Text
        key={index}
        theme={TextPrimaryTheme}
        size="l"
        style={{ display: 'block' }}
      >
        {`Line ${index + 1}`}
      </Text>
    ));
  }

  return (
    <Text theme={TextPrimaryTheme} size="l" style={{ display: 'block' }}>
      {content === 'long word' ? LONG_WORD : LONG_TEXT}
    </Text>
  );
};

export const BaseModalPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<BaseModalTestProps>) => (
  <ComponentPlayground<BaseModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ content, isLoading, hasCrossCloseButton }) => (
      <ModalStage>
        <BaseModal.Root isOpen onOpenChange={() => undefined}>
          <BaseModal.Dialog
            theme={BaseModalDialogTheme}
            isLoading={isLoading}
            aria-label="Example"
          >
            {hasCrossCloseButton && (
              <BaseModal.CrossCloseButton
                theme={BaseModalCrossCloseButtonTheme}
                aria-label="Close"
              />
            )}
            <Content content={content} />
          </BaseModal.Dialog>
        </BaseModal.Root>
      </ModalStage>
    )}
  </ComponentPlayground>
);
