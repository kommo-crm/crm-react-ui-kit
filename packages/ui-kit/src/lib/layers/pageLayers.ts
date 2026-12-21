const key = Symbol.for('kommo.ui-kit.layer-mvp.v1');

export type LayerCloseReason = 'escape' | 'outside';

interface Registration {
  /**
   * Элемент, открывший окно.
   */
  trigger: HTMLElement;
  /**
   * Корневой элемент панели в портале.
   */
  surface: HTMLElement;
  /**
   * Колбэк на запрос закрытия этого окна.
   */
  requestClose: (reason: LayerCloseReason) => void;
}

interface Layer extends Registration {
  /**
   * Номер открытия в пределах документа.
   */
  id: number;
  /**
   * Номер окна с триггером внутри панели. У корневого окна — null.
   */
  parentId: number | null;
}

const createRegistry = (doc: Document) => {
  let layers: Layer[] = [];
  let nextId = 1;
  const observers = new Set<() => void>();
  const top = () => layers[layers.length - 1];
  const notify = () => observers.forEach((observer) => observer());

  const isInside = (layer: Layer, event: Event) => {
    const path = event.composedPath();

    return path.includes(layer.surface) || path.includes(layer.trigger);
  };

  /**
   * Закрепляем клик за окном на момент нажатия: к отпусканию оно может закрыться.
   */
  let press: { id?: number; inside: boolean } | undefined;

  const onPress = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) {
      return;
    }

    const layer = top();

    press = { id: layer?.id, inside: Boolean(layer && isInside(layer, event)) };
  };

  const clearPress = () => {
    press = undefined;
  };

  const onClick = (event: MouseEvent) => {
    const layer = top();
    const start = event.detail > 0 ? press : undefined;

    clearPress();

    if (!layer || (start && (start.id !== layer.id || start.inside))) {
      return;
    }

    if (!isInside(layer, event)) {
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

  const register = (entry: Registration) => {
    const parent = [...layers]
      .reverse()
      .find((layer) => layer.surface.contains(entry.trigger));
    const layer = { ...entry, id: nextId++, parentId: parent?.id ?? null };

    if (!layers.length) {
      doc.addEventListener('pointerdown', onPress, true);
      doc.addEventListener('pointercancel', clearPress, true);
      doc.addEventListener('click', onClick, true);
      doc.addEventListener('keydown', onKey);
    }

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

      if (!layers.length) {
        doc.removeEventListener('pointerdown', onPress, true);
        doc.removeEventListener('pointercancel', clearPress, true);
        doc.removeEventListener('click', onClick, true);
        doc.removeEventListener('keydown', onKey);
        clearPress();
      }

      notify();
    };
  };

  return {
    register,
    snapshot: () => layers as readonly Layer[],
    subscribe: (observer: () => void) => {
      observers.add(observer);

      return () => {
        observers.delete(observer);
      };
    },
  };
};

export const pageLayers = (doc: Document) => {
  const page = doc as Document & { [key]?: ReturnType<typeof createRegistry> };

  return (page[key] ??= createRegistry(doc));
};
