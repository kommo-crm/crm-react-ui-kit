import React from 'react';

import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import {
  Modal,
  ModalLargeTheme,
  ModalMediumTheme,
  ModalSmallTheme,
  type ModalThemeType,
} from '..';

export interface ModalTestProps {
  hasHeader?: boolean;
  title?: 'none' | 'short' | 'several lines' | 'long word';
  hasCloseCrossButton?: boolean;
  hasHeaderActions?: boolean;
  hasSubheading?: boolean;
  hasDescription?: boolean;
  content?: 'none' | 'block' | 'long word';
  hasFooter?: boolean;
  hasAsideContent?: boolean;
  stageWidth?: number;
}

const TITLES = {
  'short': 'New task',
  'several lines': LONG_TEXT,
  'long word': LONG_WORD,
};

const Actions = () => (
  <>
    <Button theme={ButtonPrimaryTheme}>Save</Button>
    <Button theme={ButtonSecondaryTheme}>Cancel</Button>
  </>
);

const FILL_STYLE = {
  height: '100%',
  minHeight: 80,
  background: 'var(--crm-ui-kit-palette-active-element-900)',
};

const ModalTestItem = (props: {
  theme: ModalThemeType;
  testProps: ModalTestProps;
}) => {
  const { theme, testProps } = props;
  const {
    hasHeader = true,
    title = 'short',
    hasCloseCrossButton = false,
    hasHeaderActions = false,
    hasSubheading = false,
    hasDescription = false,
    content = 'none',
    hasFooter = false,
    hasAsideContent = false,
  } = testProps;

  return (
    <ModalStage>
      <Modal.Root theme={theme} isOpen onOpenChange={() => undefined}>
        <Modal.Dialog aria-label="Example">
          {hasHeader && (
            <Modal.Header>
              {title !== 'none' && (
                <Modal.HeaderTitle>{TITLES[title]}</Modal.HeaderTitle>
              )}
              {hasHeaderActions && (
                <Modal.HeaderActions>
                  <Actions />
                </Modal.HeaderActions>
              )}
              {hasCloseCrossButton && (
                <Modal.CloseCrossButton aria-label="Close" />
              )}
            </Modal.Header>
          )}

          {hasSubheading && <Modal.Subheading>Lead #24817</Modal.Subheading>}

          {hasDescription && (
            <Modal.Description>
              The assignee will get a notification.
            </Modal.Description>
          )}

          {content !== 'none' && (
            <Modal.Content>
              {content === 'block' ? <div style={FILL_STYLE} /> : LONG_WORD}
            </Modal.Content>
          )}

          {hasAsideContent && (
            <Modal.AsideContent>
              <div style={FILL_STYLE} />
            </Modal.AsideContent>
          )}

          {hasFooter && (
            <Modal.Footer>
              <Modal.FooterActions>
                <Actions />
              </Modal.FooterActions>
            </Modal.Footer>
          )}
        </Modal.Dialog>
      </Modal.Root>
    </ModalStage>
  );
};

export const ModalSmallPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ModalTestProps>) => (
  <ComponentPlayground<ModalTestProps> appearance={appearance} props={props}>
    {(p) => <ModalTestItem theme={ModalSmallTheme} testProps={p} />}
  </ComponentPlayground>
);

export const ModalMediumPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ModalTestProps>) => (
  <ComponentPlayground<ModalTestProps> appearance={appearance} props={props}>
    {(p) => <ModalTestItem theme={ModalMediumTheme} testProps={p} />}
  </ComponentPlayground>
);

export const ModalLargePlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ModalTestProps>) => (
  <ComponentPlayground<ModalTestProps> appearance={appearance} props={props}>
    {(p) => <ModalTestItem theme={ModalLargeTheme} testProps={p} />}
  </ComponentPlayground>
);
