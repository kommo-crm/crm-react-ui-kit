import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { OnPagePlayground } from './BaseModalOnPage.e2e-playground';

test.skip(
  ({ platform, appearance }) =>
    platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
  'The behaviour depends neither on the platform nor on the appearance'
);

const VIEWPORT = { width: 1000, height: 700 };

for (const name of ['BaseModal', 'SideModal'] as const) {
  test(`${name}: should take the edges and the layer of the overlay from the page`, async ({
    mount,
    page,
  }) => {
    await page.setViewportSize(VIEWPORT);

    const component = await mount(<OnPagePlayground name={name} />);
    const overlay = page.locator('[data-crm-ui-kit-modal-overlay]');

    await expect(overlay).toHaveCSS('z-index', '1000');
    expect(await overlay.boundingBox()).toEqual({ x: 0, y: 0, ...VIEWPORT });

    await component.update(<OnPagePlayground name={name} hasPageStyle />);

    await expect(overlay).toHaveCSS('z-index', '9999999');
    expect(await overlay.boundingBox()).toEqual({
      x: 64,
      y: 0,
      width: VIEWPORT.width - 64 - 200,
      height: VIEWPORT.height,
    });
  });

  test(`${name}: should not cover a popup opened from it, whatever its layer is`, async ({
    mount,
    page,
  }) => {
    await page.setViewportSize(VIEWPORT);
    await mount(<OnPagePlayground name={name} hasPageStyle />);

    const button = page.getByRole('button', { name: 'Date' });

    await button.click();

    /**
     * The click fails if something lies above the day.
     */
    await page
      .getByRole('dialog', { name: 'Calendar' })
      .getByRole('gridcell', { name: '15' })
      .click({ timeout: 2000 });

    await expect(button).toHaveText('10/15/2026');
  });

  test(`${name}: should not cover a list rendered into the body, whatever its layer is`, async ({
    mount,
    page,
  }) => {
    await page.setViewportSize(VIEWPORT);
    await mount(<OnPagePlayground name={name} hasPageStyle />);

    await page.getByRole('button', { name: 'Bot' }).click();

    /**
     * The click fails if something lies above the option.
     */
    await page.getByText('Sales bot').click({ timeout: 2000 });

    await expect(page.getByRole('button', { name: 'Sales bot' })).toBeVisible();

    await page.getByText('Cities').click();

    const city = page.getByRole('option', { name: 'Chicago' });

    await city.click({ timeout: 2000 });

    await expect(city).toHaveAttribute('aria-selected', 'true');
  });
}
