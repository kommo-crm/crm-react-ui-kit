import { findLayerByNode } from '../LayerStack/LayerStack.js';
import { createUpdateEvent } from '../lib/createUpdateEvent.js';
import { getGlobalState } from '../lib/getGlobalState.js';

import {
  type SiblingEntry,
  type SiblingHandle,
  type SiblingOptions,
  type SiblingsState,
} from './Siblings.types.js';

const { siblings } = getGlobalState<SiblingsState>(
  '@kommo-crm/page-layers/siblings',
  () => ({ siblings: new Set() })
);

const { emit, subscribe } = createUpdateEvent('page-layers:siblings-update');

const findParent = (opener: Element | null) => {
  return opener && findLayerByNode(opener);
};

const getSiblings = (parent: HTMLElement | null) => {
  return [...siblings].filter((sibling) => sibling.parent === parent);
};

/**
 * Has to be called on open: closes the opened siblings and remembers the
 * component.
 */
export const addSibling = (options: SiblingOptions): SiblingHandle => {
  const { opener, onSiblingOpen } = options;

  const entry: SiblingEntry = { parent: findParent(opener), onSiblingOpen };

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
        emit();
      }
    },
  };
};

/**
 * Tells whether a connected component is opened from the same place. The one
 * that is about to replace it can appear without an animation.
 */
export const hasSiblings = (opener: Element | null): boolean => {
  return getSiblings(findParent(opener)).length > 0;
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
