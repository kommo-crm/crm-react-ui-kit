import { act, renderHook } from '@testing-library/react';

import { noop } from '@ui-kit/utils';

import { DEFAULT_AVOID_COLLISIONS, useListPlacement } from './useListPlacement';

type VerticalRect = { top: number; bottom: number };

const createRect = (rect: VerticalRect): DOMRect => ({
  top: rect.top,
  bottom: rect.bottom,
  height: rect.bottom - rect.top,
  left: 0,
  right: 0,
  width: 0,
  x: 0,
  y: rect.top,
  toJSON: () => ({}),
});

/**
 * jsdom has no layout: the anchor gets a mutable rect and the list
 * gets its height and its offset parent, which is the anchor.
 */
const createElements = (listHeight: number) => {
  let anchorRect: VerticalRect = { top: 0, bottom: 0 };

  const anchor = document.createElement('div');
  const list = document.createElement('div');
  const focusTarget = document.createElement('ul');

  anchor.getBoundingClientRect = () => createRect(anchorRect);
  list.style.height = `${listHeight}px`;
  Object.defineProperty(list, 'offsetHeight', { value: listHeight });
  Object.defineProperty(list, 'offsetParent', { value: anchor });
  focusTarget.tabIndex = 0;

  list.appendChild(focusTarget);
  anchor.appendChild(list);
  document.body.appendChild(anchor);

  return {
    list,
    focusTarget,
    setAnchorRect: (next: VerticalRect) => {
      anchorRect = next;
    },
    cleanup: () => anchor.remove(),
  };
};

const createBoundary = (rect: VerticalRect) => {
  const boundary = document.createElement('div');

  boundary.getBoundingClientRect = () => createRect(rect);
  Object.defineProperty(boundary, 'clientHeight', {
    value: rect.bottom - rect.top,
  });

  return boundary;
};

/**
 * Placement of the last render: `result.current` of `renderHook` changes
 * only after the layout effects of that render.
 */
let lastRenderedPlacement: string | null = null;

/**
 * The list flips in every case that does not say otherwise,
 * so the cases do not depend on DEFAULT_AVOID_COLLISIONS.
 */
const renderUseListPlacement = (
  elements: ReturnType<typeof createElements>,
  collisionBoundary?: Element,
  avoidCollisions: boolean | 'default' = true
) => {
  const focusRef = { current: elements.focusTarget };
  const boxRef = { current: elements.list };

  const hook = renderHook(
    ({ isOpened }) => {
      const result = useListPlacement({
        isOpened,
        focusRef,
        boxRef,
        collisionBoundary,
        avoidCollisions:
          avoidCollisions === 'default' ? undefined : avoidCollisions,
      });

      lastRenderedPlacement = result.placement;

      return result;
    },
    { initialProps: { isOpened: false } }
  );

  act(() => {
    hook.result.current.setListRef(elements.list);
  });

  return hook;
};

/**
 * floating-ui computes the position in a promise chain,
 * a macrotask runs after all of it.
 */
const flushPlacement = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 0)));

/**
 * jsdom has no ResizeObserver, autoUpdate observes the elements with it.
 */
class ResizeObserverMock {
  observe = noop;

  unobserve = noop;

  disconnect = noop;
}

beforeAll(() => {
  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    value: ResizeObserverMock,
  });
});

describe('useListPlacement', () => {
  const setViewportHeight = (value: number) => {
    Object.defineProperty(document.documentElement, 'clientHeight', {
      configurable: true,
      value,
    });
  };

  let elements: ReturnType<typeof createElements>;

  afterEach(() => {
    elements.cleanup();
    setViewportHeight(0);
  });

  it('should default to "bottom" while closed', async () => {
    setViewportHeight(500);
    elements = createElements(250);

    const { result } = renderUseListPlacement(elements);

    await flushPlacement();

    expect(result.current.placement).toBe('bottom');
  });

  it('should stay "bottom" when the list fits below', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    elements.setAnchorRect({ top: 60, bottom: 100 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('bottom');
  });

  it('should flip to "top" when the list overflows the viewport bottom', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    /**
     * Below the list spans 360-610, above it spans 150-400.
     */
    elements.setAnchorRect({ top: 360, bottom: 400 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('top');
  });

  it('should keep "bottom" when the list fits neither side, though it overflows less above', async () => {
    setViewportHeight(500);
    elements = createElements(600);
    /**
     * Below the list spans 360-960 (460 out), above it spans -200-400 (200 out).
     */
    elements.setAnchorRect({ top: 360, bottom: 400 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('bottom');
  });

  it('should keep "bottom" when the list fits neither side but overflows less below', async () => {
    setViewportHeight(500);
    elements = createElements(600);
    /**
     * Below the list spans 60-660 (160 out), above it spans -500-100 (500 out).
     */
    elements.setAnchorRect({ top: 60, bottom: 100 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('bottom');
  });

  it('should flip to "top" when the CSS top of the list makes it overflow', async () => {
    setViewportHeight(600);
    elements = createElements(250);
    /**
     * Covering the anchor the list would span 340-590,
     * moved 24px under it by CSS it spans 364-614.
     */
    elements.list.style.top = '24px';
    elements.setAnchorRect({ top: 340, bottom: 360 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('top');
  });

  it('should mirror the CSS top of the list when it flips', async () => {
    setViewportHeight(600);
    elements = createElements(250);
    elements.list.style.top = '24px';
    elements.setAnchorRect({ top: 340, bottom: 360 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    expect(result.current.style).toBeUndefined();

    await flushPlacement();

    expect(result.current.placement).toBe('top');
    expect(result.current.style).toEqual({ top: 'auto', bottom: '24px' });
  });

  it('should leave the position to CSS while the list opens below', async () => {
    setViewportHeight(600);
    elements = createElements(250);
    elements.list.style.top = '24px';
    elements.setAnchorRect({ top: 40, bottom: 60 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('bottom');
    expect(result.current.style).toBeUndefined();
  });

  it('should flip with avoidCollisions turned on', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    elements.setAnchorRect({ top: 360, bottom: 400 });

    const { result, rerender } = renderUseListPlacement(
      elements,
      undefined,
      true
    );

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('top');
  });

  it('should take DEFAULT_AVOID_COLLISIONS without avoidCollisions', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    elements.setAnchorRect({ top: 360, bottom: 400 });

    const { result, rerender } = renderUseListPlacement(
      elements,
      undefined,
      'default'
    );

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe(
      DEFAULT_AVOID_COLLISIONS ? 'top' : 'bottom'
    );
  });

  it('should stay "bottom" with avoidCollisions turned off', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    elements.setAnchorRect({ top: 360, bottom: 400 });

    const { result, rerender } = renderUseListPlacement(
      elements,
      undefined,
      false
    );

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('bottom');
  });

  it('should reset to "bottom" after closing', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    elements.setAnchorRect({ top: 360, bottom: 400 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();
    expect(result.current.placement).toBe('top');

    rerender({ isOpened: false });
    expect(result.current.placement).toBe('bottom');
  });

  it('should flip to "top" when the open list starts to overflow after a resize', async () => {
    setViewportHeight(600);
    elements = createElements(250);
    /**
     * Below the list spans 260-510, it fits until the viewport shrinks.
     */
    elements.setAnchorRect({ top: 260, bottom: 300 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();
    expect(result.current.placement).toBe('bottom');

    setViewportHeight(500);
    window.dispatchEvent(new Event('resize'));
    await flushPlacement();

    expect(result.current.placement).toBe('top');
  });

  it('should flip back to "bottom" when a scroll frees the space below', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    elements.setAnchorRect({ top: 360, bottom: 400 });

    const { result, rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });
    await flushPlacement();
    expect(result.current.placement).toBe('top');

    elements.setAnchorRect({ top: 60, bottom: 100 });
    window.dispatchEvent(new Event('scroll'));
    await flushPlacement();

    expect(result.current.placement).toBe('bottom');
  });

  it('should flip to "top" when the list overflows the collision boundary', async () => {
    setViewportHeight(600);
    elements = createElements(250);
    /**
     * Below the list spans 260-510: inside the viewport,
     * but out of the boundary ending at 400.
     */
    elements.setAnchorRect({ top: 260, bottom: 300 });

    const { result, rerender } = renderUseListPlacement(
      elements,
      createBoundary({ top: 0, bottom: 400 })
    );

    rerender({ isOpened: true });
    await flushPlacement();

    expect(result.current.placement).toBe('top');
  });

  it('should scroll the page to the list once, after it flips', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    elements.setAnchorRect({ top: 360, bottom: 400 });

    const placements: Array<string | null> = [];

    const { rerender } = renderUseListPlacement(elements);

    elements.list.scrollIntoView = jest.fn(() => {
      placements.push(lastRenderedPlacement);
    });

    rerender({ isOpened: true });
    expect(elements.list.scrollIntoView).not.toHaveBeenCalled();

    await flushPlacement();
    window.dispatchEvent(new Event('scroll'));
    await flushPlacement();

    expect(elements.list.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(elements.list.scrollIntoView).toHaveBeenCalledWith({
      block: 'nearest',
    });
    expect(placements).toEqual(['top']);
  });

  it('should scroll the page to the list right away without avoidCollisions', async () => {
    setViewportHeight(500);
    elements = createElements(250);
    elements.list.scrollIntoView = jest.fn();

    const { rerender } = renderUseListPlacement(elements, undefined, false);

    rerender({ isOpened: true });

    expect(elements.list.scrollIntoView).toHaveBeenCalledTimes(1);

    await flushPlacement();
  });

  it('should keep the focus that went inside the list box on open', async () => {
    setViewportHeight(500);
    elements = createElements(250);

    const field = document.createElement('input');

    elements.list.appendChild(field);
    field.focus();

    const { rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });

    expect(document.activeElement).toBe(field);

    await flushPlacement();
  });

  it('should focus the list when opened', async () => {
    setViewportHeight(500);
    elements = createElements(250);

    const { rerender } = renderUseListPlacement(elements);

    rerender({ isOpened: true });

    expect(document.activeElement).toBe(elements.focusTarget);

    await flushPlacement();
  });
});
