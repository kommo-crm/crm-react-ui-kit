import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { ShowConfirmModalPlayground } from './showConfirmModal.e2e-playground';

test.skip(
  ({ platform, appearance }) =>
    platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
  'The behaviour depends neither on the platform nor on the appearance'
);

test('showConfirmModal: should open above the window and return the focus to it', async ({
  mount,
  page,
}) => {
  await mount(<ShowConfirmModalPlayground />);
  await page.getByRole('button', { name: 'Open form' }).click();
  await page.getByRole('button', { name: 'Ask' }).click();

  const confirm = page.getByRole('alertdialog');
  const form = page.getByRole('dialog', { name: 'Form' });

  await expect(confirm).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(confirm).toBeHidden();
  await expect(form).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ask' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(form).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open form' })).toBeFocused();
});
