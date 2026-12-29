import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import {
  addSibling,
  type SiblingHandle,
} from '@kommo-crm/page-layers/Siblings';

import { Text, TextInheritColorTheme } from '@ui-kit/components/Text';

import { ContextMenuMode } from '../ContextMenu.enums';
import { ContextMenu } from '..';

/**
 * Controllers of the mocked `useIsAiming` instances that are currently
 * enabled. jsdom has no layout, so the real hook can never report aiming
 * and these scenarios are unreachable without the mock.
 */
const mockAimingControllers: Array<{ setAiming: (value: boolean) => void }> =
  [];

jest.mock('@kommo-crm/react-hooks', () => {
  const actual = jest.requireActual('@kommo-crm/react-hooks');
  const react = jest.requireActual<typeof import('react')>('react');

  return {
    ...actual,
    useIsAiming: ({
      isEnabled,
      onChange,
    }: {
      isEnabled?: boolean;
      onChange?: (aiming: boolean) => void;
    }) => {
      const ref = react.useRef(null);
      const isAimingRef = react.useRef(false);
      const onChangeRef = react.useRef(onChange);

      onChangeRef.current = onChange;

      react.useEffect(() => {
        if (!isEnabled) {
          return;
        }

        const controller = {
          setAiming: (value: boolean) => {
            if (isAimingRef.current === value) {
              return;
            }

            isAimingRef.current = value;
            onChangeRef.current?.(value);
          },
        };

        mockAimingControllers.push(controller);

        return () => {
          const index = mockAimingControllers.indexOf(controller);

          if (index !== -1) {
            mockAimingControllers.splice(index, 1);
          }

          isAimingRef.current = false;
        };
      }, [isEnabled]);

      return {
        isAiming: () => isAimingRef.current,
        ref,
      };
    },
  };
});

global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

const TRIGGER = 'ContextMenuTrigger';
const CONTENT = 'ContextMenuContent';
const SUB_TRIGGER = 'ContextMenuSubTrigger';
const SUB_CONTENT = 'ContextMenuSubContent';

const renderMenu = () =>
  render(
    <ContextMenu.Root mode={ContextMenuMode.CLICK}>
      <ContextMenu.Trigger data-testid={TRIGGER}>Menu</ContextMenu.Trigger>

      <ContextMenu.Portal>
        <ContextMenu.Content disableAutoPositioning data-testid={CONTENT}>
          <ContextMenu.Sub mode={ContextMenuMode.HOVER}>
            <ContextMenu.SubTrigger data-testid={SUB_TRIGGER}>
              <Text theme={TextInheritColorTheme} size="l">
                SubTrigger
              </Text>
            </ContextMenu.SubTrigger>

            <ContextMenu.Portal>
              <ContextMenu.SubContent data-testid={SUB_CONTENT}>
                <ContextMenu.Item>
                  <Text theme={TextInheritColorTheme} size="l">
                    Item in Sub
                  </Text>
                </ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );

const HoverMenu = ({
  name,
  onOpen,
}: {
  name: string;
  onOpen?: (isOpen: boolean) => void;
}) => (
  <ContextMenu.Root mode={ContextMenuMode.HOVER} onOpen={onOpen}>
    <ContextMenu.Trigger>{`${name} trigger`}</ContextMenu.Trigger>

    <ContextMenu.Portal>
      <ContextMenu.Content disableAutoPositioning data-testid={name}>
        <ContextMenu.Item>
          <Text theme={TextInheritColorTheme} size="l">
            {`${name} item`}
          </Text>
        </ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Portal>
  </ContextMenu.Root>
);

const getTrigger = (name: string) => screen.getByText(`${name} trigger`);

/**
 * Makes `:hover` observable in jsdom: the document reports a hovered element,
 * while no menu element matches `:hover` - the cursor is outside of the menu.
 */
const mockCursorOutsideOfMenu = () => {
  const querySelector = document.querySelector.bind(document);

  return jest
    .spyOn(document, 'querySelector')
    .mockImplementation((selector: string) =>
      selector === ':hover' ? document.body : querySelector(selector)
    );
};

describe('ContextMenu aiming', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    mockAimingControllers.length = 0;
  });

  it('Closes hover Sub under a click Root when the cursor leaves during aiming', async () => {
    const user = userEvent.setup();
    const hoverSpy = mockCursorOutsideOfMenu();

    renderMenu();

    await user.click(screen.getByTestId(TRIGGER));

    await waitFor(() => {
      expect(screen.getByTestId(CONTENT)).toBeInTheDocument();
    });

    await user.hover(screen.getByTestId(SUB_TRIGGER));

    await waitFor(() => {
      expect(screen.getByTestId(SUB_CONTENT)).toBeInTheDocument();
    });

    /**
     * The cursor moves toward the submenu, so aiming starts. The parent menu
     * is notified about it and starts swallowing the leave events of its items.
     */
    expect(mockAimingControllers).toHaveLength(1);

    act(() => {
      mockAimingControllers[0].setAiming(true);
    });

    /**
     * The cursor leaves the trigger while aiming is still active - the leave
     * event never reaches the submenu.
     */
    await user.unhover(screen.getByTestId(SUB_TRIGGER));

    expect(screen.getByTestId(SUB_CONTENT)).toBeInTheDocument();

    /**
     * Aiming stops with the cursor outside of the submenu, so the missed leave
     * has to be replayed and the submenu has to close.
     */
    act(() => {
      mockAimingControllers[0].setAiming(false);
    });

    await waitFor(
      () => {
        expect(screen.queryByTestId(SUB_CONTENT)).not.toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    hoverSpy.mockRestore();
  });

  it('Keeps hover Sub open when aiming stops with the cursor inside it', async () => {
    const user = userEvent.setup();

    renderMenu();

    await user.click(screen.getByTestId(TRIGGER));

    await waitFor(() => {
      expect(screen.getByTestId(CONTENT)).toBeInTheDocument();
    });

    await user.hover(screen.getByTestId(SUB_TRIGGER));

    await waitFor(() => {
      expect(screen.getByTestId(SUB_CONTENT)).toBeInTheDocument();
    });

    await user.hover(screen.getByTestId(SUB_CONTENT));

    act(() => {
      mockAimingControllers[0].setAiming(true);
    });

    act(() => {
      mockAimingControllers[0].setAiming(false);
    });

    expect(screen.getByTestId(SUB_CONTENT)).toBeInTheDocument();
  });

  describe('Several menus', () => {
    let sibling: SiblingHandle | undefined;

    afterEach(() => {
      sibling?.remove();
      sibling = undefined;
    });

    /**
     * Opens the first menu and moves the cursor toward it over the trigger of
     * the second one.
     */
    const hoverSecondOnTheWayToFirst = async () => {
      const user = userEvent.setup();

      await user.hover(getTrigger('First'));

      expect(await screen.findByTestId('First')).toBeInTheDocument();
      expect(mockAimingControllers).toHaveLength(1);

      const [{ setAiming }] = mockAimingControllers;

      act(() => setAiming(true));

      await user.hover(getTrigger('Second'));

      return { user, setAiming };
    };

    it('Opens when the cursor stops on its way to another menu', async () => {
      render(
        <>
          <HoverMenu name="First" />
          <HoverMenu name="Second" />
        </>
      );

      const { setAiming } = await hoverSecondOnTheWayToFirst();

      expect(screen.getByTestId('First')).toBeInTheDocument();
      expect(screen.queryByTestId('Second')).not.toBeInTheDocument();

      /**
       * The opened menu is positioned asynchronously.
       */
      await act(async () => setAiming(false));

      expect(screen.getByTestId('Second')).toBeInTheDocument();
      expect(screen.queryByTestId('First')).not.toBeInTheDocument();
    });

    it('Does not open when the cursor only passes its trigger', async () => {
      const onOpen = jest.fn();

      render(
        <>
          <HoverMenu name="First" />
          <HoverMenu name="Second" onOpen={onOpen} />
        </>
      );

      const { user, setAiming } = await hoverSecondOnTheWayToFirst();

      await user.hover(screen.getByTestId('First'));

      act(() => setAiming(false));

      expect(screen.getByTestId('First')).toBeInTheDocument();
      expect(onOpen).not.toHaveBeenCalled();

      await user.hover(getTrigger('Second'));

      expect(await screen.findByTestId('Second')).toBeInTheDocument();
      expect(onOpen.mock.calls).toEqual([[true]]);
    });

    it('Does not open after the unmount', async () => {
      const onOpen = jest.fn();

      const renderPage = (hasSecond: boolean) => (
        <>
          <HoverMenu name="First" />
          {hasSecond && <HoverMenu name="Second" onOpen={onOpen} />}
        </>
      );

      const { rerender } = render(renderPage(true));

      const { user, setAiming } = await hoverSecondOnTheWayToFirst();

      rerender(renderPage(false));

      act(() => setAiming(false));

      expect(onOpen).not.toHaveBeenCalled();

      rerender(renderPage(true));

      await user.hover(getTrigger('Second'));

      expect(await screen.findByTestId('Second')).toBeInTheDocument();
      expect(onOpen.mock.calls).toEqual([[true]]);
    });

    it('Is closed by an opened sibling even while the cursor is on its way to it', async () => {
      const user = userEvent.setup();

      render(<HoverMenu name="First" />);

      await user.hover(getTrigger('First'));

      expect(await screen.findByTestId('First')).toBeInTheDocument();

      const [{ setAiming }] = mockAimingControllers;

      act(() => setAiming(true));

      act(() => {
        sibling = addSibling({ opener: null, onSiblingOpen: jest.fn() });
      });

      expect(screen.queryByTestId('First')).not.toBeInTheDocument();

      act(() => setAiming(false));

      expect(screen.queryByTestId('First')).not.toBeInTheDocument();
    });

    it('Does not reopen after an item click when the cursor stops', async () => {
      const onOpen = jest.fn();

      render(
        <>
          <HoverMenu name="First" onOpen={onOpen} />
          <HoverMenu name="Second" />
        </>
      );

      const user = userEvent.setup();

      await user.hover(getTrigger('First'));
      await user.click(await screen.findByText('First item'));

      await waitFor(() => {
        expect(screen.queryByTestId('First')).not.toBeInTheDocument();
      });

      await user.hover(getTrigger('Second'));

      expect(await screen.findByTestId('Second')).toBeInTheDocument();

      const [{ setAiming }] = mockAimingControllers;

      act(() => setAiming(true));
      act(() => setAiming(false));

      expect(screen.getByTestId('Second')).toBeInTheDocument();
      expect(onOpen.mock.calls).toEqual([[true], [false]]);
    });
  });
});
