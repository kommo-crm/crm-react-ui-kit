import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { setStageWidth } from '@ui-kit/tests/e2e/setStageWidth';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  ModalLargePlaygroundItem,
  ModalMediumPlaygroundItem,
  ModalSmallPlaygroundItem,
  type ModalTestProps,
} from './Modal.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The window has no platform-specific styles'
);

const smallCombinations = multiCartesian<ModalTestProps>([
  {
    hasCloseCrossButton: [true],
    hasSubheading: [true],
    hasDescription: [true],
    content: ['block'],
    hasFooter: [true],
  },
  { hasCloseCrossButton: [true], hasDescription: [true] },
  { hasCloseCrossButton: [true], content: ['block'] },
  { title: ['short', 'none'], hasHeaderActions: [true], content: ['block'] },
  { title: ['several lines'], hasCloseCrossButton: [true, false] },
  {
    title: ['long word'],
    hasCloseCrossButton: [true],
    content: ['long word'],
    hasFooter: [true],
    stageWidth: [320],
  },
]);

const largeCombinations = multiCartesian<ModalTestProps>([
  {
    hasAsideContent: [true],
    title: ['several lines'],
    hasCloseCrossButton: [true],
    hasDescription: [true],
    hasFooter: [true],
    stageWidth: [1040],
  },
  {
    hasAsideContent: [true],
    title: ['several lines'],
    hasCloseCrossButton: [true],
    stageWidth: [480],
  },
  {
    hasAsideContent: [true],
    hasHeader: [false],
    content: ['block'],
    stageWidth: [1040],
  },
]);

/**
 * Playwright CT mounts only components referenced in JSX by their import
 * name, so each playground is written out instead of looping over them.
 */
for (const props of smallCombinations) {
  test.describe('Modal Small', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <ModalSmallPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const props of multiCartesian<ModalTestProps>([
  { hasCloseCrossButton: [true], hasDescription: [true], stageWidth: [840] },
])) {
  test.describe('Modal Medium', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <ModalMediumPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const props of largeCombinations) {
  test.describe('Modal Large', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <ModalLargePlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const props of multiCartesian<ModalTestProps>([
  { hasCloseCrossButton: [true] },
])) {
  test.describe('Modal Small Focused', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <ModalSmallPlaygroundItem appearance={appearance} props={props} />
        );
        /**
         * `:focus-visible` needs the keyboard: the window is focused, and the
         * cross is the next stop.
         */
        await expect(page.getByRole('dialog')).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
        await expectScreenshotClippedToContent();
      }
    );
  });
}

test('Modal: should keep the gap of the theme between the buttons', async ({
  mount,
  page,
}) => {
  await mount(
    <ModalSmallPlaygroundItem
      appearance={Appearance.DEFAULT}
      props={{ hasFooter: true }}
    />
  );

  const save = await page.getByRole('button', { name: 'Save' }).boundingBox();
  const cancel = await page
    .getByRole('button', { name: 'Cancel' })
    .boundingBox();

  expect(cancel!.x - (save!.x + save!.width)).toBeCloseTo(8);
});
