import React, { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import {
  Select,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchTheme,
  type SelectItem,
  type SelectProps,
  SelectSearchInputTheme,
} from '..';

const ITEMS: SelectItem[] = [
  { value: 'one', option: 'One' },
  { value: 'two', option: 'Two' },
];

type ListKind = 'plain list' | 'search panel';

/**
 * `ignored` – the parent stores `isOpen` and does not change it.
 */
type Mode = 'uncontrolled' | 'controlled' | 'ignored';

interface TestSelectProps extends Omit<SelectProps, 'theme' | 'children'> {
  /**
   * Kind of the list.
   */
  list: ListKind;
  /**
   * Handler of the parent, called next to its own state.
   */
  onOpenChange: (isOpen: boolean) => void;
}

const TestSelect = ({ list, ...props }: TestSelectProps) => {
  const items = ITEMS.map((item) => (
    <Select.Item key={item.value} theme={SelectItemTheme} item={item} />
  ));

  return (
    <>
      <Select {...props} theme={SelectRootTheme}>
        <Select.Button theme={SelectButtonLightTheme}>
          <Select.Value placeholder="Number" />
        </Select.Button>
        {list === 'plain list' ? (
          <Select.List theme={SelectListTheme}>{items}</Select.List>
        ) : (
          <Select.List theme={SelectListTheme}>
            <Select.Search theme={SelectSearchTheme}>
              <Select.SearchInput
                theme={SelectSearchInputTheme}
                aria-label="Search"
              />
            </Select.Search>
            <Select.Options>{items}</Select.Options>
          </Select.List>
        )}
      </Select>
      <button type="button">Outside</button>
      <p>Text</p>
    </>
  );
};

const ControlledSelect = ({
  isDefaultOpen = false,
  onOpenChange,
  ...props
}: TestSelectProps) => {
  const [isOpen, setIsOpen] = useState(isDefaultOpen);

  return (
    <TestSelect
      {...props}
      isOpen={isOpen}
      onOpenChange={(open) => {
        onOpenChange(open);
        setIsOpen(open);
      }}
    />
  );
};

const getSelect = (
  mode: Mode,
  { isDefaultOpen, ...props }: TestSelectProps
) => {
  if (mode === 'uncontrolled') {
    return <TestSelect {...props} isDefaultOpen={isDefaultOpen} />;
  }

  return mode === 'controlled' ? (
    <ControlledSelect {...props} isDefaultOpen={isDefaultOpen} />
  ) : (
    <TestSelect {...props} isOpen={Boolean(isDefaultOpen)} />
  );
};

/**
 * Lets the timers run: the list listens to the outside clicks and reports
 * a focus that has left it in the next task.
 */
const waitForTasks = () =>
  act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 10);
    });
  });

const setup = async (
  mode: Mode,
  list: ListKind,
  props: Partial<TestSelectProps> = {}
) => {
  const onOpenChange = jest.fn();
  const user = userEvent.setup();

  render(getSelect(mode, { list, onOpenChange, ...props }));
  await waitForTasks();

  return { onOpenChange, user };
};

const getButton = () => screen.getByRole('button', { name: /Number|One|Two/ });

const isListShown = () => screen.queryByTitle('Two', { exact: true }) !== null;

const getOption = (name: string) => screen.getByTitle(name, { exact: true });

const MODES: Mode[] = ['uncontrolled', 'controlled', 'ignored'];

const LISTS: ListKind[] = ['plain list', 'search panel'];

const CASES = MODES.flatMap((mode) =>
  LISTS.map((list): [Mode, ListKind] => [mode, list])
);

const CLOSING_ACTIONS: [string, (user: UserEvent) => Promise<void>][] = [
  ['a click on an option', (user) => user.click(getOption('One'))],
  ['Enter on an option', (user) => user.keyboard('{ArrowDown}{Enter}')],
  ['Escape', (user) => user.keyboard('{Escape}')],
  ['a click on a text outside', (user) => user.click(screen.getByText('Text'))],
  [
    'a click on a button outside',
    (user) => user.click(screen.getByRole('button', { name: 'Outside' })),
  ],
  ['a second click on the button', (user) => user.click(getButton())],
];

describe('Select onOpenChange', () => {
  describe.each(CASES)('%s, %s', (mode, list) => {
    it('should be called once with true when the button opens the list', async () => {
      const { onOpenChange, user } = await setup(mode, list);

      await user.click(getButton());
      await waitForTasks();

      expect(onOpenChange.mock.calls).toEqual([[true]]);
      expect(isListShown()).toBe(mode !== 'ignored');
    });

    it.each(CLOSING_ACTIONS)(
      'should be called once with false on %s',
      async (_name, runAction) => {
        const { onOpenChange, user } = await setup(mode, list, {
          isDefaultOpen: true,
        });

        await runAction(user);
        await waitForTasks();

        expect(onOpenChange.mock.calls).toEqual([[false]]);
        expect(isListShown()).toBe(mode === 'ignored');
      }
    );

    it('should follow onChange when an option is selected', async () => {
      const calls: string[] = [];
      const { user } = await setup(mode, list, {
        isDefaultOpen: true,
        onChange: ({ value }) => calls.push(`change: ${value}`),
        onOpenChange: (open) => calls.push(`open: ${open}`),
      });

      await user.click(getOption('Two'));

      expect(calls).toEqual(['change: two', 'open: false']);
    });

    it('should not be called when a disabled Select is clicked', async () => {
      const { onOpenChange, user } = await setup(mode, list, {
        isDisabled: true,
      });

      await user.click(getButton());

      expect(onOpenChange).not.toHaveBeenCalled();
      expect(isListShown()).toBe(false);
    });
  });

  it.each(MODES)(
    'should be called once when the focus leaves the search panel: %s',
    async (mode) => {
      const { onOpenChange, user } = await setup(mode, 'search panel', {
        isDefaultOpen: true,
      });

      screen.getByRole('combobox').focus();
      await user.tab({ shift: true });
      await waitForTasks();

      expect(onOpenChange.mock.calls).toEqual([[false]]);
    }
  );

  it('should not be called when Enter finds no highlighted option in an open plain list', async () => {
    const { onOpenChange, user } = await setup('controlled', 'plain list', {
      isDefaultOpen: true,
    });

    await user.keyboard('{Enter}');
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.keyboard('{ArrowDown}{Enter}');
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('should be called once when the selected option leaves a plain list that stays open', async () => {
    const onOpenChange = jest.fn();

    const RestSelect = () => {
      const [value, setValue] = useState<SelectItem>();
      const handleChange = (item: SelectItem) => setValue(item);

      return (
        <Select
          theme={SelectRootTheme}
          value={value}
          onChange={handleChange}
          onOpenChange={onOpenChange}
          isOpen
        >
          <Select.List theme={SelectListTheme}>
            {ITEMS.filter((item) => item.value !== value?.value).map((item) => (
              <Select.Item
                key={item.value}
                theme={SelectItemTheme}
                item={item}
              />
            ))}
          </Select.List>
        </Select>
      );
    };

    render(<RestSelect />);
    await waitForTasks();

    /**
     * In a browser React removes the option before the click reaches
     * the document, here after it: the test removes the clicked text itself.
     */
    const text = screen.getByText('One');

    document.body.addEventListener('click', () => text.remove(), {
      once: true,
    });
    fireEvent.click(text);

    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('should call the handler of the last render on a click outside', async () => {
    const first = jest.fn();
    const last = jest.fn();
    const getPlainSelect = (onOpenChange: jest.Mock) => (
      <TestSelect list="plain list" isOpen onOpenChange={onOpenChange} />
    );

    const { rerender } = render(getPlainSelect(first));

    rerender(getPlainSelect(last));
    await waitForTasks();
    fireEvent.click(screen.getByText('Text'));

    expect(first).not.toHaveBeenCalled();
    expect(last.mock.calls).toEqual([[false]]);
  });

  it('should report each of two clicks outside when the parent keeps the search panel open', async () => {
    const { onOpenChange, user } = await setup('ignored', 'search panel', {
      isDefaultOpen: true,
    });
    const outside = screen.getByRole('button', { name: 'Outside' });

    await user.click(outside);
    await waitForTasks();
    await user.click(outside);
    await waitForTasks();

    expect(onOpenChange.mock.calls).toEqual([[false], [false]]);
  });

  it('should close a list that was open before the Select got disabled', async () => {
    const { onOpenChange, user } = await setup('controlled', 'plain list', {
      isDefaultOpen: true,
      isDisabled: true,
    });

    await user.keyboard('{Escape}');

    expect(onOpenChange.mock.calls).toEqual([[false]]);
    expect(isListShown()).toBe(false);
  });

  it('should return the focus to the button when the parent opens the panel again and Escape closes it', async () => {
    const onOpenChange = jest.fn();

    const getPanel = (isOpen: boolean) => (
      <TestSelect
        list="search panel"
        isOpen={isOpen}
        onOpenChange={onOpenChange}
      />
    );

    const user = userEvent.setup();
    const { rerender } = render(getPanel(true));

    await waitForTasks();
    await user.click(screen.getByRole('button', { name: 'Outside' }));
    await waitForTasks();
    rerender(getPanel(false));
    expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();

    act(() => screen.getByRole('button', { name: 'Outside' }).blur());
    rerender(getPanel(true));
    await waitForTasks();
    await user.keyboard('{Escape}');
    rerender(getPanel(false));

    expect(getButton()).toHaveFocus();
  });
});
