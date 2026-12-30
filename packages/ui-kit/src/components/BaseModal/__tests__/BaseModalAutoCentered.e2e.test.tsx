import React from 'react';
import { type Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { runAndStopAnimations } from '@ui-kit/tests/e2e/runAndStopAnimations';
import { turnAnimationsOn } from '@ui-kit/tests/e2e/turnAnimationsOn';

import { AutoCenteredPlayground } from './BaseModalAutoCentered.e2e-playground';

test.skip(
  ({ platform, appearance }) =>
    platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
  'The behaviour depends neither on the platform nor on the appearance'
);

const VIEWPORT = { width: 900, height: 700 };

const getBox = async (page: Page) => {
  return (await page.getByRole('dialog').boundingBox())!;
};

/**
 * Distances from the window to the top and to the bottom of the page.
 */
const getGaps = async (page: Page) => {
  const { y, height } = await getBox(page);

  return { top: y, bottom: page.viewportSize()!.height - y - height };
};

const setHeight = (page: Page, height: number) => {
  return page
    .getByRole('button', { name: `${height} px`, exact: true })
    .click();
};

const expectCentered = async (page: Page) => {
  await expect(async () => {
    const { top, bottom } = await getGaps(page);

    expect(Math.abs(top - bottom)).toBeLessThanOrEqual(1);
  }).toPass({ timeout: 2000 });
};

/**
 * Gives the window the time to move if it is going to.
 */
const runFrames = (page: Page) => {
  return page.evaluate(() => {
    return new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
  });
};

test.beforeEach(({ page }) => page.setViewportSize(VIEWPORT));

test('BaseModal: should keep the window in the center when its height changes', async ({
  mount,
  page,
}) => {
  await mount(<AutoCenteredPlayground />);
  await expectCentered(page);

  const { y } = await getBox(page);

  await setHeight(page, 300);
  await expectCentered(page);
  expect((await getBox(page)).y).toBeLessThan(y);
});

test('BaseModal: should keep the top edge without isAutoCentered', async ({
  mount,
  page,
}) => {
  await mount(<AutoCenteredPlayground isAutoCentered={false} />);
  await expectCentered(page);

  const { x, y, height } = await getBox(page);

  await setHeight(page, 300);

  const higherBox = await getBox(page);

  expect(higherBox.height).toBe(height + 200);
  expect(higherBox).toMatchObject({ x, y });

  await setHeight(page, 100);

  expect(await getBox(page)).toMatchObject({ x, y, height });
});

test('BaseModal: should stand on a lowered overlay in the same place without isAutoCentered', async ({
  mount,
  page,
}) => {
  const component = await mount(<AutoCenteredPlayground overlayTop="60px" />);
  const { y } = await getBox(page);

  await component.update(
    <AutoCenteredPlayground overlayTop="60px" isAutoCentered={false} />
  );
  await setHeight(page, 300);

  expect((await getBox(page)).y).toBe(y);
});

test('BaseModal: should scroll the window that grows below the page without isAutoCentered', async ({
  mount,
  page,
}) => {
  await mount(<AutoCenteredPlayground isAutoCentered={false} />);

  const { y } = await getBox(page);

  await setHeight(page, 2000);
  expect((await getBox(page)).y).toBe(y);

  await page.mouse.move(VIEWPORT.width / 2, VIEWPORT.height / 2);

  await expect(async () => {
    /**
     * Firefox scrolls no more than a page at a time.
     */
    await page.mouse.wheel(0, 5000);

    const { bottom } = await getGaps(page);

    expect(bottom).toBeGreaterThan(0);
    expect(bottom).toBeLessThan(100);
  }).toPass({ timeout: 2000 });
});

test('BaseModal: should center the window without isAutoCentered only by useModalCenter', async ({
  mount,
  page,
}) => {
  await mount(<AutoCenteredPlayground isAutoCentered={false} />);
  await setHeight(page, 300);

  const { y } = await getBox(page);

  await page.setViewportSize({ width: 900, height: 600 });
  await runFrames(page);

  expect((await getBox(page)).y).toBe(y);

  await page.getByRole('button', { name: 'Center' }).click();
  await expectCentered(page);

  const centeredBox = await getBox(page);

  expect(centeredBox.y).not.toBe(y);

  await setHeight(page, 100);
  expect((await getBox(page)).y).toBe(centeredBox.y);
});

test('BaseModal: should keep the window in the center when the page is resized', async ({
  mount,
  page,
}) => {
  await mount(<AutoCenteredPlayground />);
  await page.setViewportSize({ width: 900, height: 600 });
  await expectCentered(page);
});

test('BaseModal: should forget the old top edge while isAutoCentered is on', async ({
  mount,
  page,
}) => {
  const component = await mount(
    <AutoCenteredPlayground isAutoCentered={false} />
  );

  await setHeight(page, 300);
  await component.update(<AutoCenteredPlayground isAutoCentered />);
  await page.setViewportSize({ width: 900, height: 1000 });
  await expectCentered(page);
  await component.update(<AutoCenteredPlayground isAutoCentered={false} />);
  await expectCentered(page);

  const { y } = await getBox(page);

  await setHeight(page, 100);
  expect((await getBox(page)).y).toBe(y);
});

test('BaseModal: should center the window that is opened again while it closes without isAutoCentered', async ({
  mount,
  page,
}) => {
  const component = await mount(
    <AutoCenteredPlayground isAutoCentered={false} />
  );

  await setHeight(page, 300);
  await turnAnimationsOn(page);

  await runAndStopAnimations(page, () =>
    component.update(
      <AutoCenteredPlayground isAutoCentered={false} isOpen={false} />
    )
  );
  await component.update(<AutoCenteredPlayground isAutoCentered={false} />);
  await expectCentered(page);
});

test('BaseModal: should keep the top edge without isAutoCentered when the loader has been closed', async ({
  mount,
  page,
}) => {
  const component = await mount(
    <AutoCenteredPlayground isAutoCentered={false} isLoading />
  );

  await turnAnimationsOn(page);
  await runAndStopAnimations(page, () =>
    component.update(
      <AutoCenteredPlayground isAutoCentered={false} isOpen={false} />
    )
  );
  await page.locator('#finish-loading').dispatchEvent('click');
  await component.update(<AutoCenteredPlayground isAutoCentered={false} />);

  const { y } = await getBox(page);

  await setHeight(page, 300);

  expect((await getBox(page)).y).toBe(y);
});

test('BaseModal: should center the window after its loader without isAutoCentered', async ({
  mount,
  page,
}) => {
  await mount(<AutoCenteredPlayground isAutoCentered={false} isLoading />);
  await page.locator('#finish-loading').dispatchEvent('click');
  await expect(page.getByRole('button', { name: '100 px' })).toBeVisible();
  await expectCentered(page);
});
