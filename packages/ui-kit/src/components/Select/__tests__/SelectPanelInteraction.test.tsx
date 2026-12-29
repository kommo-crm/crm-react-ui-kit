import React, { type ReactNode, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import {
  Select,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchTheme,
  SelectSearchInputTheme,
  SelectErrorTheme,
} from '..';

const Field = ({ label = 'Query' }: { label?: string }) => (
  <Select.Search theme={SelectSearchTheme}>
    <Select.SearchInput theme={SelectSearchInputTheme} aria-label={label} />
  </Select.Search>
);

const Panel = ({
  children,
  onKeyDown,
  onChange,
}: {
  children?: ReactNode;
  onKeyDown?: React.KeyboardEventHandler<HTMLUListElement>;
  onChange?: () => void;
}) => (
  <Select theme={SelectRootTheme} isDefaultOpen onChange={onChange}>
    <Select.Button theme={SelectButtonLightTheme}>Open</Select.Button>
    <Select.List theme={SelectListTheme}>
      {children}
      <Select.Options onKeyDown={onKeyDown}>
        <Select.Item
          theme={SelectItemTheme}
          item={{ value: 1, option: 'One' }}
        />
      </Select.Options>
    </Select.List>
  </Select>
);

describe('Select panel interactions', () => {
  it.each(['Loading', 'Error'])(
    'keeps Enter in the field during %s from submitting a form',
    async (state) => {
      const handleSubmit = jest.fn((e) => e.preventDefault());
      const user = userEvent.setup();

      render(
        <form onSubmit={handleSubmit}>
          <Panel>
            <Field />
            {state === 'Loading' ? (
              <Select.Loading isLoading />
            ) : (
              <Select.Error theme={SelectErrorTheme}>Error</Select.Error>
            )}
          </Panel>
          <button type="submit">Submit</button>
        </form>
      );
      await user.click(screen.getByRole('combobox'));
      await user.keyboard('{Enter}');
      expect(handleSubmit).not.toHaveBeenCalled();
      expect(screen.getByRole('combobox')).toHaveFocus();
      await user.click(screen.getByRole('button', { name: 'Submit' }));
      expect(handleSubmit).toHaveBeenCalledTimes(1);
    }
  );

  it.each([
    { isCancelled: false, calls: 1 },
    { isCancelled: true, calls: 0 },
  ])(
    'selects from the list unless the consumer cancels navigation (cancelled: $isCancelled)',
    async ({ isCancelled, calls }) => {
      const handleChange = jest.fn();
      const user = userEvent.setup();

      render(
        <Panel
          onChange={handleChange}
          onKeyDown={(e) => {
            if (isCancelled) {
              e.preventDefault();
            }
          }}
        />
      );
      screen.getByRole('list').focus();
      await user.keyboard('{ArrowDown}{Enter}');
      expect(handleChange).toHaveBeenCalledTimes(calls);
    }
  );

  it('closes and leaves the focus outside when a script moves the focus out of the panel', async () => {
    render(
      <>
        <Panel>
          <Field />
        </Panel>
        <button type="button">Outside</button>
      </>
    );
    const outside = screen.getByRole('button', { name: 'Outside' });

    act(() => {
      screen.getByRole('combobox').focus();
    });
    act(() => {
      outside.focus();
    });
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve);
      });
    });

    expect(screen.queryByRole('combobox')).toBeNull();
    expect(outside).toHaveFocus();
  });

  it('closes on Shift+Tab to the trigger', async () => {
    const user = userEvent.setup();

    render(
      <Panel>
        <Field />
      </Panel>
    );
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('keeps the outer panel open while its portalled child receives focus and clicks', async () => {
    const user = userEvent.setup();

    render(
      <Panel>
        <Field />
        <Select theme={SelectRootTheme}>
          <Select.Button theme={SelectButtonLightTheme}>Inner</Select.Button>
          <Select.List theme={SelectListTheme} container={document.body}>
            <Field label="Inner query" />
            <Select.Options>{[]}</Select.Options>
          </Select.List>
        </Select>
      </Panel>
    );
    await user.click(screen.getByRole('button', { name: 'Inner' }));
    const input = screen.getByRole('combobox', { name: 'Inner query' });

    expect(input).toHaveFocus();
    await user.click(input);
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Inner' })).toHaveFocus();
    expect(screen.getByRole('combobox', { name: 'Query' })).toBeVisible();
  });

  /**
   * Waits for `useOnOutsideClick`: it adds a handler to its stack in a timeout.
   */
  const flushOutsideClickStack = () =>
    act(() => new Promise((resolve) => setTimeout(resolve, 0)));

  it('stays open when a press starts in the field and ends outside', async () => {
    render(
      <Panel>
        <Field />
      </Panel>
    );
    await flushOutsideClickStack();

    const input = screen.getByRole('combobox');

    fireEvent.pointerDown(input);
    fireEvent.mouseDown(input);
    fireEvent.mouseUp(document.body);
    fireEvent.click(document.body, { detail: 1 });
    expect(screen.getByRole('combobox')).toBeVisible();

    fireEvent.pointerDown(document.body);
    fireEvent.mouseDown(document.body);
    fireEvent.click(document.body, { detail: 1 });
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('closes on a click outside without a press after a press inside', async () => {
    render(
      <>
        <Panel>
          <Field />
        </Panel>
        <button type="button">Outside</button>
      </>
    );
    await flushOutsideClickStack();

    const input = screen.getByRole('combobox');

    fireEvent.pointerDown(input);
    fireEvent.mouseDown(input);
    fireEvent.click(input, { detail: 1 });
    act(() => screen.getByRole('button', { name: 'Outside' }).click());
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('moves the focus to the search field of a panel that opens when another Select closes', () => {
    const TwoSelects = () => {
      const [openName, setOpenName] = useState('First');

      return (
        <>
          {['First', 'Second'].map((name) => (
            <Select
              key={name}
              theme={SelectRootTheme}
              isOpen={openName === name}
              onChange={() => setOpenName('Second')}
            >
              <Select.Button theme={SelectButtonLightTheme}>
                {name}
              </Select.Button>
              <Select.List theme={SelectListTheme}>
                <Field label={name} />
                <Select.Options>
                  <Select.Item
                    theme={SelectItemTheme}
                    item={{ value: 1, option: `${name} option` }}
                  />
                </Select.Options>
              </Select.List>
            </Select>
          ))}
        </>
      );
    };

    render(<TwoSelects />);

    expect(screen.getByRole('combobox', { name: 'First' })).toHaveFocus();

    fireEvent.click(screen.getByText('First option'));

    expect(screen.queryByRole('combobox', { name: 'First' })).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Second' })).toHaveFocus();
  });

  it('moves the focus to the options when the focused search field unmounts', async () => {
    const { rerender } = render(
      <Panel>
        <Field />
      </Panel>
    );

    await act(() => Promise.resolve());

    expect(screen.getByRole('combobox', { name: 'Query' })).toHaveFocus();

    rerender(<Panel />);

    await act(() => Promise.resolve());

    expect(screen.getByRole('list')).toHaveFocus();
  });

  it('keeps the focus in the panel when its container changes', async () => {
    const renderPanel = (container: HTMLElement | null) => (
      <Select theme={SelectRootTheme} isDefaultOpen>
        <Select.Button theme={SelectButtonLightTheme}>Open</Select.Button>
        <Select.List theme={SelectListTheme} container={container}>
          <Select.Options>
            <Select.Item
              theme={SelectItemTheme}
              item={{ value: 1, option: 'One' }}
            />
          </Select.Options>
        </Select.List>
      </Select>
    );
    const { rerender } = render(renderPanel(null));

    await act(() => Promise.resolve());

    expect(screen.getByRole('list')).toHaveFocus();

    rerender(renderPanel(document.body));

    await act(() => Promise.resolve());

    expect(screen.getByRole('list')).toHaveFocus();
  });

  it('moves the focus to a search field that mounts in the open panel', async () => {
    const { rerender } = render(<Panel />);

    await act(() => Promise.resolve());

    expect(screen.getByRole('list')).toHaveFocus();

    rerender(
      <Panel>
        <Field />
      </Panel>
    );

    await act(() => Promise.resolve());

    expect(screen.getByRole('combobox', { name: 'Query' })).toHaveFocus();
  });

  it('keeps the focus in the field on a press on the scrollbar of the options', () => {
    render(
      <Panel>
        <Field />
      </Panel>
    );

    const viewport = screen
      .getByRole('listbox')
      .closest('[data-radix-scroll-area-viewport]') as HTMLElement;
    const scrollbar = document.querySelector(
      '[data-orientation="vertical"]'
    ) as HTMLElement;

    expect(fireEvent.mouseDown(scrollbar)).toBe(false);
    expect(fireEvent.mouseDown(viewport)).toBe(false);
    expect(fireEvent.mouseDown(screen.getByRole('option'))).toBe(true);
  });

  it('restores keyboard navigation when the focused Retry control disappears', async () => {
    const user = userEvent.setup();

    const Retry = () => {
      const [error, setError] = useState(true);

      return (
        <Panel>
          <Field />
          {error && (
            <Select.Error theme={SelectErrorTheme}>
              <button onClick={() => setError(false)}>Retry</button>
            </Select.Error>
          )}
        </Panel>
      );
    };

    render(<Retry />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('combobox')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
  });
});
