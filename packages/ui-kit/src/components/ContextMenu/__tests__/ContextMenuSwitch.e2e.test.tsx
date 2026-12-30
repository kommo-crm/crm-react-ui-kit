import React from 'react';
import { type Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import {
  ContextMenuAfterTooltipPlayground,
  ContextMenuSwitchPlayground,
} from './ContextMenuSwitch.e2e-playground';

test.skip(
  ({ platform, appearance }) =>
    platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
  'The behaviour depends neither on the platform nor on the appearance'
);

declare global {
  interface Window {
    /**
     * Visible menus of every frame: the name, the opacity and the place.
     */
    menuFrames: string[][];
  }
}

const recordFrames = (page: Page) => {
  return page.evaluate(() => {
    window.menuFrames = [];

    const record = () => {
      const menus = [...document.querySelectorAll('[role="menu"]')];

      window.menuFrames.push(
        menus.map((menu) => {
          const { opacity } = getComputedStyle(
            menu.parentElement!.parentElement!
          );
          const { x, y } = menu.getBoundingClientRect();

          return `${menu.ariaLabel} ${opacity} ${Math.round(x)} ${Math.round(y)}`;
        })
      );
      requestAnimationFrame(record);
    };

    record();
  });
};

/**
 * Opens the menu and waits for the end of its animation.
 */
const openMenu = async (page: Page, name: string) => {
  await page.getByText(name, { exact: true }).hover();
  await expect(page.getByRole('menu', { name })).toBeVisible();
  await page.waitForTimeout(300);
};

for (const [title, isRepositioningDisabled] of [
  ['with repositioning', false],
  ['without repositioning', true],
] as const) {
  test(`ContextMenu: should give way to another menu in one frame ${title}`, async ({
    mount,
    page,
  }) => {
    const playground = (
      <ContextMenuSwitchPlayground
        isRepositioningDisabled={isRepositioningDisabled}
      />
    );

    const component = await mount(playground);

    await openMenu(page, 'First');
    await recordFrames(page);
    await openMenu(page, 'Second');

    const frames = await page.evaluate(() => window.menuFrames);
    const changes = frames.filter((menus, index) => {
      return String(menus) !== String(frames[index - 1]);
    });

    /**
     * The menu that opens on its own shows the right place.
     */
    await component.unmount();
    await mount(playground);
    await openMenu(page, 'Second');

    const { x, y } = (await page.getByRole('menu').boundingBox())!;

    expect(changes).toEqual([
      [expect.stringMatching(/^First 1 /)],
      [`Second 1 ${Math.round(x)} ${Math.round(y)}`],
    ]);
  });
}

test('ContextMenu: should appear at once after a tooltip that has closed on the way to the menu', async ({
  mount,
  page,
}) => {
  await mount(<ContextMenuAfterTooltipPlayground />);
  await recordFrames(page);

  const tooltipButton = page.getByRole('button', { name: 'Tooltip' });

  await tooltipButton.hover();
  await expect(page.getByRole('tooltip')).toBeVisible();

  /**
   * The cursor stops between the buttons.
   */
  const { x, y } = (await page
    .getByText('Menu', { exact: true })
    .boundingBox())!;

  await page.mouse.move(x - 20, y + 5);
  await expect(page.getByRole('tooltip')).toBeHidden();
  await openMenu(page, 'Menu');

  const frames = await page.evaluate(() => window.menuFrames);
  const [firstFrame] = frames.filter((menus) => menus.length > 0);

  expect(firstFrame).toEqual([expect.stringMatching(/^Menu 1 /)]);
});
