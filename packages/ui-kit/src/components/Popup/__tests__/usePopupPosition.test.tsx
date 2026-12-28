import { renderHook } from '@testing-library/react';
import { useFloating } from '@floating-ui/react-dom';

import type { PopupSide } from '../Popup.props';
import { usePopupPosition } from '../usePopupPosition';

jest.mock('@floating-ui/react-dom', () => ({
  ...jest.requireActual<object>('@floating-ui/react-dom'),
  useFloating: jest.fn(),
}));

const TRIGGER_HEIGHT = 36;
const PANEL_HEIGHT = 300;
const GAP = 2;

const mockRect = (element: HTMLElement, top: number, height: number) => {
  element.getBoundingClientRect = () =>
    ({ top, bottom: top + height, height }) as DOMRect;
};

interface Scene {
  /**
   * Side of the trigger that the panel opens on.
   */
  side: PopupSide;
  /**
   * Height of the scrollable parent, which starts at the top of the window.
   */
  parentHeight: number;
  /**
   * Top edge of the trigger inside the parent.
   */
  triggerTop: number;
}

/**
 * Opens a panel and returns how far the parent of its trigger has scrolled.
 */
const getScrolledBy = ({ side, parentHeight, triggerTop }: Scene) => {
  const parent = document.body.appendChild(document.createElement('div'));
  const anchor = parent.appendChild(document.createElement('button'));
  const floating = document.body.appendChild(document.createElement('div'));

  parent.style.overflowY = 'auto';
  Object.defineProperty(parent, 'clientHeight', { value: parentHeight });
  Object.defineProperty(parent, 'scrollHeight', { value: 2000 });
  mockRect(parent, 0, parentHeight);
  mockRect(anchor, triggerTop, TRIGGER_HEIGHT);
  mockRect(floating, 0, PANEL_HEIGHT);
  parent.scrollTop = 1000;

  jest.mocked(useFloating).mockReturnValue({
    elements: { reference: anchor, floating },
    placement: `${side}-start`,
    isPositioned: true,
    update: jest.fn(),
  } as unknown as ReturnType<typeof useFloating>);

  renderHook(() =>
    usePopupPosition(anchor, { gap: GAP, overflowBehavior: 'scroll' })
  );

  return parent.scrollTop - 1000;
};

describe('usePopupPosition with overflowBehavior="scroll"', () => {
  afterEach(() => document.body.replaceChildren());

  it.each<[string, Scene, number]>([
    [
      'does not scroll when the panel is in view',
      { side: 'bottom', parentHeight: 400, triggerTop: 20 },
      0,
    ],
    [
      'scrolls down until the whole panel is in view',
      { side: 'bottom', parentHeight: 400, triggerTop: 100 },
      38,
    ],
    [
      'scrolls up until the whole panel is in view',
      { side: 'top', parentHeight: 400, triggerTop: 264 },
      -38,
    ],
    [
      'stops at the top edge of the trigger in a low parent',
      { side: 'bottom', parentHeight: 120, triggerTop: 80 },
      80,
    ],
    [
      'stops at the bottom edge of the trigger in a low parent',
      { side: 'top', parentHeight: 120, triggerTop: 10 },
      -74,
    ],
    [
      'does not move a trigger that is cut at the top',
      { side: 'bottom', parentHeight: 120, triggerTop: -10 },
      0,
    ],
    [
      'does not move a trigger that is cut at the bottom',
      { side: 'top', parentHeight: 120, triggerTop: 100 },
      0,
    ],
  ])('%s', (_, scene, scrolledBy) => {
    expect(getScrolledBy(scene)).toBe(scrolledBy);
  });
});
