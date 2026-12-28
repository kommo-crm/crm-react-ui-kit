import type * as LayerStackModule from '../LayerStack';
import { type LayerHandle } from '../LayerStack.types';

type LayerStack = typeof LayerStackModule;

const loadCopy = () => {
  let copy: LayerStack | undefined;

  jest.isolateModules(() => {
    copy = jest.requireActual<LayerStack>('../LayerStack');
  });

  return copy as LayerStack;
};

/**
 * Two builds of the package on one page: the kit has one, the application has
 * another.
 */
const kit = loadCopy();
const app = loadCopy();

const handles: LayerHandle[] = [];

const createElement = (parent: HTMLElement = document.body) => {
  return parent.appendChild(document.createElement('div'));
};

const open = ({ addLayer }: LayerStack, element: HTMLElement) => {
  const handle = addLayer(element);

  handles.push(handle);

  return handle;
};

describe('LayerStack', () => {
  afterEach(() => {
    handles.splice(0).forEach((handle) => handle.remove());
    document.body.innerHTML = '';
  });

  it('should load separate copies of the module', () => {
    expect(kit.addLayer).not.toBe(app.addLayer);
  });

  it('should share the order of layers between the copies', () => {
    const lower = open(kit, createElement());
    const upper = open(app, createElement());

    expect(lower.isTopLayer()).toBe(false);
    expect(upper.isTopLayer()).toBe(true);
    expect(kit.getLayers()).toEqual(app.getLayers());

    upper.remove();

    expect(lower.isTopLayer()).toBe(true);
  });

  it('should move an element added again to the top', () => {
    const element = createElement();

    const oldHandle = open(kit, element);
    const other = open(kit, createElement());
    const newHandle = open(kit, element);

    expect(newHandle.isTopLayer()).toBe(true);
    expect(oldHandle.isTopLayer()).toBe(false);

    oldHandle.remove();

    expect(newHandle.isTopLayer()).toBe(true);
    expect(other.isTopLayer()).toBe(false);
  });

  it('should skip hidden, detached and closing layers', () => {
    const lower = open(kit, createElement());
    const wrapper = createElement();
    const upperElement = createElement(wrapper);

    open(kit, upperElement);

    wrapper.style.display = 'none';
    expect(lower.isTopLayer()).toBe(true);

    wrapper.style.display = '';
    expect(lower.isTopLayer()).toBe(false);

    app.setLayerClosing(upperElement, true);
    expect(lower.isTopLayer()).toBe(true);

    app.setLayerClosing(upperElement, false);
    expect(lower.isTopLayer()).toBe(false);

    upperElement.remove();
    expect(lower.isTopLayer()).toBe(true);
  });

  it.each(['keydown', 'pointerdown', 'click'])(
    'should remember the top layer at the moment %s started',
    (eventName) => {
      const lower = open(kit, createElement());
      const upper = open(app, createElement());
      const results: boolean[] = [];

      const handleUpper = () => upper.remove();

      const handleLower = (event: Event) => {
        results.push(lower.isTopLayer(event), lower.isTopLayer());
      };

      document.addEventListener(eventName, handleUpper);
      document.addEventListener(eventName, handleLower);
      document.body.dispatchEvent(new Event(eventName, { bubbles: true }));
      document.removeEventListener(eventName, handleUpper);
      document.removeEventListener(eventName, handleLower);

      expect(results).toEqual([false, true]);
    }
  );

  it('should report a layer hidden or shown by other code', () => {
    const observers = new Map<Element, () => void>();
    const { ResizeObserver: original } = window;

    window.ResizeObserver = class {
      private target: Element | undefined;

      constructor(private readonly callback: ResizeObserverCallback) {}

      public observe(target: Element) {
        this.target = target;
        observers.set(target, () => this.callback([], this));
      }

      public unobserve() {
        this.disconnect();
      }

      public disconnect() {
        if (this.target) {
          observers.delete(this.target);
        }
      }
    };

    const element = createElement();
    const layer = open(kit, element);
    const listener = jest.fn();
    const unsubscribe = app.subscribeToLayerStackUpdate(listener);

    observers.get(element)?.();
    expect(listener).not.toHaveBeenCalled();

    element.style.display = 'none';
    observers.get(element)?.();
    expect(listener).toHaveBeenCalledTimes(1);

    element.style.display = '';
    observers.get(element)?.();

    layer.remove();
    expect(observers.size).toBe(0);

    unsubscribe();
    window.ResizeObserver = original;
  });

  it('should notify the subscribers of every copy until they unsubscribe', () => {
    const listener = jest.fn();
    const unsubscribe = app.subscribeToLayerStackUpdate(listener);

    const element = createElement();
    const layer = open(kit, element);

    expect(listener).toHaveBeenCalledTimes(1);

    kit.setLayerClosing(element, true);
    kit.setLayerClosing(element, true);

    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    layer.remove();

    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('should ignore a repeated removal', () => {
    const listener = jest.fn();
    const layer = open(kit, createElement());

    layer.remove();

    const unsubscribe = kit.subscribeToLayerStackUpdate(listener);

    layer.remove();

    expect(listener).not.toHaveBeenCalled();

    open(kit, createElement());

    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
  });
});
