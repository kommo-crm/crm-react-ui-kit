import type * as ScrollLockModule from '..';

type ScrollLock = typeof ScrollLockModule;

const loadCopy = () => {
  let copy: ScrollLock | undefined;

  jest.isolateModules(() => {
    copy = jest.requireActual<ScrollLock>('..');
  });

  return copy as ScrollLock;
};

/**
 * Two builds of the package on one page: the kit has one, the application has
 * another.
 */
const kit = loadCopy();
const app = loadCopy();

const unlocks: (() => void)[] = [];

const createElement = () => {
  return document.body.appendChild(document.createElement('div'));
};

const lock = ({ lockScroll }: ScrollLock, element = createElement()) => {
  const unlock = lockScroll(element);

  unlocks.push(unlock);

  return unlock;
};

const isScrollLocked = (element = document.body) => {
  return element.hasAttribute('data-crm-ui-kit-scroll-lock');
};

describe('ScrollLock', () => {
  afterEach(() => {
    unlocks.splice(0).forEach((unlock) => unlock());
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('style');
  });

  it('should load separate copies of the module', () => {
    expect(kit.lockScroll).not.toBe(app.lockScroll);
  });

  it('should lock the page while at least one copy holds the lock', () => {
    expect(isScrollLocked()).toBe(false);

    const unlockKit = lock(kit);
    const unlockApp = lock(app);

    expect(isScrollLocked()).toBe(true);

    unlockKit();
    expect(isScrollLocked()).toBe(true);

    unlockApp();
    expect(isScrollLocked()).toBe(false);
  });

  it('should ignore repeated calls of the unlock function', () => {
    const element = createElement();
    const unlock = lock(kit, element);

    unlock();
    lock(kit, element);
    unlock();

    expect(isScrollLocked()).toBe(true);
  });

  it('should keep the page locked while one of two bans on the element is left', () => {
    const element = createElement();
    const unlockFirst = lock(kit, element);
    const unlockSecond = lock(app, element);

    unlockFirst();
    expect(isScrollLocked()).toBe(true);

    unlockSecond();
    expect(isScrollLocked()).toBe(false);
  });

  it('should hide the overflow without inline styles', () => {
    const unlock = lock(kit);

    expect(getComputedStyle(document.body).overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('');

    unlock();
    expect(getComputedStyle(document.body).overflow).toBe('');
  });

  /**
   * The browser takes `overflow` of the page from `html` when it is set there,
   * and the one of `body` no longer stops the scroll.
   */
  it('should lock html when it has its own overflow', () => {
    const { documentElement } = document;

    documentElement.style.overflowY = 'scroll';

    const unlock = lock(kit);
    const unlockUpper = lock(app);

    expect(isScrollLocked(documentElement)).toBe(true);
    expect(isScrollLocked()).toBe(false);

    unlockUpper();
    unlock();

    expect(isScrollLocked(documentElement)).toBe(false);
  });

  it('should unlock the page when the element is hidden by other code', () => {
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

    lock(kit, element);

    element.style.display = 'none';
    observers.get(element)?.();
    expect(isScrollLocked()).toBe(false);

    element.style.display = '';
    observers.get(element)?.();
    expect(isScrollLocked()).toBe(true);

    element.remove();
    observers.get(element)?.();
    expect(isScrollLocked()).toBe(false);

    window.ResizeObserver = original;
  });
});
