import React from 'react';

import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';
import { Tabs, TabsPrimaryTheme } from '@ui-kit/components/Tabs';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { LONG_TEXT, LONG_WORD } from '@ui-kit/tests/e2e/constants';
import { ModalStage } from '@ui-kit/tests/e2e/ModalStage';

import {
  SideModal,
  SideModalCrossCloseButtonTheme,
  SideModalContentTheme,
  SideModalDialogTheme,
  SideModalFooterActionsTheme,
  SideModalFooterTheme,
  SideModalHeaderActionsTheme,
  SideModalHeaderTheme,
  SideModalTitleTheme,
} from '..';

export interface SideModalTestProps {
  content: 'short' | 'long word' | 'higher than screen';
  hasCrossCloseButton?: boolean;
  title?: 'none' | 'short' | 'several lines';
  hasHeaderActions?: boolean;
  hasTabs?: boolean;
  hasFooter?: boolean;
  isLoading?: boolean;
  isScrolledToEnd?: boolean;
  stageWidth?: number;
}

const LINES_COUNT = 30;

const TITLES = {
  'short': 'Scheduling',
  'several lines': LONG_TEXT,
};

const TEXT_STYLE: React.CSSProperties = {
  display: 'block',
};

const getLines = (content: SideModalTestProps['content']) => {
  if (content === 'higher than screen') {
    return Array.from({ length: LINES_COUNT }, (_, index) => {
      return `Line ${index + 1}`;
    });
  }

  return [content === 'short' ? 'Booking page' : LONG_WORD];
};

const Header = (props: SideModalTestProps) => {
  const { title = 'short', hasHeaderActions = false, hasTabs = false } = props;

  if (title === 'none') {
    return null;
  }

  return (
    <SideModal.Header theme={SideModalHeaderTheme}>
      <SideModal.Title theme={SideModalTitleTheme}>
        {TITLES[title]}
      </SideModal.Title>

      {hasHeaderActions && (
        <SideModal.HeaderActions theme={SideModalHeaderActionsTheme}>
          <Button theme={ButtonSecondaryTheme}>Edit</Button>
          <Button theme={ButtonSecondaryTheme}>Delete</Button>
        </SideModal.HeaderActions>
      )}

      {hasTabs && (
        <Tabs.List>
          <Tabs.Trigger value="availability">Availability</Tabs.Trigger>
          <Tabs.Trigger value="profile">Booking profile</Tabs.Trigger>
        </Tabs.List>
      )}
    </SideModal.Header>
  );
};

export const SideModalPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<SideModalTestProps>) => (
  <ComponentPlayground<SideModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({
      content,
      hasCrossCloseButton = true,
      hasFooter = false,
      isLoading,
      ...headerProps
    }) => (
      <ModalStage>
        <SideModal.Root isOpen onOpenChange={() => undefined}>
          <SideModal.Dialog
            theme={SideModalDialogTheme}
            isLoading={isLoading}
            aria-label="Example"
          >
            {hasCrossCloseButton && (
              <SideModal.CrossCloseButton
                theme={SideModalCrossCloseButtonTheme}
                aria-label="Close"
              />
            )}

            <Tabs
              theme={TabsPrimaryTheme}
              defaultValue="availability"
              style={{ display: 'contents' }}
            >
              <Header content={content} {...headerProps} />

              <SideModal.Content theme={SideModalContentTheme}>
                {getLines(content).map((line) => (
                  <Text
                    key={line}
                    theme={TextPrimaryTheme}
                    size="l"
                    style={TEXT_STYLE}
                  >
                    {line}
                  </Text>
                ))}
              </SideModal.Content>
            </Tabs>

            {hasFooter && (
              <SideModal.Footer theme={SideModalFooterTheme}>
                <SideModal.FooterActions theme={SideModalFooterActionsTheme}>
                  <Button theme={ButtonPrimaryTheme}>Save</Button>
                  <Button theme={ButtonSecondaryTheme}>Cancel</Button>
                </SideModal.FooterActions>
              </SideModal.Footer>
            )}
          </SideModal.Dialog>
        </SideModal.Root>
      </ModalStage>
    )}
  </ComponentPlayground>
);
