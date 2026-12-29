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
  ModalCloseCrossButtonTheme,
  ModalContentTheme,
  ModalDescriptionTheme,
  ModalDialogLargeTheme,
  ModalDialogMediumTheme,
  ModalDialogSmallTheme,
  ModalFooterActionsTheme,
  ModalFooterTheme,
  ModalHeaderActionsTheme,
  ModalHeaderTheme,
  ModalHeaderTitleTheme,
  ModalSubheadingTheme,
  type ModalDialogThemeType,
} from '..';

export interface ModalTestProps {
  title?: 'none' | 'short' | 'several lines' | 'long word';
  hasCloseCrossButton?: boolean;
  hasHeaderActions?: boolean;
  hasSubheading?: boolean;
  hasDescription?: boolean;
  content?: 'none' | 'block' | 'long word';
  hasFooter?: boolean;
  stageWidth?: number;
}

const TITLES = {
  'short': 'New task',
  'several lines': LONG_TEXT,
  'long word': LONG_WORD,
};

const SAVE = <Button theme={ButtonPrimaryTheme}>Save</Button>;
const CANCEL = <Button theme={ButtonSecondaryTheme}>Cancel</Button>;

const FILL_STYLE = {
  height: '100%',
  minHeight: 80,
  background: 'var(--crm-ui-kit-palette-active-element-900)',
};

const ModalTestItem = (props: {
  theme: ModalDialogThemeType;
  testProps: ModalTestProps;
}) => {
  const { theme, testProps } = props;
  const {
    title = 'short',
    hasCloseCrossButton = false,
    hasHeaderActions = false,
    hasSubheading = false,
    hasDescription = false,
    content = 'none',
    hasFooter = false,
  } = testProps;

  return (
    <ModalStage>
      <Modal.Root isOpen onOpenChange={() => undefined}>
        <Modal.Dialog theme={theme} aria-label="Example">
          <Modal.Header theme={ModalHeaderTheme}>
            {title !== 'none' && (
              <Modal.HeaderTitle theme={ModalHeaderTitleTheme}>
                {TITLES[title]}
              </Modal.HeaderTitle>
            )}
            {hasHeaderActions && (
              <Modal.HeaderActions theme={ModalHeaderActionsTheme}>
                {CANCEL}
                {SAVE}
              </Modal.HeaderActions>
            )}
            {hasCloseCrossButton && (
              <Modal.CloseCrossButton
                theme={ModalCloseCrossButtonTheme}
                aria-label="Close"
              />
            )}
          </Modal.Header>

          {hasSubheading && (
            <Modal.Subheading theme={ModalSubheadingTheme}>
              Lead #24817
            </Modal.Subheading>
          )}

          {hasDescription && (
            <Modal.Description theme={ModalDescriptionTheme}>
              The assignee will get a notification.
            </Modal.Description>
          )}

          {content !== 'none' && (
            <Modal.Content theme={ModalContentTheme}>
              {content === 'block' ? <div style={FILL_STYLE} /> : LONG_WORD}
            </Modal.Content>
          )}

          {hasFooter && (
            <Modal.Footer theme={ModalFooterTheme}>
              <Modal.FooterActions theme={ModalFooterActionsTheme}>
                {SAVE}
                {CANCEL}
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
    {(p) => <ModalTestItem theme={ModalDialogSmallTheme} testProps={p} />}
  </ComponentPlayground>
);

export const ModalMediumPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ModalTestProps>) => (
  <ComponentPlayground<ModalTestProps> appearance={appearance} props={props}>
    {(p) => <ModalTestItem theme={ModalDialogMediumTheme} testProps={p} />}
  </ComponentPlayground>
);

export const ModalLargePlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ModalTestProps>) => (
  <ComponentPlayground<ModalTestProps> appearance={appearance} props={props}>
    {(p) => <ModalTestItem theme={ModalDialogLargeTheme} testProps={p} />}
  </ComponentPlayground>
);
