import { type Page } from '@playwright/test';

/**
 * The styles of the tests turn all the animations off. Without that rule the
 * components move the way the consumer sees it.
 */
export const turnAnimationsOn = (page: Page) => {
  return page.evaluate(() => {
    const rules = [...document.styleSheets].flatMap((sheet) => {
      return [...sheet.cssRules];
    });

    rules.forEach((rule) => {
      if (rule instanceof CSSStyleRule && rule.selectorText.startsWith('*')) {
        rule.style.removeProperty('animation');
      }
    });
  });
};
