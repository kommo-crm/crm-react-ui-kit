import React from 'react';
import { type Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import {
  ConfirmedClosingPlayground,
  HigherThanScreenPlayground,
  type LastContent,
  LastContentPlayground,
  LongFormPlayground,
  LongPagePlayground,
  LongTextInSideModalPlayground,
  OpenedFromMenuPlayground,
  type PickerKind,
  PickerPlayground,
  PopupsPlayground,
  SiblingWindowsPlayground,
  StepsPlayground,
  TwoWindowsPlayground,
  type WindowKind,
} from './CoreModal.e2e-playground';

/**
 * The order of layers, clicks and focus is checked in a browser: in jsdom
 * React updates the state later, and there is no layout to click on.
 */
test.skip(
  ({ platform, appearance }) =>
    platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
  'The behaviour depends neither on the platform nor on the appearance'
);

const getWindow = (page: Page, name: string) => {
  return page.getByRole('dialog', { name, exact: true });
};

/**
 * Left edge of the screen: only an overlay is there.
 */
const clickOverlay = (page: Page) => page.mouse.click(5, 300);

/**
 * A click on the overlay right after another one is too early. `Input` takes the
 * focus once more in the next frame and would open the list of `Suggest` again.
 * An opened menu doesn't listen to clicks outside yet.
 */
const waitForNextFrame = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      })
  );

const openByKeyboard = async (page: Page, name: string) => {
  await page.getByRole('button', { name, exact: true }).focus();
  await page.keyboard.press('Enter');
};

const getScrollTop = (page: Page, selector: string) => {
  return page.locator(selector).evaluate((element) => element.scrollTop);
};

/**
 * The styles of the tests turn animations off. The exit one is turned back on
 * and paused, so the window stays closing until `finishExitAnimation`.
 */
const holdExitAnimation = (page: Page) => {
  return page.addStyleTag({
    content: `
      @keyframes test-exit { to { opacity: 0.5 } }

      body [data-crm-ui-kit-modal-overlay][data-state='closed'] {
        animation: test-exit 1s paused !important;
      }
    `,
  });
};

const finishExitAnimation = (page: Page) => {
  return page.evaluate(() => {
    document.getAnimations().forEach((animation) => animation.finish());
  });
};

const WINDOW_PAIRS: { lower: WindowKind; upper: WindowKind }[] = [
  { lower: 'modal', upper: 'modal' },
  { lower: 'modal', upper: 'side' },
  { lower: 'side', upper: 'modal' },
  { lower: 'modal', upper: 'foreign' },
  { lower: 'foreign', upper: 'modal' },
  { lower: 'foreign', upper: 'side' },
];

const WINDOW_KINDS: WindowKind[] = ['modal', 'foreign'];

for (const { lower, upper } of WINDOW_PAIRS) {
  test.describe(`CoreModal: ${upper} above ${lower}`, () => {
    test.beforeEach(async ({ mount, page }) => {
      await mount(<TwoWindowsPlayground lower={lower} upper={upper} />);
      await openByKeyboard(page, 'Open lower');
      await expect(getWindow(page, 'Lower')).toBeFocused();
      await openByKeyboard(page, 'Open upper');
      await expect(getWindow(page, 'Upper')).toBeFocused();
    });

    test('should close one window per Escape and return the focus', async ({
      page,
    }) => {
      await page.keyboard.press('Escape');

      await expect(getWindow(page, 'Upper')).toBeHidden();
      await expect(getWindow(page, 'Lower')).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Open upper' })
      ).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(getWindow(page, 'Lower')).toBeHidden();
      await expect(
        page.getByRole('button', { name: 'Open lower' })
      ).toBeFocused();
    });

    test('should close one window per overlay click', async ({ page }) => {
      await clickOverlay(page);

      await expect(getWindow(page, 'Upper')).toBeHidden();
      await expect(getWindow(page, 'Lower')).toBeVisible();

      await clickOverlay(page);

      await expect(getWindow(page, 'Lower')).toBeHidden();
    });

    test('should keep Tab inside the upper window', async ({ page }) => {
      const firstField = page.getByLabel('First field');
      const lastField = page.getByLabel('Last field');

      await page.keyboard.press('Tab');
      await expect(firstField).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(lastField).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(firstField).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(lastField).toBeFocused();
    });

    test('should lock the page scroll until both windows close', async ({
      page,
    }) => {
      const body = page.locator('body');

      await expect(body).toHaveCSS('overflow', 'hidden');

      /**
       * Legacy modals reset the inline style when they close.
       */
      await body.evaluate((element) => {
        element.style.overflow = 'visible';
      });

      await expect(body).toHaveCSS('overflow', 'hidden');
      await page.keyboard.press('Escape');
      await expect(getWindow(page, 'Upper')).toBeHidden();
      await expect(body).toHaveCSS('overflow', 'hidden');
      await page.keyboard.press('Escape');
      await expect(getWindow(page, 'Lower')).toBeHidden();
      await expect(body).toHaveCSS('overflow', 'visible');
    });
  });
}

for (const kind of WINDOW_KINDS) {
  test.describe(`CoreModal: popups inside ${kind}`, () => {
    test.beforeEach(async ({ mount, page }) => {
      await mount(<PopupsPlayground kind={kind} />);
      await page.getByRole('button', { name: 'Open window' }).click();
      await expect(getWindow(page, 'Window')).toBeVisible();
    });

    test('should close the list of Select first on Escape', async ({
      page,
    }) => {
      const option = page.getByText('Closed', { exact: true });

      await page.getByText('New', { exact: true }).click();
      await expect(option).toBeVisible();
      await page.keyboard.press('Escape');

      await expect(option).toBeHidden();
      await expect(getWindow(page, 'Window')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(getWindow(page, 'Window')).toBeHidden();
    });

    test('should close the list of Select first on an overlay click', async ({
      page,
    }) => {
      const option = page.getByText('Closed', { exact: true });

      await page.getByText('New', { exact: true }).click();
      await expect(option).toBeVisible();
      await clickOverlay(page);

      await expect(option).toBeHidden();
      await expect(getWindow(page, 'Window')).toBeVisible();

      await clickOverlay(page);

      await expect(getWindow(page, 'Window')).toBeHidden();
    });

    test('should close ContextMenu first and return the focus to its trigger', async ({
      page,
    }) => {
      const trigger = page.getByRole('button', { name: 'Actions' });

      await trigger.click();
      await expect(
        page.getByRole('menuitem', { name: 'Archive' })
      ).toBeVisible();
      await page.keyboard.press('Escape');

      await expect(
        page.getByRole('menuitem', { name: 'Archive' })
      ).toBeHidden();
      await expect(getWindow(page, 'Window')).toBeVisible();
      await expect(trigger).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(getWindow(page, 'Window')).toBeHidden();
    });

    test('should close ContextMenu first on an overlay click', async ({
      page,
    }) => {
      const item = page.getByRole('menuitem', { name: 'Archive' });

      await page.getByRole('button', { name: 'Actions' }).click();
      await expect(item).toBeVisible();
      await waitForNextFrame(page);
      await clickOverlay(page);

      await expect(item).toBeHidden();
      await expect(getWindow(page, 'Window')).toBeVisible();

      await clickOverlay(page);

      await expect(getWindow(page, 'Window')).toBeHidden();
    });
  });

  test.describe(`CoreModal: ${kind} opened from ContextMenu`, () => {
    test('should take the focus from the menu and return it to the trigger', async ({
      mount,
      page,
    }) => {
      await mount(<OpenedFromMenuPlayground kind={kind} />);
      await page.getByRole('button', { name: 'Actions' }).click();
      await page.getByRole('menuitem', { name: 'Archive' }).click();

      await expect(getWindow(page, 'Window')).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(getWindow(page, 'Window')).toBeHidden();
      await expect(page.getByRole('button', { name: 'Actions' })).toBeFocused();
    });
  });
}

const PICKER_KINDS: PickerKind[] = [
  'DatePicker',
  'ColorPicker',
  'Suggest',
  'CheckboxesDropdown',
  'Select with search',
];

for (const picker of PICKER_KINDS) {
  test.describe(`CoreModal: ${picker} inside a window`, () => {
    test.beforeEach(async ({ mount, page }) => {
      await mount(<PickerPlayground picker={picker} />);
      await page.getByRole('button', { name: 'Open window' }).click();
      await expect(getWindow(page, 'Window')).toBeFocused();
      await getWindow(page, 'Window')
        .getByLabel('Picker')
        .or(page.getByRole('button', { name: 'Picker' }))
        .first()
        .click();
      await expect(page.getByTestId('popup')).toBeVisible();
      await waitForNextFrame(page);
    });

    test('should close first on Escape and leave the focus in the window', async ({
      page,
    }) => {
      const dialog = page.locator('[role="dialog"]', {
        hasNot: page.getByTestId('popup'),
      });

      await page.keyboard.press('Escape');

      await expect(page.getByTestId('popup')).toBeHidden();
      await expect(getWindow(page, 'Window')).toBeVisible();
      await expect(dialog.locator(':focus')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(getWindow(page, 'Window')).toBeHidden();
    });

    test('should close first on an overlay click', async ({ page }) => {
      await clickOverlay(page);

      await expect(page.getByTestId('popup')).toBeHidden();
      await expect(getWindow(page, 'Window')).toBeVisible();

      await clickOverlay(page);

      await expect(getWindow(page, 'Window')).toBeHidden();
    });
  });
}

for (const lower of WINDOW_KINDS) {
  test.describe(`CoreModal: closing above ${lower}`, () => {
    test.beforeEach(async ({ mount, page }) => {
      await mount(<TwoWindowsPlayground lower={lower} upper="modal" />);
      await holdExitAnimation(page);
      await openByKeyboard(page, 'Open lower');
      await expect(getWindow(page, 'Lower')).toBeFocused();
      await openByKeyboard(page, 'Open upper');
      await expect(getWindow(page, 'Upper')).toBeFocused();
      await page.keyboard.press('Escape');
    });

    test('should return the focus and keep Tab inside the lower window', async ({
      page,
    }) => {
      const opener = page.getByRole('button', { name: 'Open upper' });

      await expect(opener).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByLabel('Lower field')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(opener).toBeFocused();

      await expect(page.getByLabel('Upper')).toBeAttached();
      await page.keyboard.press('Tab');
      await finishExitAnimation(page);

      await expect(page.getByLabel('Upper')).not.toBeAttached();
      await expect(page.getByLabel('Lower field')).toBeFocused();
    });

    test('should take the focus when it is opened again', async ({ page }) => {
      await expect(
        page.getByRole('button', { name: 'Open upper' })
      ).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(getWindow(page, 'Upper')).toBeFocused();

      await page.keyboard.press('Tab');
      await page.keyboard.type('abc');

      await expect(page.getByLabel('First field')).toHaveValue('abc');
    });
  });
}

for (const kind of WINDOW_KINDS) {
  test(`CoreModal: should return the focus when ${kind} closes together with the window above`, async ({
    mount,
    page,
  }) => {
    await mount(<ConfirmedClosingPlayground kind={kind} />);
    await holdExitAnimation(page);
    await openByKeyboard(page, 'Open form');
    await expect(getWindow(page, 'Form')).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(getWindow(page, 'Confirm')).toBeFocused();
    await openByKeyboard(page, 'Discard');

    await expect(getWindow(page, 'Form')).toBeHidden();
    await expect(getWindow(page, 'Confirm')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open form' })).toBeFocused();
  });
}

for (const { lower, upper } of WINDOW_PAIRS) {
  test(`CoreModal: should let autoFocus work in ${upper} opened next to ${lower}`, async ({
    mount,
    page,
  }) => {
    let blurCount = 0;

    await mount(
      <SiblingWindowsPlayground
        lower={lower}
        upper={upper}
        onFieldBlur={() => {
          blurCount += 1;
        }}
      />
    );
    await expect(getWindow(page, 'Lower')).toBeFocused();
    /**
     * With Enter the focus is in the field before the end of the key press.
     */
    await page.getByRole('button', { name: 'Open upper' }).click();

    await expect(page.getByLabel('Field')).toBeFocused();
    expect(blurCount).toBe(0);

    await page.keyboard.press('Escape');

    await expect(getWindow(page, 'Upper')).toBeHidden();
    await expect(
      page.getByRole('button', { name: 'Open upper' })
    ).toBeFocused();
  });

  test(`CoreModal: should return the focus after ${upper} that replaces ${lower}`, async ({
    mount,
    page,
  }) => {
    await mount(<StepsPlayground kinds={[lower, upper]} />);
    await openByKeyboard(page, 'Start');
    await expect(getWindow(page, 'Step 1')).toBeFocused();
    await openByKeyboard(page, 'Next 1');
    await expect(getWindow(page, 'Step 2')).toBeFocused();
    await page.keyboard.press('Escape');

    await expect(getWindow(page, 'Step 2')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Start' })).toBeFocused();
  });
}

test('CoreModal: should scroll to the element when Tab goes in a circle', async ({
  mount,
  page,
}) => {
  await mount(<LongFormPlayground />);

  const firstField = page.getByLabel('First field');
  const saveButton = page.getByRole('button', { name: 'Save' });

  await expect(getWindow(page, 'Window')).toBeFocused();
  await expect(saveButton).not.toBeInViewport();
  await page.keyboard.press('Shift+Tab');
  await expect(saveButton).toBeFocused();
  await expect(saveButton).toBeInViewport();

  await page.keyboard.press('Tab');
  await expect(firstField).toBeFocused();
  await expect(firstField).toBeInViewport();
});

for (const overflow of ['visible', 'scroll']) {
  test(`CoreModal: should not scroll the page with ${overflow} overflow of html`, async ({
    mount,
    page,
  }) => {
    await page.addStyleTag({ content: `html { overflow-y: ${overflow}; }` });
    await mount(<LongPagePlayground />);
    await expect(getWindow(page, 'Window')).toBeVisible();

    const getScrollY = () => page.evaluate(() => window.scrollY);

    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, 200);
    /**
     * The page would scroll later than the wheel turns.
     */
    await page.waitForTimeout(200);
    expect(await getScrollY()).toBe(0);

    await page.keyboard.press('Escape');
    await expect(getWindow(page, 'Window')).toBeHidden();
    await page.mouse.wheel(0, 200);
    await expect.poll(getScrollY).toBeGreaterThan(0);
  });
}

const LAST_TAB_STOPS: { last: LastContent; label: string }[] = [
  { last: 'editable', label: 'Note' },
  { last: 'radio group', label: 'Small' },
  { last: 'disabled fieldset', label: 'Second field' },
  { last: 'inert block', label: 'Second field' },
  { last: 'closed details', label: 'More' },
];

for (const { last, label } of LAST_TAB_STOPS) {
  test(`CoreModal: should go in a circle with ${last} at the end`, async ({
    mount,
    page,
  }) => {
    await mount(<LastContentPlayground last={last} />);
    await expect(getWindow(page, 'Window')).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(page.getByLabel(label)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('First field')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Second field')).toBeFocused();
  });
}

test('CoreModal: should not hide ContextMenu from a screen reader', async ({
  mount,
  page,
}) => {
  await mount(<PopupsPlayground kind="modal" />);
  await page.getByRole('button', { name: 'Open window' }).click();

  const dialog = page.locator('[role="dialog"]');

  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await page.getByRole('button', { name: 'Actions' }).click();
  await expect(page.getByRole('menuitem', { name: 'Archive' })).toBeVisible();
  await expect(dialog).not.toHaveAttribute('aria-modal');
});

test.describe('CoreModal: higher than the screen', () => {
  test.beforeEach(async ({ mount, page }) => {
    await mount(<HigherThanScreenPlayground />);
    await page.getByRole('button', { name: 'Open window' }).click();
    await expect(getWindow(page, 'Window')).toBeVisible();
  });

  test('should scroll the overlay and not the page', async ({ page }) => {
    await page.mouse.move(400, 300);
    await page.mouse.wheel(0, 200);

    await expect
      .poll(() => getScrollTop(page, '[data-radix-scroll-area-viewport]'))
      .toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('should scroll with the keyboard', async ({ page }) => {
    await page.keyboard.press('PageDown');

    await expect
      .poll(() => getScrollTop(page, '[data-radix-scroll-area-viewport]'))
      .toBeGreaterThan(0);
  });

  test('should stay open when the scrollbar is pressed and dragged', async ({
    page,
  }) => {
    const { width, height } = page.viewportSize()!;
    const x = width - 4;

    /**
     * The scrollbar measures the content a few frames after the window opens.
     */
    await page
      .locator('[data-orientation="vertical"][data-state="visible"]')
      .waitFor();

    /**
     * The empty part of the scrollbar.
     */
    await page.mouse.click(x, height - 10);
    await expect
      .poll(() => getScrollTop(page, '[data-radix-scroll-area-viewport]'))
      .toBeGreaterThan(0);

    await page.mouse.move(x, height - 10);
    await page.mouse.down();
    await page.mouse.move(5, 5, { steps: 5 });
    await page.mouse.up();

    await expect
      .poll(() => getScrollTop(page, '[data-radix-scroll-area-viewport]'))
      .toBe(0);
    await expect(getWindow(page, 'Window')).toBeFocused();
  });

  test('should stay open when a text selection ends on the overlay', async ({
    page,
  }) => {
    const text = getWindow(page, 'Window').getByText('Line 1', { exact: true });
    const box = await text.boundingBox();

    await page.mouse.move(box!.x + 5, box!.y + 5);
    await page.mouse.down();
    await page.mouse.move(5, 300, { steps: 5 });
    await page.mouse.up();

    await expect(getWindow(page, 'Window')).toBeVisible();

    /**
     * The same point closes the window when the press begins there too.
     */
    await clickOverlay(page);

    await expect(getWindow(page, 'Window')).toBeHidden();
  });
});

test('SideModal: should scroll a long text with the keyboard', async ({
  mount,
  page,
}) => {
  await mount(<LongTextInSideModalPlayground />);

  const viewport = page.locator('[data-radix-scroll-area-viewport]');

  await expect(viewport).toHaveAttribute('tabindex', '0');
  await page.keyboard.press('Tab');
  await expect(viewport).toBeFocused();
  await page.keyboard.press('PageDown');

  await expect
    .poll(() => getScrollTop(page, '[data-radix-scroll-area-viewport]'))
    .toBeGreaterThan(0);
});
