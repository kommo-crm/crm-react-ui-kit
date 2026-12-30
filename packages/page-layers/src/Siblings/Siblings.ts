import { findLayerByNode } from '../LayerStack/LayerStack.js';
import { createUpdateEvent } from '../lib/createUpdateEvent.js';
import { getGlobalState } from '../lib/getGlobalState.js';

import {
  type SiblingEntry,
  type SiblingHandle,
  type SiblingOptions,
  type SiblingsState,
} from './Siblings.types.js';

/**
 * How long after its closing a component still counts as being replaced, in
 * milliseconds. Buttons stand apart from each other: a tooltip closes when the
 * cursor leaves its button, and the next button is a moment away.
 */
const REPLACE_DELAY = 300;

const state = getGlobalState<SiblingsState>(
  '@kommo-crm/page-layers/siblings',
  () => ({ siblings: new Set() })
);

const { siblings } = state;

/**
 * The state may come from a version of the package without this field.
 */
const closedSiblings = (state.closedSiblings ??= new Set());

const { emit, subscribe } = createUpdateEvent('page-layers:siblings-update');

const findParent = (opener: Element | null) => {
  return opener && findLayerByNode(opener);
};

const getSiblings = (parent: HTMLElement | null) => {
  return [...siblings].filter((sibling) => sibling.parent === parent);
};

const rememberClosed = (entry: SiblingEntry) => {
  closedSiblings.add(entry);
  setTimeout(() => closedSiblings.delete(entry), REPLACE_DELAY);
};

/**
 * Has to be called on open: closes the opened siblings and remembers the
 * component.
 */
export const addSibling = (options: SiblingOptions): SiblingHandle => {
  const { opener, onSiblingOpen } = options;

  const entry: SiblingEntry = {
    parent: findParent(opener),
    opener,
    onSiblingOpen,
  };

  const siblingsToClose = getSiblings(entry.parent);

  siblings.add(entry);
  siblingsToClose.forEach((sibling) => sibling.onSiblingOpen());

  return {
    setHeld: (isHeld) => {
      if (siblings.has(entry) && Boolean(entry.isHeld) !== isHeld) {
        entry.isHeld = isHeld;
        emit();
      }
    },
    remove: () => {
      if (siblings.delete(entry)) {
        rememberClosed(entry);
        emit();
      }
    },
  };
};

/**
 * Tells whether a connected component is opened from the same place or has just
 * been closed there. The one that is about to replace it can appear without an
 * animation.
 */
export const hasSiblings = (opener: Element | null): boolean => {
  const parent = findParent(opener);

  /**
   * A component that is opened again replaces nothing.
   */
  const isJustReplaced = [...closedSiblings].some((sibling) => {
    return sibling.parent === parent && sibling.opener !== opener;
  });

  return isJustReplaced || getSiblings(parent).length > 0;
};

/**
 * Has to be called before open. Calls `onReady` at once if no sibling holds
 * its place, otherwise when the place is free. Returns the function that
 * cancels the wait.
 */
export const waitForSiblings = (
  opener: Element | null,
  onReady: () => void
): (() => void) => {
  const parent = findParent(opener);

  const isPlaceHeld = () => getSiblings(parent).some(({ isHeld }) => isHeld);

  if (!isPlaceHeld()) {
    onReady();

    return () => undefined;
  }

  const stopWaiting = subscribe(() => {
    if (!isPlaceHeld()) {
      stopWaiting();
      onReady();
    }
  });

  return stopWaiting;
};
