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
  PaywallModal,
  PaywallModalImageTheme,
  PaywallModalContentTheme,
  PaywallModalDescriptionTheme,
  PaywallModalDialogLargeTheme,
  PaywallModalFooterActionsTheme,
  PaywallModalFooterTheme,
  PaywallModalHeaderTheme,
  PaywallModalTitleTheme,
  PaywallModalRibbonTheme,
} from '..';

export interface PaywallModalTestProps {
  title?: 'short' | 'several lines' | 'long word';
  hasRibbon?: boolean;
  hasCancel?: boolean;
  isAccepting?: boolean;
  stageWidth?: number;
}

const TITLES = {
  'short': 'Limit reached',
  'several lines': LONG_TEXT,
  'long word': LONG_WORD,
};

const FILL_STYLE = {
  height: '100%',
  minHeight: 120,
  background: 'var(--crm-ui-kit-palette-active-element-900)',
};

/**
 * Keeps the loader on the main button after a click.
 */
const handleAccept = () => new Promise(() => undefined);

export const PaywallModalSmallPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<PaywallModalTestProps>) => (
  <ComponentPlayground<PaywallModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ title = 'short', hasRibbon = true, hasCancel = true }) => (
      <ModalStage>
        <PaywallModal
          isOpen
          onOpenChange={() => undefined}
          ribbonText={hasRibbon ? 'Pro plan' : undefined}
          title={TITLES[title]}
          description="You are using 2 of 2 available connections."
          acceptText="Go to billing"
          onAccept={handleAccept}
          cancelText={hasCancel ? 'Close' : undefined}
        />
      </ModalStage>
    )}
  </ComponentPlayground>
);

export const PaywallModalLargePlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<PaywallModalTestProps>) => (
  <ComponentPlayground<PaywallModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ title = 'short' }) => (
      <ModalStage height={640}>
        <PaywallModal.Root isOpen onOpenChange={() => undefined}>
          <PaywallModal.Dialog theme={PaywallModalDialogLargeTheme}>
            <PaywallModal.Ribbon theme={PaywallModalRibbonTheme}>
              Pro plan
            </PaywallModal.Ribbon>

            <PaywallModal.Header theme={PaywallModalHeaderTheme}>
              <PaywallModal.Title theme={PaywallModalTitleTheme}>
                {TITLES[title]}
              </PaywallModal.Title>
            </PaywallModal.Header>

            <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
              You are using 2 of 2 available connections.
            </PaywallModal.Description>

            <PaywallModal.Content theme={PaywallModalContentTheme}>
              <div style={FILL_STYLE} />
            </PaywallModal.Content>

            <PaywallModal.Image theme={PaywallModalImageTheme}>
              <div style={FILL_STYLE} />
            </PaywallModal.Image>

            <PaywallModal.Footer theme={PaywallModalFooterTheme}>
              <PaywallModal.FooterActions
                theme={PaywallModalFooterActionsTheme}
              >
                <Button theme={ButtonPrimaryTheme}>Go to billing</Button>
                <PaywallModal.Close asChild>
                  <Button theme={ButtonSecondaryTheme}>Close</Button>
                </PaywallModal.Close>
              </PaywallModal.FooterActions>
            </PaywallModal.Footer>
          </PaywallModal.Dialog>
        </PaywallModal.Root>
      </ModalStage>
    )}
  </ComponentPlayground>
);
