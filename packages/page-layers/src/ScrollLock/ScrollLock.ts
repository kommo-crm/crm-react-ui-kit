import { getGlobalState } from '../lib/getGlobalState.js';
import { isElementHidden } from '../lib/isElementHidden.js';
import { observeVisibility } from '../lib/observeVisibility.js';

import {
  type ScrollLockEntry,
  type ScrollLockState,
} from './ScrollLock.types.js';

const LOCK_ATTRIBUTE = 'data-crm-ui-kit-scroll-lock';
const STYLE_ID = 'page-layers-scroll-lock';

const { locks } = getGlobalState<ScrollLockState>(
  '@kommo-crm/page-layers/scroll-lock',
  () => ({ locks: new Set() })
);

const ensureStyle = () => {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  /**
   * The style lives in a tag instead of `body.style`: other code on the page
   * resets the inline `overflow` when its own overlay closes.
   */
  const style = document.createElement('style');

  style.id = STYLE_ID;
  style.textContent = `[${LOCK_ATTRIBUTE}] { overflow: hidden !important; }`;
  document.head.appendChild(style);
};

/**
 * Element whose `overflow` works for the whole page.
 */
const getScrollRoot = () => {
  const { body, documentElement } = document;
  const { overflowY } = getComputedStyle(documentElement);

  /**
   * The page takes `overflow` from `body` only while `html` has none of its own.
   * The value is empty in jsdom.
   */
  return overflowY === '' || overflowY === 'visible' ? body : documentElement;
};

const updatePage = () => {
  const { body, documentElement } = document;

  const isLocked = [...locks].some(({ element }) => !isElementHidden(element));

  /**
   * The attribute itself changes `overflow`, so a locked page keeps the root
   * it was locked with.
   */
  const isAlreadyLocked = [body, documentElement].some((element) => {
    return element.hasAttribute(LOCK_ATTRIBUTE);
  });

  if (isLocked && !isAlreadyLocked) {
    ensureStyle();
    getScrollRoot().setAttribute(LOCK_ATTRIBUTE, '');
  }

  if (!isLocked) {
    body.removeAttribute(LOCK_ATTRIBUTE);
    documentElement.removeAttribute(LOCK_ATTRIBUTE);
  }
};

/**
 * Forbids scrolling the page while `element` is visible. Returns the function
 * that lifts this ban only. Its repeated calls do nothing.
 */
export const lockScroll = (element: HTMLElement): (() => void) => {
  const lock: ScrollLockEntry = { element };

  locks.add(lock);
  updatePage();

  const stopObserving = observeVisibility(element, updatePage);

  return () => {
    stopObserving();

    if (locks.delete(lock)) {
      updatePage();
    }
  };
};
