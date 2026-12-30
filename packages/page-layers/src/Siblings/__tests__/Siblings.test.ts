import type * as LayerStackModule from '../../LayerStack/LayerStack';
import type * as SiblingsModule from '../Siblings';

type Copy = typeof LayerStackModule & typeof SiblingsModule;

const loadCopy = () => {
  let copy: Copy | undefined;

  jest.isolateModules(() => {
    copy = {
      ...jest.requireActual<typeof LayerStackModule>(
        '../../LayerStack/LayerStack'
      ),
      ...jest.requireActual<typeof SiblingsModule>('../Siblings'),
    };
  });

  return copy as Copy;
};

/**
 * Two builds of the package on one page: the kit has one, the application has
 * another.
 */
const kit = loadCopy();
const app = loadCopy();

const cleanups: Array<() => void> = [];

const createElement = (parent: HTMLElement = document.body) => {
  return parent.appendChild(document.createElement('div'));
};

const openLayer = (parent?: HTMLElement) => {
  const element = createElement(parent);

  cleanups.push(kit.addLayer(element).remove);

  return element;
};

/**
 * Opens a component from a button inside `place`.
 */
const open = (copy: Copy, place?: HTMLElement) => {
  const onSiblingOpen = jest.fn();

  const handle = copy.addSibling({
    opener: createElement(place),
    onSiblingOpen,
  });

  cleanups.push(handle.remove);

  return { ...handle, onSiblingOpen };
};

const wait = (copy: Copy, place?: HTMLElement) => {
  const onReady = jest.fn();
  const cancel = copy.waitForSiblings(createElement(place), onReady);

  cleanups.push(cancel);

  return { cancel, onReady };
};

describe('Siblings', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    cleanups.splice(0).forEach((cleanup) => cleanup());
    jest.runAllTimers();
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  it('should load separate copies of the module', () => {
    expect(kit.addSibling).not.toBe(app.addSibling);
  });

  describe('addSibling', () => {
    it('should close a component opened from the same place by another copy', () => {
      const first = open(kit);
      const second = open(app);

      expect(first.onSiblingOpen).toHaveBeenCalledTimes(1);
      expect(second.onSiblingOpen).not.toHaveBeenCalled();
    });

    it('should not add the component to the layer stack', () => {
      open(kit);

      expect(kit.getLayers()).toEqual([]);
    });

    it('should not close the component it is opened from', () => {
      const outer = open(kit);
      const inner = open(kit, openLayer());

      expect(outer.onSiblingOpen).not.toHaveBeenCalled();
      expect(inner.onSiblingOpen).not.toHaveBeenCalled();

      open(kit);

      expect(outer.onSiblingOpen).toHaveBeenCalledTimes(1);
    });

    it('should close only the components of the same window', () => {
      const pageMenu = open(kit);
      const dialog = openLayer();
      const first = open(kit, dialog);

      open(app, dialog);

      expect(first.onSiblingOpen).toHaveBeenCalledTimes(1);
      expect(pageMenu.onSiblingOpen).not.toHaveBeenCalled();
    });

    it('should count a component without the opener as opened from the page', () => {
      const pageMenu = open(kit);
      const dialogMenu = open(kit, openLayer());

      cleanups.push(
        kit.addSibling({ opener: null, onSiblingOpen: jest.fn() }).remove
      );

      expect(pageMenu.onSiblingOpen).toHaveBeenCalledTimes(1);
      expect(dialogMenu.onSiblingOpen).not.toHaveBeenCalled();
    });

    it('should not touch a closed component', () => {
      const first = open(kit);

      first.remove();
      first.remove();

      const second = open(kit);

      open(kit);

      expect(first.onSiblingOpen).not.toHaveBeenCalled();
      expect(second.onSiblingOpen).toHaveBeenCalledTimes(1);
    });

    it('should close a component that holds its place', () => {
      const first = open(kit);

      first.setHeld(true);
      open(app);

      expect(first.onSiblingOpen).toHaveBeenCalledTimes(1);
    });
  });

  describe('hasSiblings', () => {
    it('should see a component opened from the same place by another copy', () => {
      const place = openLayer();

      expect(app.hasSiblings(createElement(place))).toBe(false);

      const menu = open(kit, place);

      expect(app.hasSiblings(createElement(place))).toBe(true);
      expect(app.hasSiblings(createElement())).toBe(false);

      menu.remove();
      jest.runAllTimers();

      expect(app.hasSiblings(createElement(place))).toBe(false);
    });

    it('should count a component that closed a moment ago in another copy', () => {
      const place = openLayer();

      open(kit, place).remove();
      jest.advanceTimersByTime(200);

      expect(app.hasSiblings(createElement(place))).toBe(true);
      expect(app.hasSiblings(createElement())).toBe(false);

      jest.advanceTimersByTime(200);

      expect(app.hasSiblings(createElement(place))).toBe(false);
    });

    it('should not count the component itself when it opens again', () => {
      const opener = createElement();

      kit.addSibling({ opener, onSiblingOpen: jest.fn() }).remove();

      expect(kit.hasSiblings(opener)).toBe(false);
      expect(kit.hasSiblings(createElement())).toBe(true);
    });

    it('should count a component without the opener as opened from the page', () => {
      open(kit);

      expect(kit.hasSiblings(null)).toBe(true);
    });
  });

  describe('waitForSiblings', () => {
    it('should not wait for a sibling that does not hold its place', () => {
      open(kit);

      expect(wait(app).onReady).toHaveBeenCalledTimes(1);
    });

    it('should wait until the sibling releases its place', () => {
      const menu = open(kit);

      menu.setHeld(true);

      const { onReady } = wait(app);

      expect(onReady).not.toHaveBeenCalled();

      menu.setHeld(false);

      expect(onReady).toHaveBeenCalledTimes(1);

      menu.setHeld(true);
      menu.setHeld(false);

      expect(onReady).toHaveBeenCalledTimes(1);
    });

    it('should wait until the sibling closes', () => {
      const menu = open(kit);

      menu.setHeld(true);

      const { onReady } = wait(app);

      menu.remove();

      expect(onReady).toHaveBeenCalledTimes(1);
    });

    it('should wait for all the siblings', () => {
      const first = open(kit);

      first.setHeld(true);

      const second = open(app);

      second.setHeld(true);

      const { onReady } = wait(kit);

      first.setHeld(false);

      expect(onReady).not.toHaveBeenCalled();

      second.setHeld(false);

      expect(onReady).toHaveBeenCalledTimes(1);
    });

    it('should not wait for a component opened from another place', () => {
      open(kit).setHeld(true);

      expect(wait(kit, openLayer()).onReady).toHaveBeenCalledTimes(1);
    });

    it('should not call back after the cancellation', () => {
      const menu = open(kit);

      menu.setHeld(true);

      const { cancel, onReady } = wait(kit);
      const active = wait(kit);

      cancel();
      menu.setHeld(false);

      expect(onReady).not.toHaveBeenCalled();
      expect(active.onReady).toHaveBeenCalledTimes(1);
    });

    it('should ignore a closed component that holds its place', () => {
      const menu = open(kit);

      menu.remove();
      menu.setHeld(true);

      expect(wait(kit).onReady).toHaveBeenCalledTimes(1);
    });
  });
});
