import React, { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useOnOutsideClick } from '@kommo-crm/react-hooks';
import '@testing-library/jest-dom';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { noop } from '@ui-kit/utils';

import { Select, SelectItemTheme, SelectListTheme } from '..';

import { SelectItem } from '../Select.types';
import { SelectRootTheme } from '../Select.theme';
import { type List } from '../components/List';
import { type ContentProps, useSelectListContext } from '../components/Content';

/**
 * jsdom has no ResizeObserver, Radix ScrollArea inside the list needs one.
 */
class ResizeObserverMock {
  observe = noop;

  unobserve = noop;

  disconnect = noop;
}

const scrollIntoViewMock = jest.fn();

beforeAll(() => {
  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    value: ResizeObserverMock,
  });
});

beforeEach(() => {
  scrollIntoViewMock.mockClear();

  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    writable: true,
    value: scrollIntoViewMock,
  });
});

afterEach(() => {
  delete (Element.prototype as Partial<Element>).scrollIntoView;
});

const ITEMS: SelectItem[] = [
  { value: 'Option 1', option: 'Option 1' },
  { value: 'Option 2', option: 'Option 2' },
  { value: 'Option 3', option: 'Option 3' },
];

type TestSelectProps = Omit<
  Partial<React.ComponentProps<typeof Select.List>>,
  'children' | 'theme' | 'defaultValue'
> & {
  listRef?: React.Ref<HTMLUListElement>;
  items?: SelectItem[];
  footer?: React.ReactNode;
  defaultValue?: SelectItem;
  label?: string;
  onChange?: (item: SelectItem) => void;
  onOpenChange?: (isOpened: boolean) => void;
} & Pick<ContentProps, 'avoidCollisions' | 'collisionBoundary'>;

/**
 * The type of the `Select.List` part has no `ref`, though the part passes it.
 */
const SelectList = Select.List as typeof List;

/**
 * Props that only `Select.Content` takes: with any of them the test Select
 * renders the list box from its parts instead of `Select.List`.
 */
const CONTENT_PROPS = ['footer', 'avoidCollisions', 'collisionBoundary'];

const TestSelect = (props: TestSelectProps) => {
  const {
    items = ITEMS,
    label = 'outer',
    onChange = noop,
    onOpenChange,
    className = `${label}-list`,
    listRef,
    defaultValue,
    footer,
    avoidCollisions,
    collisionBoundary,
    ...listProps
  } = props;

  const options = items.map((item, index) => (
    <Select.Item
      theme={SelectItemTheme}
      key={item.value}
      item={item}
      index={index}
    />
  ));

  const isContent = CONTENT_PROPS.some((name) => name in props);

  return (
    <Select.Root
      theme={SelectRootTheme}
      defaultValue={defaultValue}
      onChange={onChange}
      onOpenChange={onOpenChange}
    >
      <Select.Button theme={SelectButtonLightTheme} aria-label={label}>
        <Select.Value placeholder={label} />
      </Select.Button>
      {isContent ? (
        <Select.Content
          theme={SelectListTheme}
          className={className}
          avoidCollisions={avoidCollisions}
          collisionBoundary={collisionBoundary}
          container={listProps.container}
        >
          <Select.Viewport ref={listRef}>{options}</Select.Viewport>
          <Select.Footer>{footer}</Select.Footer>
        </Select.Content>
      ) : (
        <SelectList
          ref={listRef}
          theme={SelectListTheme}
          className={className}
          {...listProps}
        >
          {options}
        </SelectList>
      )}
    </Select.Root>
  );
};

const renderSelect = (props: TestSelectProps = {}) => {
  const onChangeMock = jest.fn();

  const result = render(
    <div>
      <TestSelect onChange={onChangeMock} {...props} />
      <span>outside</span>
    </div>
  );

  return { ...result, onChangeMock };
};

/**
 * `Select.List` does not pass the rest props to the `ul`,
 * so a list is found by the class of its box.
 */
const queryList = (label = 'outer') => {
  return document.querySelector<HTMLElement>(`.${label}-list ul`);
};

const getList = (label = 'outer') => {
  const list = queryList(label);

  if (!list) {
    throw new Error(`The ${label} list is not rendered`);
  }

  return list;
};

const openList = async (label = 'outer') => {
  await userEvent.click(screen.getByRole('button', { name: label }));

  return getList(label);
};

const getBox = (list: HTMLElement) => {
  const box = list.closest('.outer-list');

  if (!(box instanceof HTMLElement)) {
    throw new Error('The list box is not rendered');
  }

  return box;
};

/**
 * Focuses the field when React attaches it, before the effects of the list.
 */
const focusOnMount = (node: HTMLInputElement | null) => {
  node?.focus();
};

const clickOutside = async () => {
  await userEvent.click(screen.getByText('outside'));
};

describe('Select.List', () => {
  describe('ref and className', () => {
    it('should point the ref to the list of the options', async () => {
      const ref = React.createRef<HTMLUListElement>();

      renderSelect({ listRef: ref });

      const list = await openList();

      expect(ref.current).toBe(list);
      expect(list).toContainElement(screen.getAllByRole('listitem')[0]);
    });

    it('should put the className on the list box around the options', async () => {
      renderSelect();

      const list = await openList();

      expect(getBox(list)).not.toBe(list);
    });
  });

  describe('options', () => {
    it('should take every child as an option', async () => {
      const { onChangeMock } = renderSelect();

      const list = await openList();

      list.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');

      expect(onChangeMock).toHaveBeenCalledWith(ITEMS[2]);
    });

    it('should not select a hovered option that is gone from the new children', async () => {
      const { onChangeMock, rerender } = renderSelect();

      const list = await openList();

      list.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');

      rerender(
        <div>
          <TestSelect onChange={onChangeMock} items={ITEMS.slice(0, 1)} />
          <span>outside</span>
        </div>
      );

      await userEvent.keyboard('{Enter}');

      expect(onChangeMock).not.toHaveBeenCalled();

      await userEvent.keyboard('{ArrowDown}{Enter}');

      expect(onChangeMock).toHaveBeenCalledWith(ITEMS[0]);
    });
  });

  describe('footer', () => {
    it('should render the footer in the list box after the options', async () => {
      renderSelect({
        footer: <input aria-label="custom value" />,
      });

      const list = await openList();
      const box = getBox(list);
      const footer = screen.getByRole('textbox', { name: 'custom value' });

      expect(list).not.toContainElement(footer);
      expect(box).toContainElement(footer);
      expect(box.lastElementChild).toContainElement(footer);
      expect(box.lastElementChild).not.toContainElement(list);
      expect(screen.getAllByRole('listitem')).toHaveLength(ITEMS.length);
    });

    it('should render a component of the consumer as the footer', async () => {
      const DeadlineFooter = () => <button type="button">Custom date</button>;

      renderSelect({ footer: <DeadlineFooter /> });

      await openList();

      expect(
        screen.getByRole('button', { name: 'Custom date' })
      ).toBeInTheDocument();
      expect(screen.getAllByRole('listitem')).toHaveLength(ITEMS.length);
    });

    it.each([
      ['null', null],
      ['undefined', undefined],
      ['false', false],
      ['true', true],
      ['an empty string', ''],
    ])('should render no footer for %s', async (_, footer) => {
      renderSelect({ footer });

      const list = await openList();

      expect(getBox(list).childElementCount).toBe(1);
    });

    it('should keep the list open on a click inside the footer', async () => {
      renderSelect({ footer: <input aria-label="custom value" /> });

      await openList();
      await userEvent.click(
        screen.getByRole('textbox', { name: 'custom value' })
      );

      expect(queryList()).toBeInTheDocument();
    });

    it('should leave the keys of the footer content to it', async () => {
      const { onChangeMock } = renderSelect({
        footer: <input aria-label="custom value" />,
      });

      await openList();

      const input = screen.getByRole('textbox', { name: 'custom value' });

      await userEvent.type(input, ' 1{ArrowDown}{Enter}');

      expect(input).toHaveValue(' 1');
      expect(onChangeMock).not.toHaveBeenCalled();
      expect(queryList()).toBeInTheDocument();
    });

    it('should give the navigation of the list to the content that asks for it', async () => {
      const SearchField = () => {
        const { onKeyDown } = useSelectListContext('SearchField');

        return <input aria-label="search" onKeyDown={onKeyDown} />;
      };

      const { onChangeMock } = renderSelect({ footer: <SearchField /> });

      await openList();
      await userEvent.click(screen.getByRole('textbox', { name: 'search' }));
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');

      expect(onChangeMock).toHaveBeenCalledWith(ITEMS[1]);
    });

    it('should let the content that asks for it highlight an option', async () => {
      const SearchField = () => {
        const { onKeyDown, highlightOption } =
          useSelectListContext('SearchField');

        return (
          <input
            aria-label="search"
            onChange={() => highlightOption(0)}
            onKeyDown={onKeyDown}
          />
        );
      };

      const { onChangeMock } = renderSelect({
        defaultValue: ITEMS[2],
        footer: <SearchField />,
      });

      await openList();
      await userEvent.click(screen.getByRole('textbox', { name: 'search' }));
      await userEvent.keyboard('x{ArrowDown}{Enter}');

      expect(onChangeMock).toHaveBeenCalledWith(ITEMS[1]);
    });
  });

  describe('outside click', () => {
    it('should close the list on a click outside', async () => {
      renderSelect();

      await openList();
      await clickOutside();

      expect(queryList()).not.toBeInTheDocument();
    });

    it('should keep the list open on a click in a layer the footer renders through a portal', async () => {
      const FooterWithLayer = () => {
        return (
          <>
            footer
            {createPortal(<button type="button">layer</button>, document.body)}
          </>
        );
      };

      renderSelect({ footer: <FooterWithLayer /> });

      await openList();
      await userEvent.click(screen.getByRole('button', { name: 'layer' }));

      expect(queryList()).toBeInTheDocument();
    });

    it('should keep the list open on a click in the footer content that React does not render', async () => {
      const appendCalendar = (node: HTMLDivElement | null) => {
        if (node && !node.hasChildNodes()) {
          const day = document.createElement('button');

          day.textContent = '18';
          node.appendChild(day);
        }
      };

      renderSelect({ footer: <div ref={appendCalendar} /> });

      await openList();
      await userEvent.click(screen.getByRole('button', { name: '18' }));

      expect(queryList()).toBeInTheDocument();
    });

    it('should keep the list open on a click on an option of a Select in the footer', async () => {
      const onInnerChange = jest.fn();

      renderSelect({
        footer: <TestSelect label="inner" onChange={onInnerChange} />,
      });

      await openList();

      const innerList = await openList('inner');

      await userEvent.click(within(innerList).getByText('Option 3'));

      expect(onInnerChange).toHaveBeenCalledWith(ITEMS[2]);
      expect(queryList('inner')).not.toBeInTheDocument();
      expect(queryList()).toBeInTheDocument();
    });

    it('should close only the topmost list on a click outside', async () => {
      renderSelect({ footer: <TestSelect label="inner" /> });

      await openList();
      await openList('inner');
      await clickOutside();

      expect(queryList('inner')).not.toBeInTheDocument();
      expect(queryList()).toBeInTheDocument();

      await clickOutside();

      expect(queryList()).not.toBeInTheDocument();
    });

    it('should leave a click outside to a layer of the footer that holds the focus', async () => {
      const FooterWithPopup = () => {
        const [isPopupOpen, setIsPopupOpen] = useState(false);

        return (
          <>
            <button type="button" onClick={() => setIsPopupOpen(true)}>
              open popup
            </button>
            {isPopupOpen &&
              createPortal(
                <input aria-label="popup field" ref={focusOnMount} />,
                document.body
              )}
          </>
        );
      };

      renderSelect({ footer: <FooterWithPopup /> });

      await openList();
      await userEvent.click(screen.getByRole('button', { name: 'open popup' }));

      expect(
        screen.getByRole('textbox', { name: 'popup field' })
      ).toHaveFocus();

      await clickOutside();

      expect(queryList()).toBeInTheDocument();

      await clickOutside();

      expect(queryList()).not.toBeInTheDocument();
    });

    it('should close the list on a click outside when the footer has its own outside click handler', async () => {
      const onFooterOutsideClick = jest.fn();

      const Calendar = () => {
        const ref = useRef<HTMLDivElement>(null);

        useOnOutsideClick({ ref, handler: onFooterOutsideClick });

        return <div ref={ref}>calendar</div>;
      };

      /**
       * The calendar opens after the list, so its handler is the last one
       * in the stack of `useOnOutsideClick` and the only one it calls.
       */
      const FooterWithCalendar = () => {
        const [isCalendarShown, setIsCalendarShown] = useState(false);

        return isCalendarShown ? (
          <Calendar />
        ) : (
          <button type="button" onClick={() => setIsCalendarShown(true)}>
            show calendar
          </button>
        );
      };

      renderSelect({ footer: <FooterWithCalendar /> });

      await openList();
      await userEvent.click(
        screen.getByRole('button', { name: 'show calendar' })
      );

      /**
       * `useOnOutsideClick` registers the handler on the next tick.
       */
      await act(() => new Promise((resolve) => setTimeout(resolve)));

      await clickOutside();

      expect(onFooterOutsideClick).toHaveBeenCalled();
      expect(queryList()).not.toBeInTheDocument();
    });

    it('should close only a Select in the footer with Escape', async () => {
      renderSelect({ footer: <TestSelect label="inner" /> });

      await openList();
      await openList('inner');
      await userEvent.keyboard('{Escape}');

      expect(queryList('inner')).not.toBeInTheDocument();
      expect(queryList()).toBeInTheDocument();
    });
  });

  describe('focus leave', () => {
    const FooterField = () => {
      return <input aria-label="custom value" />;
    };

    const renderWithNextElement = (props: TestSelectProps = {}) => {
      render(
        <div>
          <TestSelect {...props} />
          <button type="button">next</button>
          <span>outside</span>
        </div>
      );

      return screen.getByRole('button', { name: 'next' });
    };

    /**
     * Gives the list a task to close after the focus has left it.
     */
    const waitForFocusLeave = () => {
      return act(() => new Promise((resolve) => setTimeout(resolve)));
    };

    it('should close the list when Tab leaves the footer for the next element', async () => {
      const next = renderWithNextElement({ footer: <FooterField /> });

      await openList();
      await userEvent.click(
        screen.getByRole('textbox', { name: 'custom value' })
      );
      await userEvent.tab();
      await waitForFocusLeave();

      expect(queryList()).not.toBeInTheDocument();
      expect(next).toHaveFocus();
    });

    it('should close the list when Shift+Tab leaves it for the button', async () => {
      renderWithNextElement({ footer: <FooterField /> });

      await openList();
      await userEvent.tab({ shift: true });
      await waitForFocusLeave();

      expect(queryList()).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'outer' })).toHaveFocus();
    });

    it('should keep a list without focusable content open when Tab leaves it', async () => {
      const next = renderWithNextElement({ footer: 'footer' });

      await openList();
      await userEvent.tab();
      await waitForFocusLeave();

      expect(queryList()).toBeInTheDocument();
      expect(next).toHaveFocus();
    });

    it('should keep the list open when the focus moves to a layer of the footer', async () => {
      const FooterWithLayer = () => {
        return (
          <>
            <FooterField />
            {createPortal(<input aria-label="layer field" />, document.body)}
          </>
        );
      };

      renderWithNextElement({ footer: <FooterWithLayer /> });

      await openList();
      await userEvent.click(
        screen.getByRole('textbox', { name: 'custom value' })
      );
      await userEvent.click(
        screen.getByRole('textbox', { name: 'layer field' })
      );
      await waitForFocusLeave();

      expect(queryList()).toBeInTheDocument();
    });

    it('should return the focus to the button after a click outside from the footer field', async () => {
      renderWithNextElement({ footer: <FooterField /> });

      await openList();
      await userEvent.click(
        screen.getByRole('textbox', { name: 'custom value' })
      );
      const outside = screen.getByText('outside');
      const user = userEvent.setup();

      /**
       * A browser runs the press and the release of a click in separate tasks.
       */
      await user.pointer({ keys: '[MouseLeft>]', target: outside });
      await waitForFocusLeave();
      await user.pointer({ keys: '[/MouseLeft]', target: outside });

      expect(queryList()).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'outer' })).toHaveFocus();
    });
  });

  describe('focus and page scroll', () => {
    it('should focus the list of the options when opened', async () => {
      renderSelect();

      const list = await openList();

      expect(list).toHaveFocus();
    });

    it('should keep the focus that the content of the list box took on open', async () => {
      renderSelect({
        footer: <input aria-label="search" ref={focusOnMount} />,
      });

      await openList();

      expect(screen.getByRole('textbox', { name: 'search' })).toHaveFocus();
    });

    it('should scroll the page to the list once when it opens without flipping', async () => {
      renderSelect({ avoidCollisions: false });

      const list = await openList();

      expect(scrollIntoViewMock).toHaveBeenCalledTimes(1);
      expect(scrollIntoViewMock).toHaveBeenCalledWith({ block: 'nearest' });
      expect(scrollIntoViewMock.mock.contexts[0]).toBe(getBox(list));
    });

    it('should scroll the page to a flipping list that has no anchor to measure', async () => {
      renderSelect({ avoidCollisions: true });

      const list = await openList();

      await waitFor(() => {
        expect(scrollIntoViewMock).toHaveBeenCalledTimes(1);
      });
      expect(scrollIntoViewMock.mock.contexts[0]).toBe(getBox(list));
    });

    it('should open without scrollIntoView in the environment', async () => {
      delete (Element.prototype as Partial<Element>).scrollIntoView;

      renderSelect({ avoidCollisions: false });

      expect(await openList()).toHaveFocus();
    });
  });

  describe('presses that cross the list box', () => {
    /**
     * Gives the list a task to close after the focus has left it.
     */
    const waitForTask = () => {
      return act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    };

    const renderWithOtherField = (onOpenChange: jest.Mock) => {
      render(
        <div>
          <TestSelect
            footer={<input aria-label="custom value" />}
            onOpenChange={onOpenChange}
          />
          <input aria-label="other field" />
          <span>outside</span>
        </div>
      );
    };

    it('should close the list on a slow press of the Select button when the footer has a field', async () => {
      const user = userEvent.setup();

      renderSelect({ footer: <input aria-label="custom value" /> });

      await openList();

      const button = screen.getByRole('button', { name: 'outer' });

      await user.pointer({ keys: '[MouseLeft>]', target: button });
      await waitForTask();
      await user.pointer({ keys: '[/MouseLeft]', target: button });
      await waitForTask();

      expect(queryList()).not.toBeInTheDocument();
      expect(button).toHaveFocus();
    });

    it('should leave the focus on the field that a fast click moves it to when the footer has a field', async () => {
      const user = userEvent.setup({ delay: null });

      const onOpenChange = jest.fn();

      renderWithOtherField(onOpenChange);

      await user.click(screen.getByRole('button', { name: 'outer' }));
      await user.click(screen.getByRole('textbox', { name: 'other field' }));
      await waitForTask();

      expect(queryList()).not.toBeInTheDocument();
      expect(
        screen.getByRole('textbox', { name: 'other field' })
      ).toHaveFocus();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    it('should keep the list open when a press in the footer field is released outside', async () => {
      const user = userEvent.setup();

      renderSelect({ footer: <input aria-label="custom value" /> });

      await openList();
      await user.pointer([
        {
          keys: '[MouseLeft>]',
          target: screen.getByRole('textbox', { name: 'custom value' }),
        },
        { target: screen.getByText('outside') },
        { keys: '[/MouseLeft]' },
      ]);
      await waitForTask();

      expect(queryList()).toBeInTheDocument();
    });

    it('should cancel a press on a part of the box that cannot take the focus', async () => {
      render(
        <div tabIndex={-1}>
          <TestSelect
            footer={
              <>
                <span>footer text</span>
                <input aria-label="custom value" />
              </>
            }
          />
        </div>
      );

      const list = await openList();

      expect(fireEvent.mouseDown(screen.getByText('footer text'))).toBe(false);
      expect(
        fireEvent.mouseDown(
          screen.getByRole('textbox', { name: 'custom value' })
        )
      ).toBe(true);
      expect(fireEvent.mouseDown(within(list).getByText('Option 2'))).toBe(
        true
      );
    });

    it('should move the focus to the options when the focused element is gone from the box', async () => {
      const SaveForm = () => {
        const [isSaved, setIsSaved] = useState(false);

        return isSaved ? (
          <span>Saved</span>
        ) : (
          <button type="button" onClick={() => setIsSaved(true)}>
            Add
          </button>
        );
      };

      renderSelect({ footer: <SaveForm /> });

      const list = await openList();

      await userEvent.click(screen.getByRole('button', { name: 'Add' }));

      await waitFor(() => {
        expect(list).toHaveFocus();
      });
      expect(screen.getByText('Saved')).toBeInTheDocument();
    });

    it.each([
      [
        'an element with a negative tabindex',
        <div key="panel" tabIndex={-1}>
          panel
        </div>,
      ],
      [
        'an editable element',
        <div key="panel" contentEditable suppressContentEditableWarning>
          panel
        </div>,
      ],
    ])(
      'should leave a press on %s in the footer to the browser',
      async (_, element) => {
        renderSelect({ footer: element });

        await openList();

        expect(fireEvent.mouseDown(screen.getByText('panel'))).toBe(true);
      }
    );

    it('should focus the field of a label in the footer that is clicked', async () => {
      renderSelect({
        footer: (
          <label>
            Custom value
            <input />
          </label>
        ),
      });

      await openList();
      await userEvent.click(screen.getByText('Custom value'));

      expect(
        screen.getByRole('textbox', { name: 'Custom value' })
      ).toHaveFocus();
      expect(queryList()).toBeInTheDocument();
    });

    it('should leave a press on a draggable element in the footer to the browser', async () => {
      renderSelect({ footer: <div draggable>drag me</div> });

      await openList();

      expect(fireEvent.mouseDown(screen.getByText('drag me'))).toBe(true);
    });

    it('should give the focus back to the field after a press of a draggable element', async () => {
      renderSelect({
        footer: (
          <>
            <input aria-label="note" />
            <div draggable>drag me</div>
          </>
        ),
      });

      await openList();

      const note = screen.getByRole('textbox', { name: 'note' });
      const draggable = screen.getByText('drag me');

      act(() => {
        note.focus();
      });
      fireEvent.mouseDown(draggable);
      act(() => {
        note.blur();
      });
      fireEvent.mouseUp(draggable);
      await waitForTask();

      expect(note).toHaveFocus();
    });

    it.each([
      ['a button that does not take the focus on a click', false, 'Apply'],
      ['a disabled button', true, 'list'],
    ] as const)(
      'should give the focus back after a press of %s in the footer',
      async (_, isDisabled, focused) => {
        renderSelect({
          footer: (
            <button type="button" disabled={isDisabled}>
              Apply
            </button>
          ),
        });

        const list = await openList();
        const apply = screen.getByRole('button', { name: 'Apply' });

        fireEvent.mouseDown(apply);
        act(() => {
          list.blur();
        });
        fireEvent.mouseUp(apply);
        fireEvent.click(apply);
        await waitForTask();

        expect(focused === 'list' ? list : apply).toHaveFocus();
      }
    );

    it('should keep the focus that a press in the footer moves to another field', async () => {
      const EditForm = () => {
        const fieldRef = useRef<HTMLInputElement>(null);

        return (
          <>
            <button type="button" onClick={() => fieldRef.current?.focus()}>
              Edit
            </button>
            <input aria-label="note" ref={fieldRef} />
          </>
        );
      };

      renderSelect({ footer: <EditForm /> });

      await openList();
      await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
      await waitForTask();

      expect(screen.getByRole('textbox', { name: 'note' })).toHaveFocus();
    });

    it('should keep the focus that the footer moves to its new content', async () => {
      const SaveForm = () => {
        const [isSaved, setIsSaved] = useState(false);

        return isSaved ? (
          <input aria-label="note" ref={focusOnMount} />
        ) : (
          <button type="button" onClick={() => setIsSaved(true)}>
            Add
          </button>
        );
      };

      renderSelect({ footer: <SaveForm /> });

      await openList();
      await userEvent.click(screen.getByRole('button', { name: 'Add' }));
      await waitForTask();

      expect(screen.getByRole('textbox', { name: 'note' })).toHaveFocus();
    });

    it('should leave the focus on the body when the box changes and nothing focused is gone', async () => {
      const Footer = (props: { text: string }) => {
        const { text } = props;

        return (
          <>
            <span>{text}</span>
            <input aria-label="custom value" />
          </>
        );
      };

      const { rerender } = render(
        <div>
          <TestSelect footer={<Footer text="first" />} />
        </div>
      );

      await openList();

      const field = screen.getByRole('textbox', { name: 'custom value' });

      await userEvent.click(field);
      act(() => {
        field.blur();
      });
      rerender(
        <div>
          <TestSelect footer={<Footer text="second" />} />
        </div>
      );
      await waitForTask();

      expect(screen.getByText('second')).toBeInTheDocument();
      expect(document.body).toHaveFocus();
    });

    it('should close the list on a keyboard click outside after a press in the box without a click', async () => {
      renderSelect();

      const list = await openList();

      await waitForTask();

      fireEvent.pointerDown(within(list).getByText('Option 2'));
      fireEvent.click(screen.getByText('outside'));

      expect(queryList()).not.toBeInTheDocument();
    });

    it.each([
      ['a drag', 'dragEnd'],
      ['a context menu', 'contextMenu'],
    ] as const)(
      'should close the list when a press that moved the focus out ends with %s',
      async (_, endEvent) => {
        render(
          <div>
            <TestSelect footer={<input aria-label="custom value" />} />
            <a href="#other">other link</a>
          </div>
        );

        await openList();
        await userEvent.click(
          screen.getByRole('textbox', { name: 'custom value' })
        );

        const link = screen.getByRole('link', { name: 'other link' });

        fireEvent.mouseDown(link);
        act(() => {
          link.focus();
        });
        fireEvent[endEvent](link);
        await waitForTask();

        expect(queryList()).not.toBeInTheDocument();
        expect(link).toHaveFocus();
      }
    );

    it('should close the list when a press outside is released outside', async () => {
      const user = userEvent.setup();

      renderSelect({ footer: <input aria-label="custom value" /> });

      await openList();
      await user.pointer([
        { keys: '[MouseLeft>]', target: screen.getByText('outside') },
        { keys: '[/MouseLeft]' },
      ]);
      await waitForTask();

      expect(queryList()).not.toBeInTheDocument();
    });
  });

  describe('layers of the footer content', () => {
    it('should keep a layer under the list from its click outside while the list is open', async () => {
      const onLayerOutsideClick = jest.fn();

      const Layer = (props: { children: React.ReactNode }) => {
        const ref = useRef<HTMLDivElement>(null);

        useOnOutsideClick({ ref, handler: onLayerOutsideClick });

        return <div ref={ref}>{props.children}</div>;
      };

      render(
        <div>
          <Layer>
            <TestSelect />
          </Layer>
          <span>outside</span>
        </div>
      );

      /**
       * `useOnOutsideClick` registers the handlers on the next tick.
       */
      await act(() => new Promise((resolve) => setTimeout(resolve)));
      await openList();
      await act(() => new Promise((resolve) => setTimeout(resolve)));
      await clickOutside();

      expect(queryList()).not.toBeInTheDocument();
      expect(onLayerOutsideClick).not.toHaveBeenCalled();
    });

    it('should call the outside click handler that the footer content registers with the list', async () => {
      const FooterLayer = () => {
        const [isShown, setIsShown] = useState(false);
        const ref = useRef<HTMLDivElement>(null);

        const handleOutsideClick = useCallback(() => {
          setIsShown(false);
        }, []);

        useOnOutsideClick({ ref, handler: handleOutsideClick });

        return (
          <>
            <button type="button" onClick={() => setIsShown(true)}>
              show layer
            </button>
            {isShown && <div ref={ref}>layer</div>}
            <span>footer text</span>
          </>
        );
      };

      renderSelect({ footer: <FooterLayer /> });

      await openList();

      /**
       * `useOnOutsideClick` registers the handlers on the next tick.
       */
      await act(() => new Promise((resolve) => setTimeout(resolve)));

      await userEvent.click(screen.getByRole('button', { name: 'show layer' }));
      await userEvent.click(screen.getByText('footer text'));

      expect(screen.queryByText('layer')).not.toBeInTheDocument();
      expect(queryList()).toBeInTheDocument();
    });
  });

  describe('own focusable content', () => {
    it('should keep the list open when Tab leaves it and the footer has only a hidden field', async () => {
      render(
        <div>
          <TestSelect
            footer={
              <>
                <span>footer text</span>
                <input type="hidden" name="custom" value="" />
              </>
            }
          />
          <button type="button">next</button>
        </div>
      );

      await openList();
      await userEvent.tab();
      await act(() => new Promise((resolve) => setTimeout(resolve)));

      expect(queryList()).toBeInTheDocument();
    });

    it.each([
      [
        'a summary',
        <details key="details">
          <summary>More</summary>
          Prices in USD
        </details>,
      ],
      ['an iframe', <iframe key="iframe" title="frame" />],
    ])(
      'should close the list when the focus leaves it and the footer has %s',
      async (_, footer) => {
        render(
          <div>
            <TestSelect footer={footer} />
            <button type="button">next</button>
          </div>
        );

        await openList();
        act(() => {
          screen.getByRole('button', { name: 'next' }).focus();
        });
        await act(() => new Promise((resolve) => setTimeout(resolve)));

        expect(queryList()).not.toBeInTheDocument();
      }
    );

    it('should close the list when Tab leaves it and the footer has a field', async () => {
      render(
        <div>
          <TestSelect footer={<input aria-label="custom value" />} />
          <button type="button">next</button>
        </div>
      );

      await openList();
      await userEvent.tab();
      await userEvent.tab();
      await act(() => new Promise((resolve) => setTimeout(resolve)));

      expect(queryList()).not.toBeInTheDocument();
    });
  });

  describe('rerenders', () => {
    it('should open the list from the button after a rerender of the parent while it was open', async () => {
      const onOpenChange = jest.fn();

      const Parent = () => {
        const [text, setText] = useState('');

        /**
         * A new handler on every render of the parent gives the Select
         * a new `onOpen`, as an inline handler of a consumer does.
         */
        const handleOpenChange = (isOpened: boolean) => {
          onOpenChange(isOpened);
        };

        return (
          <Select.Root theme={SelectRootTheme} onOpenChange={handleOpenChange}>
            <Select.Button theme={SelectButtonLightTheme} aria-label="outer">
              <Select.Value placeholder="outer" />
            </Select.Button>
            <Select.Content theme={SelectListTheme} className="outer-list">
              <Select.Viewport>
                {ITEMS.map((item, index) => (
                  <Select.Item
                    theme={SelectItemTheme}
                    key={item.value}
                    item={item}
                    index={index}
                  />
                ))}
              </Select.Viewport>
              <Select.Footer>
                <input
                  aria-label="custom value"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                />
              </Select.Footer>
            </Select.Content>
          </Select.Root>
        );
      };

      render(<Parent />);

      await openList();
      await userEvent.type(
        screen.getByRole('textbox', { name: 'custom value' }),
        'x'
      );
      await userEvent.click(within(getList()).getByText('Option 1'));

      expect(queryList()).not.toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'outer' }));

      expect(queryList()).toBeInTheDocument();
    });

    it('should not select an option by Enter when the value is gone from the new children', async () => {
      const onChange = jest.fn();

      const { rerender } = render(
        <TestSelect defaultValue={ITEMS[2]} onChange={onChange} />
      );

      await openList();

      rerender(
        <TestSelect
          defaultValue={ITEMS[2]}
          items={ITEMS.slice(0, 2)}
          onChange={onChange}
        />
      );

      await userEvent.keyboard('{Enter}');

      expect(onChange).not.toHaveBeenCalled();
    });
  });
});
