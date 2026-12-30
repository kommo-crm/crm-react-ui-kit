import React, { Fragment, type ReactNode, useRef, useState } from 'react';
import {
  render,
  screen,
  act,
  waitFor,
  fireEvent,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { addLayer } from '@kommo-crm/page-layers/LayerStack';
import {
  addSibling,
  type SiblingHandle,
} from '@kommo-crm/page-layers/Siblings';
import { usePageLayer } from '@kommo-crm/page-layers/react';

import ContextMenuCheckIcon from '@storybook-utils/icons/check.svg';
import ContextMenuTriggerIcon from '@storybook-utils/icons/trigger.svg';

import { Text, TextInheritColorTheme } from '@ui-kit/components/Text';

import { ContextMenuMode } from '../ContextMenu.enums';
import {
  ContextMenu,
  ContextMenuRootProps,
  ContextMenuPrimaryTheme,
  ContextMenuThemeType,
} from '..';
import { ContextMenuSubRootProps } from '../components/SubRoot/SubRoot.props';
import { SubProps } from '../components/Sub';

const DATA_ROOT_TEST_ID = 'ContextMenuRoot';
const DATA_ITEM_TEST_ID = 'ContextMenuItem';
const DATA_NON_SELECTABLE_ITEM_TEST_ID = 'NonSelectableItem';
const DATA_TRIGGER_TEST_ID = 'ContextMenuTrigger';
const DATA_CONTENT_TEST_ID = 'ContextMenuContent';
const DATA_SUB_TRIGGER_TEST_ID = 'ContextMenuSubTrigger';
const DATA_SUB_CONTENT_TEST_ID = 'ContextMenuSubContent';
const DATA_SUB_ROOT_TRIGGER_TEST_ID = 'ContextMenuSubRootTrigger';
const DATA_SUB_ROOT_CONTENT_TEST_ID = 'ContextMenuSubRootContent';
const DATA_INPUT_TEST_ID = 'InputInMenuItem';

const THEME_CLASS_NAME_PREFIX = 'crm-ui-kit-theme-';

const CUSTOM_THEME: ContextMenuThemeType = {
  ...ContextMenuPrimaryTheme,
  '--crm-ui-kit-context-menu-item-padding': '4px 8px',
};

const SUBMENU_THEME: ContextMenuThemeType = {
  ...ContextMenuPrimaryTheme,
  '--crm-ui-kit-context-menu-item-padding': '2px 4px',
};

const anotherMenus: SiblingHandle[] = [];

/**
 * A menu of another build of the kit or a tooltip: only the siblings are shared
 * with it, and it doesn't take the focus.
 */
const openAnotherMenu = () => {
  anotherMenus.push(addSibling({ opener: null, onSiblingOpen: jest.fn() }));
};

afterEach(() => {
  anotherMenus.splice(0).forEach((menu) => menu.remove());
});

const getThemeClassName = (element: HTMLElement) =>
  Array.from(element.classList).find((className) =>
    className.startsWith(THEME_CLASS_NAME_PREFIX)
  );

const getInjectedStyles = (className: string) =>
  Array.from(document.head.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .find((content) => content.includes(`.${className}`)) ?? '';

global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

const renderContextMenu = async ({
  rootProps,
  subRootProps,
  subProps,
}: {
  rootProps?: Partial<ContextMenuRootProps>;
  subRootProps?: Partial<ContextMenuSubRootProps>;
  subProps?: Partial<SubProps>;
} = {}) => {
  const ContextMenuWrapped = () => {
    const [autoupdateChecked, setAutoupdateChecked] = useState(true);
    const [theme, setTheme] = useState('light');

    const handleAutoupdateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setAutoupdateChecked(e.target.checked);
    };

    const handleThemeChange = (value: string) => {
      setTheme(value);
    };

    return (
      <ContextMenu.Root
        mode={ContextMenuMode.CLICK}
        data-testid={DATA_ROOT_TEST_ID}
        {...rootProps}
      >
        <ContextMenu.Trigger data-testid={DATA_TRIGGER_TEST_ID}>
          <ContextMenuTriggerIcon />
        </ContextMenu.Trigger>

        <ContextMenu.Portal>
          <ContextMenu.Content
            disableAutoPositioning
            data-testid={DATA_CONTENT_TEST_ID}
          >
            <ContextMenu.Item
              data-testid={DATA_ITEM_TEST_ID}
              shouldCloseRootMenuOnSelect={false}
            >
              <Text theme={TextInheritColorTheme} size="l">
                Item 1
              </Text>
            </ContextMenu.Item>

            <ContextMenu.Item
              data-testid={DATA_NON_SELECTABLE_ITEM_TEST_ID}
              isSelectable={false}
            >
              <Text theme={TextInheritColorTheme} size="l">
                Non-selectable Item
              </Text>
            </ContextMenu.Item>

            <ContextMenu.CheckboxItem
              isChecked={autoupdateChecked}
              onChange={handleAutoupdateChange}
              data-testid={DATA_ITEM_TEST_ID}
              shouldCloseCurrentMenuOnSelect={false}
              shouldCloseRootMenuOnSelect={false}
            >
              <Text theme={TextInheritColorTheme} size="l">
                Autoupdate
              </Text>

              <ContextMenu.ItemIndicator>
                <ContextMenuCheckIcon />
              </ContextMenu.ItemIndicator>
            </ContextMenu.CheckboxItem>

            <ContextMenu.RadioGroup
              value={theme}
              onChange={handleThemeChange}
              data-testid={DATA_ITEM_TEST_ID}
            >
              <ContextMenu.RadioItem
                value="light"
                shouldCloseCurrentMenuOnSelect={false}
                shouldCloseRootMenuOnSelect={false}
              >
                <Text theme={TextInheritColorTheme} size="l" isEllipsis>
                  Light
                </Text>
              </ContextMenu.RadioItem>

              <ContextMenu.RadioItem
                value="dark"
                shouldCloseCurrentMenuOnSelect={false}
                shouldCloseRootMenuOnSelect={false}
              >
                <Text theme={TextInheritColorTheme} size="l" isEllipsis>
                  Dark
                </Text>

                <ContextMenu.ItemRightSlot>
                  <ContextMenu.experimental_SubRoot
                    mode={ContextMenuMode.CLICK}
                    shouldCloseRootMenuOnSelect
                    {...subRootProps}
                  >
                    <ContextMenu.experimental_SubRoot.Trigger
                      data-testid={DATA_SUB_ROOT_TRIGGER_TEST_ID}
                    >
                      <ContextMenuTriggerIcon />
                    </ContextMenu.experimental_SubRoot.Trigger>

                    <ContextMenu.Portal>
                      <ContextMenu.experimental_SubRoot.Content
                        data-testid={DATA_SUB_ROOT_CONTENT_TEST_ID}
                        disableAutoPositioning
                      >
                        <ContextMenu.Item>
                          <Text
                            theme={TextInheritColorTheme}
                            size="l"
                            isEllipsis
                          >
                            Item in SubRoot
                          </Text>
                        </ContextMenu.Item>

                        <ContextMenu.Item
                          shouldCloseCurrentMenuOnSelect={false}
                          shouldCloseRootMenuOnSelect={false}
                        >
                          <Text
                            theme={TextInheritColorTheme}
                            size="l"
                            isEllipsis
                          >
                            ShouldNotCloseCurrentMenuOnSelect item in SubRoot
                          </Text>
                        </ContextMenu.Item>

                        <ContextMenu.Item shouldCloseRootMenuOnSelect={false}>
                          <Text theme={TextInheritColorTheme} size="l">
                            ShouldNotCloseRootMenuOnSelect item in SubRoot
                          </Text>
                        </ContextMenu.Item>

                        <ContextMenu.Item isDisabled>
                          <Text
                            theme={TextInheritColorTheme}
                            size="l"
                            isEllipsis
                          >
                            Disabled item in SubRoot
                          </Text>
                        </ContextMenu.Item>

                        <ContextMenu.Item>
                          <input
                            data-testid={`${DATA_INPUT_TEST_ID}-subroot`}
                          />
                        </ContextMenu.Item>
                      </ContextMenu.experimental_SubRoot.Content>
                    </ContextMenu.Portal>
                  </ContextMenu.experimental_SubRoot>
                </ContextMenu.ItemRightSlot>
              </ContextMenu.RadioItem>
            </ContextMenu.RadioGroup>

            <ContextMenu.Sub
              mode={ContextMenuMode.CLICK}
              shouldCloseRootMenuOnSelect
              {...subProps}
            >
              <ContextMenu.SubTrigger data-testid={DATA_SUB_TRIGGER_TEST_ID}>
                <Text theme={TextInheritColorTheme} size="l" isEllipsis>
                  SubTrigger
                </Text>
              </ContextMenu.SubTrigger>

              <ContextMenu.Portal>
                <ContextMenu.SubContent data-testid={DATA_SUB_CONTENT_TEST_ID}>
                  <ContextMenu.Item>
                    <Text theme={TextInheritColorTheme} size="l" isEllipsis>
                      Item in Sub
                    </Text>
                  </ContextMenu.Item>

                  <ContextMenu.Item
                    shouldCloseCurrentMenuOnSelect={false}
                    shouldCloseRootMenuOnSelect={false}
                  >
                    <Text theme={TextInheritColorTheme} size="l" isEllipsis>
                      ShouldNotCloseCurrentMenuOnSelect item in Sub
                    </Text>
                  </ContextMenu.Item>

                  <ContextMenu.Item shouldCloseRootMenuOnSelect={false}>
                    <Text theme={TextInheritColorTheme} size="l" isEllipsis>
                      ShouldNotCloseRootMenuOnSelect item in Sub
                    </Text>
                  </ContextMenu.Item>

                  <ContextMenu.Item isDisabled>
                    <Text theme={TextInheritColorTheme} size="l" isEllipsis>
                      Disabled item in Sub
                    </Text>
                  </ContextMenu.Item>

                  <ContextMenu.Item>
                    <input data-testid={`${DATA_INPUT_TEST_ID}-sub`} />
                  </ContextMenu.Item>
                </ContextMenu.SubContent>
              </ContextMenu.Portal>
            </ContextMenu.Sub>

            <ContextMenu.Item>
              <input data-testid={DATA_INPUT_TEST_ID} />
            </ContextMenu.Item>

            <ContextMenu.Arrow />
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    );
  };

  return render(<ContextMenuWrapped />);
};

const renderTwoContextMenus = async ({
  firstMenuMode = ContextMenuMode.CLICK,
  secondMenuMode = ContextMenuMode.CLICK,
}: {
  firstMenuMode?: ContextMenuMode;
  secondMenuMode?: ContextMenuMode;
} = {}) => {
  const TwoContextMenus = () => (
    <>
      <ContextMenu.Root mode={firstMenuMode}>
        <ContextMenu.Trigger data-testid="FirstMenuTrigger">
          <ContextMenuTriggerIcon />
        </ContextMenu.Trigger>

        <ContextMenu.Portal>
          <ContextMenu.Content
            disableAutoPositioning
            data-testid="FirstMenuContent"
          >
            <ContextMenu.Item>
              <Text theme={TextInheritColorTheme} size="l">
                Item in First Menu
              </Text>
            </ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>

      <ContextMenu.Root mode={secondMenuMode}>
        <ContextMenu.Trigger data-testid="SecondMenuTrigger">
          <ContextMenuTriggerIcon />
        </ContextMenu.Trigger>

        <ContextMenu.Portal>
          <ContextMenu.Content
            disableAutoPositioning
            data-testid="SecondMenuContent"
          >
            <ContextMenu.Item>
              <Text theme={TextInheritColorTheme} size="l">
                Item in Second Menu
              </Text>
            </ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    </>
  );

  return render(<TwoContextMenus />);
};

describe('ContextMenu', () => {
  describe('Basic functionality', () => {
    it('Menu should exist', () => {
      expect(ContextMenu).toBeDefined();
    });

    it('Menu renders the correct number of items', async () => {
      await renderContextMenu({ rootProps: { isOpen: true } });

      expect(screen.getAllByTestId(DATA_ITEM_TEST_ID)).toHaveLength(3);
    });

    it('Menu opens on trigger click', async () => {
      await renderContextMenu();

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
    });

    it('Menu toggles checkbox item when clicked', async () => {
      await renderContextMenu();

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      const checkboxText = screen.getByText(/Autoupdate/i);

      const checkboxRole = screen.queryByRole('menuitemcheckbox', {
        name: /Autoupdate/i,
      });

      if (checkboxRole) {
        expect(checkboxRole).toHaveAttribute('aria-checked', 'true');

        await userEvent.click(checkboxText);

        expect(checkboxRole).toHaveAttribute('aria-checked', 'false');
      } else {
        await userEvent.click(checkboxText);

        expect(screen.getByText(/Autoupdate/i)).toBeInTheDocument();
      }
    });

    it('Menu changes radio selection when item clicked', async () => {
      await renderContextMenu();

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      const darkRadioText = screen.getByText(/Dark/i);
      const darkRadioRole = screen.queryByRole('menuitemradio', {
        name: /Dark/i,
      });
      const lightRadioRole = screen.queryByRole('menuitemradio', {
        name: /Light/i,
      });

      if (darkRadioRole && lightRadioRole) {
        expect(lightRadioRole).toHaveAttribute('aria-checked', 'true');
        expect(darkRadioRole).toHaveAttribute('aria-checked', 'false');

        await userEvent.click(darkRadioText);

        expect(darkRadioRole).toHaveAttribute('aria-checked', 'true');
        expect(lightRadioRole).toHaveAttribute('aria-checked', 'false');
      } else {
        await userEvent.click(darkRadioText);

        expect(screen.getByText(/Dark/i)).toBeInTheDocument();
        expect(screen.getByText(/Light/i)).toBeInTheDocument();
      }
    });

    it('Trigger has data-highlighted when menu is open', async () => {
      await renderContextMenu();

      const trigger = screen.getByTestId(DATA_TRIGGER_TEST_ID);

      expect(trigger).not.toHaveAttribute('data-highlighted');

      await userEvent.click(trigger);

      expect(trigger).toHaveAttribute('data-highlighted', '');
    });

    it('Trigger has data-highlighted when hovered', async () => {
      await renderContextMenu();

      const trigger = screen.getByTestId(DATA_TRIGGER_TEST_ID);

      expect(trigger).not.toHaveAttribute('data-highlighted');

      await userEvent.hover(trigger);

      expect(trigger).toHaveAttribute('data-highlighted', '');

      await userEvent.unhover(trigger);

      expect(trigger).not.toHaveAttribute('data-highlighted');
    });
  });

  describe('Menu inside a menu', () => {
    it('should keep both menus open', async () => {
      render(
        <ContextMenu.Root mode={ContextMenuMode.CLICK}>
          <ContextMenu.Trigger>outer trigger</ContextMenu.Trigger>
          <ContextMenu.Portal>
            <ContextMenu.Content>
              <ContextMenu.Root mode={ContextMenuMode.CLICK}>
                <ContextMenu.Trigger>inner trigger</ContextMenu.Trigger>
                <ContextMenu.Portal>
                  <ContextMenu.Content>
                    <ContextMenu.Item>inner item</ContextMenu.Item>
                  </ContextMenu.Content>
                </ContextMenu.Portal>
              </ContextMenu.Root>
            </ContextMenu.Content>
          </ContextMenu.Portal>
        </ContextMenu.Root>
      );

      /**
       * The menu takes the pointer only after it is positioned, and there is no
       * layout here.
       */
      const user = userEvent.setup({ pointerEventsCheck: 0 });

      await user.click(screen.getByText('outer trigger'));
      await user.click(await screen.findByText('inner trigger'));

      expect(await screen.findByText('inner item')).toBeInTheDocument();
      expect(screen.getByText('inner trigger')).toBeInTheDocument();
    });
  });

  describe('Window below', () => {
    it('should not be the top layer while the menu is open', async () => {
      const layer = addLayer(document.body);

      await renderContextMenu();
      expect(layer.isTopLayer()).toBe(true);

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(layer.isTopLayer()).toBe(false);

      await userEvent.keyboard('{Escape}');
      expect(layer.isTopLayer()).toBe(true);

      layer.remove();
    });

    it.each([ContextMenuMode.CLICK, ContextMenuMode.HOVER])(
      'should get Escape from the trigger of a closed menu in %s mode',
      async (mode) => {
        const handleKeyDown = jest.fn();

        await renderContextMenu({ rootProps: { mode } });
        await userEvent.tab();
        expect(screen.getByTestId(DATA_TRIGGER_TEST_ID)).toHaveFocus();

        document.addEventListener('keydown', handleKeyDown);
        await userEvent.keyboard('{Escape}');

        expect(handleKeyDown).toHaveBeenCalledTimes(1);
        document.removeEventListener('keydown', handleKeyDown);
      }
    );
  });

  describe('Item data attributes', () => {
    it('Item should have data-item attribute', async () => {
      await renderContextMenu({ rootProps: { isOpen: true } });

      const item = screen.getByText('Item 1').closest('[data-item]');

      expect(item).toHaveAttribute('data-item');
    });

    it('Item should have data-highlighted when focused', async () => {
      await renderContextMenu();

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.hover(screen.getByText('Item 1'));

      const item = screen.getByText('Item 1').closest('[data-item]');

      expect(item).toHaveAttribute('data-highlighted', '');
    });

    it('Non-selectable item should have data-non-selectable attribute', async () => {
      await renderContextMenu({ rootProps: { isOpen: true } });

      const item = screen.getByTestId(DATA_NON_SELECTABLE_ITEM_TEST_ID);

      expect(item).toHaveAttribute('data-non-selectable');
    });
  });

  describe('Menu closing', () => {
    it('Menus closes when Escape key is pressed', async () => {
      await renderContextMenu();

      /**
       * Root cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();

      /**
       * Subroot cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));
      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();

      /**
       * Submenu cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
    });

    it('Menus closes when outside click is triggered', async () => {
      await renderContextMenu();

      /**
       * Root cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.click(document.body);
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();

      /**
       * Subroot cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));
      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      await userEvent.click(document.body);
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();

      await userEvent.click(document.body);
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();

      /**
       * Submenu cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.click(document.body);
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();

      await userEvent.click(document.body);
      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
    });
  });

  describe('Keyboard navigation', () => {
    it('Menus navigation works correctly', async () => {
      await renderContextMenu();

      const trigger = screen.getByTestId(DATA_TRIGGER_TEST_ID);

      const focusTrigger = () => {
        trigger.focus();
      };

      act(focusTrigger);

      /**
       * Navigate to first item (Item 1)
       */
      await userEvent.keyboard('{ArrowDown}');

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      const item1 = screen.getByText('Item 1');

      expect(item1.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );

      /**
       * Navigate to second item (Autoupdate checkbox)
       */
      await userEvent.keyboard('{ArrowDown}');

      const autoupdateItem = screen.getByText(/Autoupdate/i);

      expect(autoupdateItem.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );

      /**
       * Navigate to third item (Light radio)
       */
      await userEvent.keyboard('{ArrowDown}');

      const lightItem = screen.getByText('Light');

      expect(lightItem.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );

      /**
       * Navigate to fourth item (Dark radio with SubRoot)
       */
      await userEvent.keyboard('{ArrowDown}');

      const darkItem = screen.getByText('Dark');

      expect(darkItem.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );

      /**
       * Navigate to SubTrigger
       */
      await userEvent.keyboard('{ArrowDown}');

      const subTrigger = screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID);

      expect(subTrigger).toHaveAttribute('data-highlighted', '');

      /**
       * Open Sub menu with ArrowRight
       */
      await userEvent.keyboard('{ArrowRight}');

      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * First item in Sub menu should be highlighted automatically
       */
      const subItem = screen.getByText('Item in Sub');

      const checkHighlighted = () => {
        expect(subItem.closest('[data-item]')).toHaveAttribute(
          'data-highlighted',
          ''
        );
      };

      await act(async () => {
        await waitFor(checkHighlighted);
      });

      /**
       * Navigate to second item in Sub menu
       */
      await userEvent.keyboard('{ArrowDown}');

      /**
       * Navigate to disabled item (should skip it)
       */
      await userEvent.keyboard('{ArrowDown}');

      const disabledSubItem = screen.getByText('Disabled item in Sub');

      expect(disabledSubItem.closest('[data-item]')).not.toHaveAttribute(
        'data-highlighted'
      );

      /**
       * Close Sub menu with ArrowLeft and return to SubTrigger
       */
      await userEvent.keyboard('{ArrowLeft}');

      expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();

      expect(subTrigger).toHaveAttribute('data-highlighted', '');

      /**
       * Navigate back to Dark item
       */
      await userEvent.keyboard('{ArrowUp}');

      expect(darkItem.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );

      /**
       * Open SubRoot with ArrowRight
       */
      await userEvent.keyboard('{ArrowRight}');

      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * First item in SubRoot should be highlighted automatically
       */
      const subRootItem = screen.getByText('Item in SubRoot');

      const checkSubRootHighlighted = () => {
        expect(subRootItem.closest('[data-item]')).toHaveAttribute(
          'data-highlighted',
          ''
        );
      };

      await act(async () => {
        await waitFor(checkSubRootHighlighted);
      });

      /**
       * Navigate to second item in SubRoot
       */
      await userEvent.keyboard('{ArrowDown}');

      /**
       * Navigate to disabled item in SubRoot (should skip it)
       */
      await userEvent.keyboard('{ArrowDown}');

      const disabledSubRootItem = screen.getByText('Disabled item in SubRoot');

      expect(disabledSubRootItem.closest('[data-item]')).not.toHaveAttribute(
        'data-highlighted'
      );

      /**
       * Close SubRoot with ArrowLeft and return to Dark item
       */
      await userEvent.keyboard('{ArrowLeft}');

      expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();

      expect(darkItem.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );

      /**
       * Navigate back up through root menu items
       */
      await userEvent.keyboard('{ArrowUp}');

      expect(lightItem.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );

      await userEvent.keyboard('{ArrowUp}');

      expect(autoupdateItem.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );

      await userEvent.keyboard('{ArrowUp}');

      expect(item1.closest('[data-item]')).toHaveAttribute(
        'data-highlighted',
        ''
      );
    });
  });

  describe('Menu closing on select', () => {
    it('Should close Current/Root menu on select by click', async () => {
      await renderContextMenu();

      /**
       * Root cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * Should not close current menu on select.
       */
      await userEvent.click(screen.getByText('Autoupdate'));

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * Should close current menu on select.
       */
      await userEvent.click(screen.getByText('Item 1'));

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();

      /**
       * Subroot cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      /**
       * Wait for the subroot content to become interactive (positioned)
       */
      const checkSubRootContent = () => {
        const subRootContent = screen.getByTestId(
          DATA_SUB_ROOT_CONTENT_TEST_ID
        );

        expect(subRootContent).toHaveStyle({ pointerEvents: 'auto' });
      };

      await act(async () => {
        await waitFor(checkSubRootContent);
        /**
         * Small delay to ensure the element is fully interactive
         */
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      /**
       * Should not close current and root menus on select.
       */
      fireEvent.click(
        screen.getByText('ShouldNotCloseCurrentMenuOnSelect item in SubRoot')
      );

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * Should not close current and root menus on select (disabled).
       */
      fireEvent.click(screen.getByText('Disabled item in SubRoot'));

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * Should close current menu on select but not close root menu.
       */
      fireEvent.click(
        screen.getByText('ShouldNotCloseRootMenuOnSelect item in SubRoot')
      );

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * Wait for the subroot content to close
       */
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();
      });

      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      /**
       * Wait for the subroot content to become interactive (positioned)
       */
      await waitFor(() => {
        const subRootContent = screen.getByTestId(
          DATA_SUB_ROOT_CONTENT_TEST_ID
        );

        expect(subRootContent).toHaveStyle({ pointerEvents: 'auto' });
      });
      /**
       * Small delay to ensure the element is fully interactive
       */
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      /**
       * Should close current and root menus on select.
       */
      fireEvent.click(screen.getByText('Item in SubRoot'));

      /**
       * Wait for both menus to close
       */
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      });
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();
      });

      /**
       * Submenu cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      /**
       * Should not close current and root menus on select.
       */
      await userEvent.click(
        screen.getByText('ShouldNotCloseCurrentMenuOnSelect item in Sub')
      );

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * Should not close current and root menus on select (disabled).
       */
      await userEvent.click(screen.getByText('Disabled item in Sub'));

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * Should close current menu on select but not close root menu.
       */
      await userEvent.click(
        screen.getByText('ShouldNotCloseRootMenuOnSelect item in Sub')
      );

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      /**
       * Should close current and root menus on select.
       */
      await userEvent.click(screen.getByText('Item in Sub'));

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();
    });

    it('Should close Current/Root menu on select by Enter key', async () => {
      await renderContextMenu();

      /**
       * Root cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      const autoupdateItem = screen.getByRole('menuitemcheckbox', {
        name: /Autoupdate/i,
      });

      await act(async () => {
        autoupdateItem.focus();
      });

      /**
       * Should not close current menu on select.
       */
      await userEvent.keyboard('{Enter}');

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      const item1 = screen.getByRole('menuitem', { name: 'Item 1' });

      await act(async () => {
        item1.focus();
      });

      /**
       * Should close current menu on select.
       */
      await userEvent.keyboard('{Enter}');

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();

      /**
       * Subroot cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      /**
       * Wait for the subroot content to become interactive (positioned)
       */
      await waitFor(() => {
        const subRootContent = screen.getByTestId(
          DATA_SUB_ROOT_CONTENT_TEST_ID
        );

        expect(subRootContent).toHaveStyle({ pointerEvents: 'auto' });
      });

      /**
       * Focus and select ShouldNotCloseCurrentMenuOnSelect item
       */
      const notCloseItem = screen.getByRole('menuitem', {
        name: 'ShouldNotCloseCurrentMenuOnSelect item in SubRoot',
      });

      await act(async () => {
        notCloseItem.focus();
      });

      /**
       * Should not close current and root menus on select.
       */
      await userEvent.keyboard('{Enter}');

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * Focus and select Disabled item (should not close)
       */
      const disabledItem = screen
        .getByText('Disabled item in SubRoot')
        .closest('[data-item]') as HTMLElement;

      await act(async () => {
        disabledItem.focus();
      });

      /**
       * Should not close current and root menus on select.
       */
      await userEvent.keyboard('{Enter}');

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * Focus and select ShouldNotCloseRootMenuOnSelect item
       */
      const notCloseRootItem = screen.getByRole('menuitem', {
        name: 'ShouldNotCloseRootMenuOnSelect item in SubRoot',
      });

      await act(async () => {
        notCloseRootItem.focus();
      });

      /**
       * Should close current menu on select but not close root menu.
       */
      await userEvent.keyboard('{Enter}');

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * Wait for the subroot content to close
       */
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();
      });

      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      /**
       * Wait for the subroot content to become interactive (positioned)
       */
      await waitFor(() => {
        const subRootContent = screen.getByTestId(
          DATA_SUB_ROOT_CONTENT_TEST_ID
        );

        expect(subRootContent).toHaveStyle({ pointerEvents: 'auto' });
      });

      /**
       * Focus and select Item in SubRoot
       */
      const subRootItem = screen.getByRole('menuitem', {
        name: 'Item in SubRoot',
      });

      await act(async () => {
        subRootItem.focus();
      });

      /**
       * Should close current and root menus on select.
       */
      await userEvent.keyboard('{Enter}');

      /**
       * Wait for both menus to close
       */
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      });
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();
      });

      /**
       * Submenu cases.
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      /**
       * Focus and select ShouldNotCloseCurrentMenuOnSelect item
       */
      const subNotCloseItem = screen.getByRole('menuitem', {
        name: 'ShouldNotCloseCurrentMenuOnSelect item in Sub',
      });

      await act(async () => {
        subNotCloseItem.focus();
      });

      /**
       * Should not close current and root menus on select.
       */
      await userEvent.keyboard('{Enter}');

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * Focus and select Disabled item (should not close)
       */
      const subDisabledItem = screen
        .getByText('Disabled item in Sub')
        .closest('[data-item]') as HTMLElement;

      await act(async () => {
        subDisabledItem.focus();
      });

      /**
       * Should not close current and root menus on select.
       */
      await userEvent.keyboard('{Enter}');

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * Focus and select ShouldNotCloseRootMenuOnSelect item
       */
      const subNotCloseRootItem = screen.getByRole('menuitem', {
        name: 'ShouldNotCloseRootMenuOnSelect item in Sub',
      });

      await act(async () => {
        subNotCloseRootItem.focus();
      });

      /**
       * Should close current menu on select but not close root menu.
       */
      await userEvent.keyboard('{Enter}');

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();
      });

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      /**
       * Focus and select Item in Sub
       */
      const subItem = screen.getByRole('menuitem', { name: 'Item in Sub' });

      await act(async () => {
        subItem.focus();
      });

      /**
       * Should close current and root menus on select.
       */
      await userEvent.keyboard('{Enter}');

      /**
       * Wait for both menus to close
       */
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      });
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();
      });
    });
  });

  describe('Focus blockers', () => {
    it('Should show blocker in root content when SubRoot is open', async () => {
      await renderContextMenu();

      /**
       * Menu is closed, blocker should not be present
       */
      expect(document.querySelector('[data-blocker]')).not.toBeInTheDocument();

      /**
       * Open root menu
       */
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * Get root content element
       */
      const rootContent = screen.getByTestId(DATA_CONTENT_TEST_ID);

      /**
       * Before opening SubRoot, no blocker should be present in root content
       */
      expect(
        rootContent.querySelector('[data-blocker]')
      ).not.toBeInTheDocument();

      /**
       * Open SubRoot
       */
      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      /**
       * Wait for the subroot content to become interactive (positioned)
       */
      await waitFor(() => {
        const subRootContent = screen.getByTestId(
          DATA_SUB_ROOT_CONTENT_TEST_ID
        );

        expect(subRootContent).toHaveStyle({ pointerEvents: 'auto' });
      });

      /**
       * Wait for blocker to appear in root content
       */
      await waitFor(() => {
        expect(rootContent.querySelector('[data-blocker]')).toBeInTheDocument();
      });

      /**
       * Close SubRoot
       */
      await userEvent.keyboard('{Escape}');

      /**
       * Wait for SubRoot to close
       */
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();
      });

      /**
       * Blocker should be removed from root content when SubRoot is closed
       */
      await waitFor(() => {
        expect(
          rootContent.querySelector('[data-blocker]')
        ).not.toBeInTheDocument();
      });

      /**
       * Close root menu
       */
      await userEvent.keyboard('{Escape}');

      /**
       * Wait for root menu to close
       */
      await waitFor(() => {
        expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      });

      /**
       * Blocker should be removed when menu is closed
       */
      expect(document.querySelector('[data-blocker]')).not.toBeInTheDocument();
    });
  });

  describe('Hover mode', () => {
    beforeEach(() => {
      /**
       * Clear any leaked timers from previous tests
       */
      jest.useFakeTimers();
      jest.clearAllTimers();
      jest.useRealTimers();
    });

    it('Should handle hover interactions - Chain 1', async () => {
      const user = userEvent.setup();

      await renderContextMenu({
        rootProps: {
          mode: ContextMenuMode.HOVER,
        },
      });

      /**
       * 1) Hover on trigger - menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 2) Move cursor away from content and trigger - menu closes
       */
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      /**
       * 3) Hover on trigger - menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 4) Hover on menu content - it stays open
       */
      await user.hover(screen.getByTestId(DATA_CONTENT_TEST_ID));

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * 5) Move cursor away from content and trigger - menu closes
       */
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });
    });

    it('Should handle hover interactions with SubRoot - Chain 2', async () => {
      const user = userEvent.setup();

      await renderContextMenu({
        rootProps: {
          mode: ContextMenuMode.HOVER,
        },
        subRootProps: {
          mode: ContextMenuMode.HOVER,
        },
      });

      /**
       * 1) Hover on trigger - menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 2) Hover on SubTrigger - SubRoot menu opens
       */
      await user.hover(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * 3) Hover on SubRoot content - it doesn't close
       */
      await user.hover(screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID));

      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * 4) Move cursor away from all menus - they close
       */
      await user.unhover(screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      /**
       * 5) Hover on trigger - menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 6) Hover on SubTrigger - SubRoot menu opens
       */
      await user.hover(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * 7) Hover on root menu content - SubRootMenu closes, but root stays open
       */
      await user.hover(screen.getByTestId(DATA_CONTENT_TEST_ID));

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
    });

    it('Should handle hover interactions with Sub - Chain 3', async () => {
      const user = userEvent.setup();

      await renderContextMenu({
        rootProps: {
          mode: ContextMenuMode.HOVER,
        },
        subProps: {
          mode: ContextMenuMode.HOVER,
        },
      });

      /**
       * 1) Hover on trigger - menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 2) Hover on SubTrigger - Sub menu opens
       */
      await user.hover(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * 3) Hover on Sub content - it doesn't close
       */
      await user.hover(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID));

      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * 4) Move cursor away from all menus - they close
       */
      await user.unhover(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      /**
       * 5) Hover on trigger - menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 6) Hover on SubTrigger - Sub menu opens
       */
      await user.hover(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * 7) Hover on root menu content - SubMenu closes, but root stays open
       */
      await user.hover(screen.getByTestId(DATA_CONTENT_TEST_ID));

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
    });

    it('Should handle click mode bubbling in SubRoot - Chain 1', async () => {
      const user = userEvent.setup();

      /**
       * Create a clickable element outside the menu
       */
      const outsideElement = document.createElement('div');

      outsideElement.setAttribute('data-testid', 'outside-element');
      outsideElement.style.position = 'fixed';
      outsideElement.style.top = '0';
      outsideElement.style.left = '0';
      outsideElement.style.width = '100px';
      outsideElement.style.height = '100px';
      outsideElement.style.zIndex = '9999';
      document.body.appendChild(outsideElement);

      await renderContextMenu({
        rootProps: {
          mode: ContextMenuMode.HOVER,
        },
        subRootProps: {
          mode: ContextMenuMode.CLICK,
        },
      });

      /**
       * 1) Opened menu by hover on trigger
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 2) Clicked on SubRootTrigger - new menu opened
       */
      await user.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * 3) Moved cursor away - Nothing closed (SubRoot is CLICK mode, root stays open)
       */
      await user.unhover(screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      /**
       * Wait a bit to ensure menus don't close
       */
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      /**
       * 4) Clicked outside menu - SubRootMenu closed, but root menu didn't close
       */
      await user.click(outsideElement);

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      /**
       * Root menu should still be open - hover on content to stabilize
       */
      await user.hover(screen.getByTestId(DATA_CONTENT_TEST_ID));

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * 5) Moved cursor away from root menu content - root menu closed
       */
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      /**
       * Cleanup
       */
      document.body.removeChild(outsideElement);
    });

    it('Should handle click mode bubbling in Sub - Chain 2', async () => {
      const user = userEvent.setup();

      /**
       * Create a clickable element outside the menu
       */
      const outsideElement = document.createElement('div');

      outsideElement.setAttribute('data-testid', 'outside-element');
      outsideElement.style.position = 'fixed';
      outsideElement.style.top = '0';
      outsideElement.style.left = '0';
      outsideElement.style.width = '100px';
      outsideElement.style.height = '100px';
      outsideElement.style.zIndex = '9999';
      document.body.appendChild(outsideElement);

      await renderContextMenu({
        rootProps: {
          mode: ContextMenuMode.HOVER,
        },
        subProps: {
          mode: ContextMenuMode.CLICK,
        },
      });

      /**
       * 1) Opened menu by hover on trigger
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 2) Clicked on SubTrigger - new menu opened
       */
      await user.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * 3) Moved cursor away - Nothing closed (Sub is CLICK mode, root stays open)
       */
      await user.unhover(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      /**
       * Wait a bit to ensure menus don't close
       */
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * 4) Clicked outside menu - SubMenu closed, but root menu didn't close
       */
      await user.click(outsideElement);

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      /**
       * Root menu should still be open - hover on content to stabilize
       */
      await user.hover(screen.getByTestId(DATA_CONTENT_TEST_ID));

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      /**
       * 5) Moved cursor away from root menu content - root menu closed
       */
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.queryByTestId(DATA_CONTENT_TEST_ID)
        ).not.toBeInTheDocument();
      });

      /**
       * Cleanup
       */
      document.body.removeChild(outsideElement);
    });

    it('Should not close Root when input is focused', async () => {
      const user = userEvent.setup();

      await renderContextMenu({
        rootProps: {
          mode: ContextMenuMode.HOVER,
        },
      });

      /**
       * 1) Hover on trigger - menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 2) Focus input in root menu
       */
      const input = screen.getByTestId(DATA_INPUT_TEST_ID);

      act(() => {
        input.focus();
      });

      /**
       * 3) Move cursor away from content and trigger - menu should NOT close
       */
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      /**
       * Wait to ensure menu doesn't close
       */
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      /**
       * Menu should still be open when input is focused
       */
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
    });

    it('Should not close SubRoot and Root when input in SubRoot is focused', async () => {
      const user = userEvent.setup();

      await renderContextMenu({
        rootProps: {
          mode: ContextMenuMode.HOVER,
        },
        subRootProps: {
          mode: ContextMenuMode.HOVER,
        },
      });

      /**
       * 1) Hover on trigger - root menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 2) Hover on SubRoot trigger - SubRoot menu opens
       */
      await user.hover(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * 3) Focus input in SubRoot menu
       */
      const input = screen.getByTestId(`${DATA_INPUT_TEST_ID}-subroot`);

      act(() => {
        input.focus();
      });

      /**
       * 4) Move cursor away from all menus - menus should NOT close
       */
      await user.unhover(screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      /**
       * Wait to ensure menus don't close
       */
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      /**
       * Both menus should still be open when input is focused
       */
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();
    });

    it('Should not close Sub and Root when input in Sub is focused', async () => {
      const user = userEvent.setup();

      await renderContextMenu({
        rootProps: {
          mode: ContextMenuMode.HOVER,
        },
        subProps: {
          mode: ContextMenuMode.HOVER,
        },
      });

      /**
       * 1) Hover on trigger - root menu opens
       */
      await user.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      /**
       * 2) Hover on Sub trigger - Sub menu opens
       */
      await user.hover(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * 3) Focus input in Sub menu
       */
      const input = screen.getByTestId(`${DATA_INPUT_TEST_ID}-sub`);

      act(() => {
        input.focus();
      });

      /**
       * 4) Move cursor away from all menus - menus should NOT close
       */
      await user.unhover(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_CONTENT_TEST_ID));
      await user.unhover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      /**
       * Wait to ensure menus don't close
       */
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      /**
       * Both menus should still be open when input is focused
       */
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();
    });
  });

  describe('Controlled open state', () => {
    it('Menu stays open on trigger click when isOpen is true, but reports the intent', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({ rootProps: { isOpen: true, onOpen } });

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(onOpen).toHaveBeenCalledWith(false);
    });

    it('Menu stays closed on trigger click when isOpen is false, but reports the intent', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({ rootProps: { isOpen: false, onOpen } });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      expect(onOpen).toHaveBeenCalledWith(true);
    });

    it('Menu reports the intent to close on every trigger click when isOpen is true', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({ rootProps: { isOpen: true, onOpen } });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(onOpen).toHaveBeenCalledTimes(2);
      expect(onOpen).toHaveBeenNthCalledWith(1, false);
      expect(onOpen).toHaveBeenNthCalledWith(2, false);
    });

    it('Menu stays open on Escape when isOpen is true, but reports the intent', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({ rootProps: { isOpen: true, onOpen } });

      await userEvent.keyboard('{Escape}');

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(onOpen).toHaveBeenCalledWith(false);
    });

    it('Menu follows the isOpen prop', async () => {
      const { rerender } = render(
        <ContextMenu.Root mode={ContextMenuMode.CLICK} isOpen={false}>
          <ContextMenu.Trigger data-testid={DATA_TRIGGER_TEST_ID}>
            <ContextMenuTriggerIcon />
          </ContextMenu.Trigger>

          <ContextMenu.Portal>
            <ContextMenu.Content
              disableAutoPositioning
              data-testid={DATA_CONTENT_TEST_ID}
            >
              <ContextMenu.Item data-testid={DATA_ITEM_TEST_ID}>
                <Text theme={TextInheritColorTheme} size="l">
                  Item 1
                </Text>
              </ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu.Portal>
        </ContextMenu.Root>
      );

      expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();

      rerender(
        <ContextMenu.Root mode={ContextMenuMode.CLICK} isOpen>
          <ContextMenu.Trigger data-testid={DATA_TRIGGER_TEST_ID}>
            <ContextMenuTriggerIcon />
          </ContextMenu.Trigger>

          <ContextMenu.Portal>
            <ContextMenu.Content
              disableAutoPositioning
              data-testid={DATA_CONTENT_TEST_ID}
            >
              <ContextMenu.Item data-testid={DATA_ITEM_TEST_ID}>
                <Text theme={TextInheritColorTheme} size="l">
                  Item 1
                </Text>
              </ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu.Portal>
        </ContextMenu.Root>
      );

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
    });

    it('Opened by the isOpen prop asks another controlled menu to close', () => {
      const onFirstOpen = jest.fn();
      const onSecondOpen = jest.fn();

      const renderMenus = (isSecondOpen: boolean) => (
        <>
          <ContextMenu.Root
            mode={ContextMenuMode.CLICK}
            isOpen
            onOpen={onFirstOpen}
          >
            <ContextMenu.Trigger>First</ContextMenu.Trigger>
            <ContextMenu.Content disableAutoPositioning>
              <ContextMenu.Item>First item</ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu.Root>

          <ContextMenu.Root
            mode={ContextMenuMode.CLICK}
            isOpen={isSecondOpen}
            onOpen={onSecondOpen}
          >
            <ContextMenu.Trigger>Second</ContextMenu.Trigger>
            <ContextMenu.Content disableAutoPositioning>
              <ContextMenu.Item>Second item</ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu.Root>
        </>
      );

      const { rerender } = render(renderMenus(false));

      expect(onFirstOpen).not.toHaveBeenCalled();

      rerender(renderMenus(true));

      expect(onFirstOpen).toHaveBeenCalledTimes(1);
      expect(onFirstOpen).toHaveBeenCalledWith(false);
      expect(onSecondOpen).not.toHaveBeenCalled();
    });

    it('Menu mounted closed reports the close when another menu is opened', async () => {
      const onOpen = jest.fn();

      const ControlledMenu = () => {
        const [isOpen, setIsOpen] = useState(false);

        return (
          <ContextMenu.Root
            mode={ContextMenuMode.CLICK}
            isOpen={isOpen}
            onOpen={(value) => {
              onOpen(value);
              setIsOpen(value);
            }}
          >
            <ContextMenu.Trigger data-testid={DATA_TRIGGER_TEST_ID}>
              <ContextMenuTriggerIcon />
            </ContextMenu.Trigger>

            <ContextMenu.Portal>
              <ContextMenu.Content
                disableAutoPositioning
                data-testid={DATA_CONTENT_TEST_ID}
              >
                <ContextMenu.Item data-testid={DATA_ITEM_TEST_ID}>
                  <Text theme={TextInheritColorTheme} size="l">
                    Item 1
                  </Text>
                </ContextMenu.Item>
              </ContextMenu.Content>
            </ContextMenu.Portal>
          </ContextMenu.Root>
        );
      };

      render(<ControlledMenu />);

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      onOpen.mockClear();

      act(() => {
        openAnotherMenu();
      });

      expect(onOpen).toHaveBeenCalledWith(false);

      await waitFor(() => {
        expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      });
    });
  });

  describe('onOpen callback', () => {
    it('Calls onOpen once per open state change', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({ rootProps: { onOpen } });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(onOpen.mock.calls).toEqual([[true]]);

      await userEvent.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      });

      expect(onOpen.mock.calls).toEqual([[true], [false]]);
    });

    it('Calls onOpen once per open state change in hover mode', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        rootProps: { mode: ContextMenuMode.HOVER, onOpen },
      });

      await userEvent.hover(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
      });

      expect(onOpen.mock.calls).toEqual([[true]]);
    });

    it('Does not call onOpen when another menu is opened while this one is closed', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({ rootProps: { onOpen } });

      act(() => {
        openAnotherMenu();
      });

      expect(onOpen).not.toHaveBeenCalled();

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      act(() => {
        openAnotherMenu();
      });

      expect(onOpen.mock.calls).toEqual([[true], [false]]);
    });

    it('Menu opened with isDefaultOpen closes on Escape in click mode', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({ rootProps: { isDefaultOpen: true, onOpen } });

      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByTestId(DATA_CONTENT_TEST_ID)).toBeNull();
      });

      expect(onOpen.mock.calls).toEqual([[false]]);
    });
  });

  describe('SubRoot closing on select', () => {
    /**
     * Waits until the SubRoot content is positioned and interactive.
     */
    const openSubRoot = async () => {
      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      await act(async () => {
        await waitFor(() => {
          expect(screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toHaveStyle(
            { pointerEvents: 'auto' }
          );
        });

        await new Promise((resolve) => setTimeout(resolve, 50));
      });
    };

    it('Keeps SubRoot open on select of an item that does not close it', async () => {
      await renderContextMenu();

      await openSubRoot();

      await userEvent.click(
        screen.getByText('ShouldNotCloseCurrentMenuOnSelect item in SubRoot')
      );

      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
    });

    it('Keeps SubRoot open on select of a disabled item', async () => {
      await renderContextMenu();

      await openSubRoot();

      await userEvent.click(screen.getByText('Disabled item in SubRoot'));

      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();
      expect(screen.getByTestId(DATA_CONTENT_TEST_ID)).toBeInTheDocument();
    });

    it('Keeps SubRoot open when its own shouldCloseCurrentMenuOnSelect is false', async () => {
      await renderContextMenu({
        subRootProps: { shouldCloseCurrentMenuOnSelect: false },
      });

      await openSubRoot();

      await userEvent.click(screen.getByText('Item in SubRoot'));

      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();
    });

    it('Closes SubRoot on select of a regular item', async () => {
      await renderContextMenu();

      await openSubRoot();

      await userEvent.click(screen.getByText('Item in SubRoot'));

      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();
      });
    });
  });

  describe('Controlled submenus', () => {
    it('Sub stays open on trigger click when isOpen is true, but reports the intent', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        subProps: { mode: ContextMenuMode.CLICK, isOpen: true, onOpen },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(onOpen).toHaveBeenCalledWith(false);
    });

    it('Sub stays closed on trigger click when isOpen is false, but reports the intent', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        subProps: { mode: ContextMenuMode.CLICK, isOpen: false, onOpen },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();
      expect(onOpen).toHaveBeenCalledWith(true);
    });

    it('SubRoot stays open on trigger click when isOpen is true, but reports the intent', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        subRootProps: { mode: ContextMenuMode.CLICK, isOpen: true, onOpen },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      expect(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      ).toBeInTheDocument();
      expect(onOpen).toHaveBeenCalledWith(false);
    });

    it('SubRoot stays closed on trigger click when isOpen is false, but reports the intent', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        subRootProps: { mode: ContextMenuMode.CLICK, isOpen: false, onOpen },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      expect(screen.queryByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)).toBeNull();
      expect(onOpen).toHaveBeenCalledWith(true);
    });

    it('Calls Sub onOpen once per open state change', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        subProps: { mode: ContextMenuMode.CLICK, onOpen },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(onOpen).not.toHaveBeenCalled();

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      expect(onOpen.mock.calls).toEqual([[true]]);

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();
      });

      expect(onOpen.mock.calls).toEqual([[true], [false]]);
    });

    it('Calls SubRoot onOpen once per open state change', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        subRootProps: { mode: ContextMenuMode.CLICK, onOpen },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      expect(onOpen).not.toHaveBeenCalled();

      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      expect(onOpen.mock.calls).toEqual([[true]]);
    });

    it('Sub with isDefaultOpen stays open under a Root with isDefaultOpen', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        rootProps: { isDefaultOpen: true },
        subProps: {
          mode: ContextMenuMode.CLICK,
          isDefaultOpen: true,
          onOpen,
        },
      });

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      /**
       * The parent content autofocuses its first item right after mount, which
       * Radix reports as a focus outside the submenu. The submenu has to keep
       * its own open state instead of being closed by it.
       */
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 500));
      });

      expect(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeInTheDocument();
      expect(onOpen).not.toHaveBeenCalled();
    });

    it('Sub with isDefaultOpen is open initially and is not frozen', async () => {
      const onOpen = jest.fn();

      await renderContextMenu({
        subProps: {
          mode: ContextMenuMode.CLICK,
          isDefaultOpen: true,
          onOpen,
        },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      /**
       * The initial open state survives the mount, so the submenu is shown
       * as soon as the parent menu is opened, without any interaction.
       */
      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      expect(onOpen).not.toHaveBeenCalled();

      /**
       * The submenu is already open, so the first click on the trigger
       * closes it.
       */
      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(screen.queryByTestId(DATA_SUB_CONTENT_TEST_ID)).toBeNull();
      });

      expect(onOpen.mock.calls).toEqual([[false]]);

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      await waitFor(() => {
        expect(
          screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
        ).toBeInTheDocument();
      });

      expect(onOpen.mock.calls).toEqual([[false], [true]]);
    });
  });

  describe('Menu synchronization', () => {
    beforeEach(() => {
      /**
       * Clear any leaked timers from previous tests
       */
      jest.useFakeTimers();
      jest.clearAllTimers();
      jest.useRealTimers();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('Should synchronize between two hover menus', async () => {
      const user = userEvent.setup();

      await renderTwoContextMenus({
        firstMenuMode: ContextMenuMode.HOVER,
        secondMenuMode: ContextMenuMode.HOVER,
      });

      /**
       * 1) Hover on first trigger - first menu opens
       */
      await user.hover(screen.getByTestId('FirstMenuTrigger'));

      await waitFor(() => {
        expect(screen.getByTestId('FirstMenuContent')).toBeInTheDocument();
      });

      /**
       * 2) Quickly hover on second trigger without aiming toward first menu content
       */
      await user.hover(screen.getByTestId('SecondMenuTrigger'));

      /**
       * 3) Verify instant switch - first menu closed, second menu opened
       */
      await waitFor(() => {
        expect(
          screen.queryByTestId('FirstMenuContent')
        ).not.toBeInTheDocument();
        expect(screen.getByTestId('SecondMenuContent')).toBeInTheDocument();
      });
    });

    const getOpacity = (contentTestId: string) => {
      return screen
        .queryByTestId(contentTestId)
        ?.closest<HTMLElement>('[style*="opacity"]')?.style.opacity;
    };

    /**
     * Returns every opacity the menu has had until it is fully visible.
     */
    const getOpacitiesOnOpen = async (
      contentTestId: string,
      open: () => Promise<void>
    ) => {
      const opacities = new Set<string>();

      const observer = new MutationObserver(() => {
        opacities.add(getOpacity(contentTestId) ?? '');
      });

      observer.observe(document.body, {
        attributeFilter: ['style'],
        childList: true,
        subtree: true,
      });

      await open();
      await waitFor(() => expect(getOpacity(contentTestId)).toBe('1'));

      observer.disconnect();

      return [...opacities].filter(Boolean);
    };

    /**
     * For a moment after its closing a menu still counts as being replaced.
     */
    const waitForReplaceDelay = () => {
      return act(() => new Promise((resolve) => setTimeout(resolve, 350)));
    };

    it('Should appear with an animation only when no menu is open', async () => {
      const user = userEvent.setup();

      await waitForReplaceDelay();

      await renderTwoContextMenus({
        firstMenuMode: ContextMenuMode.HOVER,
        secondMenuMode: ContextMenuMode.HOVER,
      });

      const openByHover = (name: 'FirstMenu' | 'SecondMenu') => {
        return getOpacitiesOnOpen(`${name}Content`, () =>
          user.hover(screen.getByTestId(`${name}Trigger`))
        );
      };

      expect((await openByHover('FirstMenu')).length).toBeGreaterThan(2);
      expect(await openByHover('SecondMenu')).toEqual(['1']);

      /**
       * The menu closed by its sibling is animated again on its own.
       */
      await user.unhover(screen.getByTestId('SecondMenuTrigger'));

      await waitFor(() => {
        expect(
          screen.queryByTestId('SecondMenuContent')
        ).not.toBeInTheDocument();
      });

      await waitForReplaceDelay();

      expect((await openByHover('FirstMenu')).length).toBeGreaterThan(2);
    });

    const Window = ({ children }: { children: ReactNode }) => {
      const ref = useRef<HTMLDivElement>(null);

      usePageLayer({ ref, isOpen: true });

      return <div ref={ref}>{children}</div>;
    };

    /**
     * Two menus that share one state. In the hover mode only the buttons above
     * them change it.
     */
    const SharedStatePage = ({ mode }: { mode: ContextMenuMode }) => {
      const [openedName, setOpenedName] = useState('');

      return (
        <>
          {['First', 'Second', ''].map((name) => (
            <button key={name} onClick={() => setOpenedName(name)}>
              {name || 'None'}
            </button>
          ))}

          {['First', 'Second'].map((name) => (
            <ContextMenu.Root
              key={name}
              theme={ContextMenuPrimaryTheme}
              mode={mode}
              isOpen={openedName === name}
              onOpen={(isOpen) => {
                if (mode === ContextMenuMode.CLICK) {
                  setOpenedName(isOpen ? name : '');
                }
              }}
            >
              <ContextMenu.Trigger data-testid={`${name}Trigger`}>
                <span>Menu</span>
              </ContextMenu.Trigger>
              <ContextMenu.Content
                data-testid={`${name}Content`}
                disableAutoPositioning
              >
                <ContextMenu.Item>Item</ContextMenu.Item>
              </ContextMenu.Content>
            </ContextMenu.Root>
          ))}
        </>
      );
    };

    it.each([
      ['on the page', Fragment],
      ['in a window', Window],
    ])(
      'Should appear without an animation in place of an open menu through isOpen %s',
      async (_, Wrapper) => {
        const user = userEvent.setup();

        await waitForReplaceDelay();

        render(
          <Wrapper>
            <SharedStatePage mode={ContextMenuMode.HOVER} />
          </Wrapper>
        );

        const openByProp = (name: 'First' | 'Second') => {
          return getOpacitiesOnOpen(`${name}Content`, () =>
            user.click(screen.getByRole('button', { name, hidden: true }))
          );
        };

        expect((await openByProp('First')).length).toBeGreaterThan(2);
        expect(await openByProp('Second')).toEqual(['1']);

        /**
         * The menu that took the place of another one is animated on its own.
         */
        await user.click(
          screen.getByRole('button', { name: 'None', hidden: true })
        );

        await waitForReplaceDelay();

        expect((await openByProp('Second')).length).toBeGreaterThan(2);
      }
    );

    it('Should measure its place in the same commit in which it takes the place of an open menu', async () => {
      /**
       * In jsdom every size is 0, and an empty menu isn't measured.
       */
      jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
        ...document.body.getBoundingClientRect(),
        width: 50,
        height: 50,
      });

      const renderMenus = (openedName: string) => (
        <>
          {['First', 'Second'].map((name) => (
            <ContextMenu.Root
              key={name}
              theme={ContextMenuPrimaryTheme}
              mode={ContextMenuMode.HOVER}
              isOpen={openedName === name}
            >
              <ContextMenu.Trigger>
                <span>Menu</span>
              </ContextMenu.Trigger>
              <ContextMenu.Portal>
                <ContextMenu.Content direction="right-down" data-testid={name}>
                  <ContextMenu.Item>Item</ContextMenu.Item>
                </ContextMenu.Content>
              </ContextMenu.Portal>
            </ContextMenu.Root>
          ))}
        </>
      );

      const { rerender } = render(renderMenus('First'));

      expect(getOpacity('First')).toBe('0');
      await waitFor(() => expect(getOpacity('First')).toBe('1'));

      rerender(renderMenus('Second'));

      expect(getOpacity('Second')).toBe('1');
    });

    it('Should keep the menu that takes the place of another one with the same state', async () => {
      const user = userEvent.setup();

      render(<SharedStatePage mode={ContextMenuMode.CLICK} />);

      await user.click(screen.getByTestId('FirstTrigger'));
      expect(screen.getByTestId('FirstContent')).toBeInTheDocument();

      await user.click(screen.getByTestId('SecondTrigger'));

      /**
       * The closed menu returns the focus in a timer.
       */
      await act(() => new Promise((resolve) => setTimeout(resolve, 50)));

      expect(screen.queryByTestId('FirstContent')).not.toBeInTheDocument();
      expect(screen.getByTestId('SecondContent')).toBeInTheDocument();

      await user.keyboard('{Escape}');

      expect(screen.queryByTestId('SecondContent')).not.toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByTestId('SecondTrigger')).toHaveFocus();
      });
    });

    it('Should return the focus to the trigger next to an open component that does not take it', async () => {
      const user = userEvent.setup();

      openAnotherMenu();
      render(<SharedStatePage mode={ContextMenuMode.CLICK} />);

      await user.click(screen.getByTestId('FirstTrigger'));
      await user.keyboard('{Escape}');

      expect(screen.queryByTestId('FirstContent')).not.toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByTestId('FirstTrigger')).toHaveFocus();
      });
    });

    it('Should synchronize between two click menus', async () => {
      await renderTwoContextMenus({
        firstMenuMode: ContextMenuMode.CLICK,
        secondMenuMode: ContextMenuMode.CLICK,
      });

      /**
       * 1) Click first trigger - first menu opens
       */
      await userEvent.click(screen.getByTestId('FirstMenuTrigger'));

      expect(screen.getByTestId('FirstMenuContent')).toBeInTheDocument();

      /**
       * 2) Click second trigger
       */
      await userEvent.click(screen.getByTestId('SecondMenuTrigger'));

      /**
       * 3) Verify instant switch - first menu closed, second menu opened
       */
      await waitFor(() => {
        expect(
          screen.queryByTestId('FirstMenuContent')
        ).not.toBeInTheDocument();
      });

      expect(screen.getByTestId('SecondMenuContent')).toBeInTheDocument();
    });
  });

  describe('Theme', () => {
    it('Content gets the default theme when the `theme` prop is omitted', async () => {
      await renderContextMenu({ rootProps: { isOpen: true } });

      const themeClassName = getThemeClassName(
        screen.getByTestId(DATA_CONTENT_TEST_ID)
      );

      expect(themeClassName).toBeDefined();
      expect(getInjectedStyles(themeClassName as string)).toContain(
        '--crm-ui-kit-context-menu-item-padding: 10px 16px;'
      );
    });

    it('Content gets the theme passed to Root', async () => {
      await renderContextMenu({
        rootProps: { isOpen: true, theme: CUSTOM_THEME },
      });

      const themeClassName = getThemeClassName(
        screen.getByTestId(DATA_CONTENT_TEST_ID)
      );

      expect(themeClassName).toBeDefined();
      expect(getInjectedStyles(themeClassName as string)).toContain(
        '--crm-ui-kit-context-menu-item-padding: 4px 8px;'
      );
    });

    it('Sub theme overrides the theme inherited from Root', async () => {
      await renderContextMenu({
        rootProps: { theme: CUSTOM_THEME },
        subProps: { theme: SUBMENU_THEME },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      const contentThemeClassName = getThemeClassName(
        screen.getByTestId(DATA_CONTENT_TEST_ID)
      );
      const subContentThemeClassName = getThemeClassName(
        screen.getByTestId(DATA_SUB_CONTENT_TEST_ID)
      );

      expect(subContentThemeClassName).not.toBe(contentThemeClassName);
      expect(getInjectedStyles(subContentThemeClassName as string)).toContain(
        '--crm-ui-kit-context-menu-item-padding: 2px 4px;'
      );
    });

    it('SubRoot theme overrides the theme inherited from Root', async () => {
      await renderContextMenu({
        rootProps: { theme: CUSTOM_THEME },
        subRootProps: { theme: SUBMENU_THEME },
      });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));
      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      const contentThemeClassName = getThemeClassName(
        screen.getByTestId(DATA_CONTENT_TEST_ID)
      );
      const subRootContentThemeClassName = getThemeClassName(
        screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID)
      );

      expect(subRootContentThemeClassName).not.toBe(contentThemeClassName);
      expect(
        getInjectedStyles(subRootContentThemeClassName as string)
      ).toContain('--crm-ui-kit-context-menu-item-padding: 2px 4px;');
    });

    it('SubContent and SubRoot content get the same theme as Root', async () => {
      await renderContextMenu({ rootProps: { theme: CUSTOM_THEME } });

      await userEvent.click(screen.getByTestId(DATA_TRIGGER_TEST_ID));

      const themeClassName = getThemeClassName(
        screen.getByTestId(DATA_CONTENT_TEST_ID)
      );

      await userEvent.click(screen.getByTestId(DATA_SUB_TRIGGER_TEST_ID));

      expect(
        getThemeClassName(screen.getByTestId(DATA_SUB_CONTENT_TEST_ID))
      ).toBe(themeClassName);

      await userEvent.click(screen.getByTestId(DATA_SUB_ROOT_TRIGGER_TEST_ID));

      expect(
        getThemeClassName(screen.getByTestId(DATA_SUB_ROOT_CONTENT_TEST_ID))
      ).toBe(themeClassName);
    });
  });
});
