import type {
  Layer,
  LayerPress,
  LayerRegistration,
  PageLayerDocument,
  PageLayerRegistry,
} from './pageLayers.types';

export type { LayerCloseReason } from './pageLayers.types';

const key = Symbol.for('kommo.ui-kit.layer-mvp.v1');

const findParent = (layers: readonly Layer[], trigger: HTMLElement) =>
  [...layers].reverse().find((layer) => layer.surface.contains(trigger));

const replaceTrigger = (
  layers: readonly Layer[],
  surface: HTMLElement,
  trigger: HTMLElement
) => {
  const index = layers.findIndex((item) => item.surface === surface);
  const layer = layers[index];

  if (!layer || layer.trigger === trigger) {
    return false;
  }

  layer.trigger = trigger;
  layer.parentId = findParent(layers.slice(0, index), trigger)?.id ?? null;

  return true;
};

const createRegistry = (doc: Document): PageLayerRegistry => {
  let layers: Layer[] = [];
  let nextId = 1;
  const observers = new Set<() => void>();
  const top = () => layers[layers.length - 1];
  const notify = () => observers.forEach((observer) => observer());

  const isInside = (layer: Layer, path: EventTarget[]) =>
    path.includes(layer.surface) || path.includes(layer.trigger);

  /**
   * Keep the recipient from pointerdown in case the layer closes before click.
   */
  let press: LayerPress | undefined;

  const onPress = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) {
      return;
    }

    const layer = top();

    press = {
      id: layer?.id,
      inside: Boolean(layer && isInside(layer, event.composedPath())),
    };
  };

  const clearPress = () => {
    press = undefined;
  };

  const onClick = (event: MouseEvent) => {
    const layer = top();
    const start = event.detail > 0 ? press : undefined;

    clearPress();

    if (!layer) {
      return;
    }

    const path = event.composedPath();
    const sameOpening = !start || start.id === layer.id;

    if (sameOpening && isInside(layer, path)) {
      return;
    }

    /**
     * Let the underlying trigger receive the click without toggling its layer.
     */
    if (layers.some((item) => path.includes(item.trigger))) {
      event.preventDefault();
    }

    if (sameOpening && !start?.inside) {
      layer.requestClose('outside');
    }
  };

  const onKey = (event: KeyboardEvent) => {
    const layer = top();

    if (
      !layer ||
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      event.keyCode === 229
    ) {
      return;
    }

    event.preventDefault();
    layer.requestClose('escape');
  };

  /**
   * Keep tracking gestures while the stack is temporarily empty.
   */
  doc.addEventListener('pointerdown', onPress, true);
  doc.addEventListener('pointercancel', clearPress, true);
  doc.addEventListener('click', onClick, true);
  doc.addEventListener('keydown', onKey);

  const register = (entry: LayerRegistration) => {
    const parent = findParent(layers, entry.trigger);
    const layer = { ...entry, id: nextId++, parentId: parent?.id ?? null };

    layers = [...layers, layer];
    notify();

    return () => {
      if (!layers.includes(layer)) {
        return;
      }

      const removed = new Set([layer.id]);

      layers = layers.filter((item) => {
        if (item.parentId !== null && removed.has(item.parentId)) {
          removed.add(item.id);
        }

        return !removed.has(item.id);
      });

      notify();
    };
  };

  return {
    register,
    updateTrigger: (surface: HTMLElement, trigger: HTMLElement) => {
      if (replaceTrigger(layers, surface, trigger)) {
        layers = [...layers];
        notify();
      }
    },
    snapshot: () => layers,
    subscribe: (observer: () => void) => {
      observers.add(observer);

      return () => {
        observers.delete(observer);
      };
    },
  };
};

export const getPageLayers = (doc: Document) => {
  const page = doc as PageLayerDocument<typeof key>;

  return (page[key] ??= createRegistry(doc));
};

/**
 * Updates the trigger without changing the stacking order of descendant layers.
 */
export const updateLayerTrigger = (
  surface: HTMLElement,
  trigger: HTMLElement
) => {
  const registry = getPageLayers(surface.ownerDocument);

  if (registry.updateTrigger) {
    registry.updateTrigger(surface, trigger);
  } else {
    /**
     * The v1 prototype exposes its layer entries through snapshot().
     */
    replaceTrigger(registry.snapshot(), surface, trigger);
  }
};
