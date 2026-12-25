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
  PaywallModalLargeTheme,
  PaywallModalSmallTheme,
} from '..';

export interface PaywallModalTestProps {
  title?: 'short' | 'several lines' | 'long word';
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

const Footer = () => (
  <PaywallModal.Footer>
    <PaywallModal.FooterActions>
      <Button theme={ButtonPrimaryTheme}>Go to billing</Button>
      <PaywallModal.Close asChild>
        <Button theme={ButtonSecondaryTheme}>Close</Button>
      </PaywallModal.Close>
    </PaywallModal.FooterActions>
  </PaywallModal.Footer>
);

export const PaywallModalSmallPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<PaywallModalTestProps>) => (
  <ComponentPlayground<PaywallModalTestProps>
    appearance={appearance}
    props={props}
  >
    {({ title = 'short' }) => (
      <ModalStage>
        <PaywallModal.Root
          theme={PaywallModalSmallTheme}
          isOpen
          onOpenChange={() => undefined}
        >
          <PaywallModal.Dialog>
            <PaywallModal.Ribbon label="Pro plan" />

            <PaywallModal.Header>
              <PaywallModal.HeaderTitle>
                {TITLES[title]}
              </PaywallModal.HeaderTitle>
            </PaywallModal.Header>

            <PaywallModal.Description>
              You are using 2 of 2 available connections.
            </PaywallModal.Description>

            <Footer />
          </PaywallModal.Dialog>
        </PaywallModal.Root>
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
        <PaywallModal.Root
          theme={PaywallModalLargeTheme}
          isOpen
          onOpenChange={() => undefined}
        >
          <PaywallModal.Dialog>
            <PaywallModal.Ribbon label="Pro plan" />

            <PaywallModal.Header>
              <PaywallModal.HeaderTitle>
                {TITLES[title]}
              </PaywallModal.HeaderTitle>
            </PaywallModal.Header>

            <PaywallModal.Description>
              You are using 2 of 2 available connections.
            </PaywallModal.Description>

            <PaywallModal.Content>
              <div style={FILL_STYLE} />
            </PaywallModal.Content>

            <PaywallModal.AsideContent>
              <div style={FILL_STYLE} />
            </PaywallModal.AsideContent>

            <Footer />
          </PaywallModal.Dialog>
        </PaywallModal.Root>
      </ModalStage>
    )}
  </ComponentPlayground>
);
