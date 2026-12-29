import { createUpdateEvent } from '../lib/createUpdateEvent.js';
import { getGlobalState } from '../lib/getGlobalState.js';
import { isElementHidden } from '../lib/isElementHidden.js';
import { observeVisibility } from '../lib/observeVisibility.js';

import {
  type LayerEntry,
  type LayerHandle,
  type LayerStackState,
} from './LayerStack.types.js';

const { layers } = getGlobalState<LayerStackState>(
  '@kommo-crm/page-layers/layer-stack',
  () => ({ layers: new Map() })
);

const { emit, subscribe } = createUpdateEvent('page-layers:layer-stack-update');

/**
 * Events after which one layer may close before the handlers of another one
 * run.
 */
const TRACKED_EVENTS = ['keydown', 'pointerdown', 'click'] as const;

/**
 * Top layer at the moment the event started.
 */
const topElementByEvent = new WeakMap<Event, HTMLElement | null>();

/**
 * Visible layers from bottom to top.
 */
export const getLayers = (): readonly HTMLElement[] => {
  return [...layers]
    .filter(([element, { isClosing }]) => {
      return !isClosing && !isElementHidden(element);
    })
    .map(([element]) => element);
};

const getTopElement = () => {
  const visibleLayers = getLayers();

  return visibleLayers[visibleLayers.length - 1] ?? null;
};

if (typeof window !== 'undefined') {
  TRACKED_EVENTS.forEach((eventName) => {
    /**
     * Capture phase of `window` runs before any other handler.
     */
    window.addEventListener(
      eventName,
      (event) => {
        topElementByEvent.set(event, getTopElement());
      },
      true
    );
  });
}

/**
 * Top layer that contains the node, `null` for a node of the page itself. For
 * the other mechanisms only.
 */
export const findLayerByNode = (node: Node): HTMLElement | null => {
  const parents = getLayers().filter((layer) => layer.contains(node));

  return parents[parents.length - 1] ?? null;
};

/**
 * Puts the element on top. An element already in the stack moves up.
 */
export const addLayer = (element: HTMLElement): LayerHandle => {
  const entry: LayerEntry = {};

  /**
   * The same element may have been added again: the old handle must not touch
   * the new entry.
   */
  const isOwnEntry = () => layers.get(element) === entry;

  layers.delete(element);
  layers.set(element, entry);
  emit();

  const stopObserving = observeVisibility(element, () => {
    if (isOwnEntry()) {
      emit();
    }
  });

  return {
    isTopLayer: (event) => {
      if (!isOwnEntry()) {
        return false;
      }

      const topElement =
        event && topElementByEvent.has(event)
          ? topElementByEvent.get(event)
          : getTopElement();

      return topElement === element;
    },
    remove: () => {
      stopObserving();

      if (isOwnEntry()) {
        layers.delete(element);
        emit();
      }
    },
  };
};

/**
 * Marks the layer as playing its exit animation. If it opens again, it keeps
 * its place in the stack. For the hooks only.
 */
export const setLayerClosing = (element: HTMLElement, isClosing: boolean) => {
  const entry = layers.get(element);

  if (!entry || Boolean(entry.isClosing) === isClosing) {
    return;
  }

  entry.isClosing = isClosing;
  emit();
};

/**
 * Everything under the element, the hidden and the closing layers included, or
 * `null` when it is not in the stack. For the hooks only.
 */
export const getElementsBelow = (
  element: HTMLElement
): readonly HTMLElement[] | null => {
  const elements = [...layers.keys()];
  const index = elements.indexOf(element);

  return index === -1 ? null : elements.slice(0, index);
};

/**
 * Calls `listener` after every change. Returns the unsubscribe function.
 */
export const subscribeToLayerStackUpdate = subscribe;
