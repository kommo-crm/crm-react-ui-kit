import React from 'react';

import { Button, ButtonNeutralTheme } from '@ui-kit/components/Button';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import {
  ErrorModal,
  ErrorModalCloseCrossButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterActionsTheme,
  ErrorModalFooterTheme,
  ErrorModalHeaderTheme,
  ErrorModalHeaderTitleTheme,
} from '..';

export interface ErrorModalTestProps {
  title?: 'short' | 'several lines' | 'long word';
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
    {({ title = 'short', hasFooter = true }) => (
      <ModalStage>
        <ErrorModal.Root isOpen onOpenChange={() => undefined}>
          <ErrorModal.Dialog theme={ErrorModalDialogTheme}>
            <ErrorModal.Header theme={ErrorModalHeaderTheme}>
              <ErrorModal.HeaderTitle theme={ErrorModalHeaderTitleTheme}>
                {TITLES[title]}
              </ErrorModal.HeaderTitle>
              <ErrorModal.CloseCrossButton
                theme={ErrorModalCloseCrossButtonTheme}
                aria-label="Close"
              />
            </ErrorModal.Header>

            {hasFooter && (
              <ErrorModal.Footer theme={ErrorModalFooterTheme}>
                <ErrorModal.FooterActions theme={ErrorModalFooterActionsTheme}>
                  <Button theme={ButtonNeutralTheme}>Try again</Button>
                </ErrorModal.FooterActions>
              </ErrorModal.Footer>
            )}
          </ErrorModal.Dialog>
        </ErrorModal.Root>
      </ModalStage>
    )}
  </ComponentPlayground>
);
