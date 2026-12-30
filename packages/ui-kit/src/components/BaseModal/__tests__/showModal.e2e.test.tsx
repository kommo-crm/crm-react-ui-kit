import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import {
  FailingActionPlayground,
  ShowModalPlayground,
} from './showModal.e2e-playground';

test.skip(
  ({ platform, appearance }) =>
    platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
  'The behaviour depends neither on the platform nor on the appearance'
);

test('showModal: should open above the window and return the focus to it', async ({
  mount,
  page,
}) => {
  await mount(<ShowModalPlayground />);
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

test('showModal: should leave the modal open and not hide the error when the action fails', async ({
  mount,
  page,
}) => {
  await mount(<FailingActionPlayground />);
  await page.getByRole('button', { name: 'Open form' }).click();
  await page.getByRole('button', { name: 'Ask' }).click();

  const pageError = page.waitForEvent('pageerror');
  const acceptButton = page.getByRole('button', { name: 'Discard' });

  await acceptButton.click();

  expect((await pageError).message).toContain('No connection');
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expect(acceptButton).toBeEnabled();
});

test('showModal: should not accept the modal by the Enter that opened it', async ({
  mount,
  page,
}) => {
  await mount(<ShowModalPlayground />);
  await page.getByRole('button', { name: 'Open form' }).click();
  await page.getByRole('button', { name: 'Ask' }).focus();

  /**
   * The second press without a release is a repeat of a held key.
   */
  await page.keyboard.down('Enter');
  await expect(page.getByRole('alertdialog')).toBeFocused();
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await expect(page.getByRole('alertdialog')).toBeFocused();
  await page.keyboard.up('Enter');

  await page.keyboard.press('Enter');
  await expect(page.getByRole('alertdialog')).toBeHidden();
});
