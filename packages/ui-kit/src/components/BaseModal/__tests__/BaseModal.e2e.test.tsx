import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { setStageWidth } from '@ui-kit/tests/e2e/setStageWidth';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  BaseModalPlaygroundItem,
  type BaseModalTestProps,
} from './BaseModal.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The window has no platform-specific styles'
);

const combinations = multiCartesian<BaseModalTestProps>([
  { content: ['text', 'higher than screen'] },
  { content: ['higher than screen'], isScrolledToEnd: [true] },
  { content: ['long word'], stageWidth: [320] },
  { content: ['text'], isLoading: [true] },
  { content: ['text'], hasCrossCloseButton: [true] },
]);

for (const props of combinations) {
  test.describe('BaseModal', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <BaseModalPlaygroundItem appearance={appearance} props={props} />
        );

        if (props.isScrolledToEnd) {
          await page
            .locator('[data-radix-scroll-area-viewport]')
            .evaluate((viewport) => {
              viewport.scrollTop = viewport.scrollHeight;
            });
        }

        await expectScreenshotClippedToContent();
      }
    );
  });
}

test('BaseModal: should take the look of the cross in every state from the theme', async ({
  mount,
  page,
  browserName,
}) => {
  test.skip(
    browserName === 'firefox',
    'Hover styles apply under (hover: hover), which headless Firefox does not match'
  );

  await setStageWidth(page, 900);
  await mount(
    <BaseModalPlaygroundItem
      appearance={Appearance.DEFAULT}
      props={{ content: 'text', hasCrossCloseButton: true }}
    />
  );
  await page.addStyleTag({
    content: `[aria-label='Close'] {
      --crm-ui-kit-base-modal-cross-close-button-hover-color: rgb(1, 1, 1) !important;
      --crm-ui-kit-base-modal-cross-close-button-hover-background: rgb(2, 2, 2) !important;
      --crm-ui-kit-base-modal-cross-close-button-disabled-color: rgb(3, 3, 3) !important;
      --crm-ui-kit-base-modal-cross-close-button-disabled-background: rgb(4, 4, 4) !important;
      --crm-ui-kit-base-modal-cross-close-button-disabled-cursor: help !important;
    }`,
  });

  const cross = page.getByRole('button', { name: 'Close' });

  await expect(cross).not.toHaveCSS('color', 'rgb(1, 1, 1)');

  await cross.hover();
  await expect(cross).toHaveCSS('color', 'rgb(1, 1, 1)');
  await expect(cross).toHaveCSS('background-color', 'rgb(2, 2, 2)');

  /**
   * The pointer is still over the cross: the disabled state wins.
   */
  await cross.evaluate((node: HTMLButtonElement) => {
    node.disabled = true;
  });
  await expect(cross).toHaveCSS('color', 'rgb(3, 3, 3)');
  await expect(cross).toHaveCSS('background-color', 'rgb(4, 4, 4)');
  await expect(cross).toHaveCSS('cursor', 'help');
});
