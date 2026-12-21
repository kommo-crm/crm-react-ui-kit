import React, { createRef, useState, type ReactNode } from 'react';
import {
  act,
  createEvent,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { ColorPicker, ColorPickerPrimaryTheme } from '..';
import { fromHex, toHex } from '../color';

const wrapper = ({ children }: { children: ReactNode }) => (
  <ColorPicker theme={ColorPickerPrimaryTheme}>{children}</ColorPicker>
);

describe('ColorPicker', () => {
  itFollowsComponentContract({
    component: ColorPicker,
    displayName: 'ColorPicker',
    props: { theme: ColorPickerPrimaryTheme, children: null },
  });
  itFollowsComponentContract({
    component: ColorPicker.Trigger,
    displayName: 'ColorPicker.Trigger',
    props: { children: <button type="button" /> },
    wrapper,
  });

  for (const name of ['HexInput', 'Range', 'HueSlider'] as const) {
    itFollowsComponentContract({
      component: ColorPicker[name],
      displayName: `ColorPicker.${name}`,
      props: {},
      wrapper,
    });
  }

  it('preserves the child ref, respects cancelled clicks and requests controlled opening', async () => {
    const ref = createRef<HTMLButtonElement>();
    const onOpen = jest.fn();
    const user = userEvent.setup();
    const picker = (cancel: boolean) => (
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        isOpen={false}
        onOpen={onOpen}
      >
        <ColorPicker.Trigger>
          <button
            type="button"
            ref={ref}
            onClick={(e) => {
              if (cancel) {
                e.preventDefault();
              }
            }}
          >
            Color
          </button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.HexInput />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const { rerender } = render(picker(true));
    const button = screen.getByRole('button', { name: 'Color' });

    expect(ref.current).toBe(button);
    await user.click(button);
    expect(onOpen).not.toHaveBeenCalled();
    rerender(picker(false));
    await user.click(button);
    expect(onOpen).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('normalizes committed HEX once and restores an invalid draft', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} onChange={onChange}>
        <ColorPicker.HexInput aria-label="Color" />
      </ColorPicker>
    );
    const field = screen.getByRole('textbox', { name: 'Color' });

    await user.clear(field);
    await user.type(field, '#A1b2C3{Enter}');
    await user.tab();
    expect(field).toHaveValue('a1b2c3');
    expect(onChange.mock.calls).toEqual([['#a1b2c3']]);
    await user.clear(field);
    await user.type(field, 'bad{Enter}');
    expect(field).toHaveValue('a1b2c3');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('shows the owner value when the owner rejects a change', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        value="#404dd4"
        onChange={onChange}
      >
        <ColorPicker.HexInput aria-label="Color" />
      </ColorPicker>
    );
    const field = screen.getByRole('textbox', { name: 'Color' });

    await user.clear(field);
    await user.type(field, 'a1b2c3{Enter}');
    expect(onChange.mock.calls).toEqual([['#a1b2c3']]);
    expect(field).toHaveValue('404dd4');
  });

  it('keeps the popup open when the owner rejects closing', async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} isOpen onOpen={onOpen}>
        <ColorPicker.Trigger>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.HexInput />
        </ColorPicker.Content>
      </ColorPicker>
    );

    await user.keyboard('{Escape}');
    expect(onOpen.mock.calls).toEqual([[false]]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('does not submit the surrounding form on Enter in HEX', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );

    render(
      <form onSubmit={onSubmit}>
        <ColorPicker theme={ColorPickerPrimaryTheme}>
          <ColorPicker.HexInput aria-label="Color" />
        </ColorPicker>
      </form>
    );
    const field = screen.getByRole('textbox', { name: 'Color' });

    await user.clear(field);
    await user.type(field, 'a1b2c3{Enter}');
    expect(field).toHaveValue('a1b2c3');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows the keyboard focus after the owner closes a popup opened by a click', async () => {
    const user = userEvent.setup();

    const Owner = () => {
      const [isOpen, setIsOpen] = useState(false);

      return (
        <>
          <button type="button" onClick={() => setIsOpen(!isOpen)}>
            Owner
          </button>
          <ColorPicker
            theme={ColorPickerPrimaryTheme}
            isOpen={isOpen}
            onOpen={(value) => setIsOpen(value)}
          >
            <ColorPicker.Trigger>
              <button type="button">Color</button>
            </ColorPicker.Trigger>
            <ColorPicker.Content>
              <ColorPicker.HexInput aria-label="Hex" />
            </ColorPicker.Content>
          </ColorPicker>
        </>
      );
    };

    const hexWrapper = () =>
      screen.getByRole('textbox', { name: 'Hex' }).closest('.hex');

    render(<Owner />);
    await user.click(screen.getByRole('button', { name: 'Color' }));
    expect(hexWrapper()).toHaveClass('pointerFocus');
    act(() => screen.getByRole('button', { name: 'Owner' }).focus());
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    act(() => screen.getByRole('button', { name: 'Owner' }).focus());
    await user.keyboard('{Enter}');
    expect(hexWrapper()).not.toHaveClass('pointerFocus');
  });

  it('shows the keyboard focus when the owner opens by keyboard after rejecting a click', async () => {
    const user = userEvent.setup();

    const Owner = () => {
      const [isOpen, setIsOpen] = useState(false);

      return (
        <>
          <button type="button" onClick={() => setIsOpen(true)}>
            Owner
          </button>
          <ColorPicker theme={ColorPickerPrimaryTheme} isOpen={isOpen}>
            <ColorPicker.Trigger>
              <button type="button">Color</button>
            </ColorPicker.Trigger>
            <ColorPicker.Content>
              <ColorPicker.HexInput aria-label="Hex" />
            </ColorPicker.Content>
          </ColorPicker>
        </>
      );
    };

    render(<Owner />);
    await user.click(screen.getByRole('button', { name: 'Color' }));
    act(() => screen.getByRole('button', { name: 'Owner' }).focus());
    await user.keyboard('{Enter}');
    expect(
      screen.getByRole('textbox', { name: 'Hex' }).closest('.hex')
    ).not.toHaveClass('pointerFocus');
  });

  it('keeps the pointer focus when the owner opens later after a click', async () => {
    const user = userEvent.setup();
    const picker = (isOpen: boolean) => (
      <ColorPicker theme={ColorPickerPrimaryTheme} isOpen={isOpen}>
        <ColorPicker.Trigger>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.HexInput aria-label="Hex" />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const { rerender } = render(picker(false));

    await user.click(screen.getByRole('button', { name: 'Color' }));
    rerender(picker(true));
    expect(
      screen.getByRole('textbox', { name: 'Hex' }).closest('.hex')
    ).toHaveClass('pointerFocus');
  });

  it('reports a color once when moves arrive before a render', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} onChange={onChange}>
        <ColorPicker.Range data-testid="range" />
      </ColorPicker>
    );
    const range = screen.getByTestId('range');

    range.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
    range.setPointerCapture = jest.fn();

    /**
     * Sets pointer fields that jsdom does not copy from the init object.
     */
    const pointer = (type: 'pointerDown' | 'pointerMove', x: number) => {
      const event = createEvent[type](range);
      const fields = {
        pointerId: 1,
        isPrimary: true,
        button: 0,
        clientX: x,
        clientY: x,
      };

      for (const [key, value] of Object.entries(fields)) {
        Object.defineProperty(event, key, { value });
      }

      fireEvent(range, event);
    };

    act(() => {
      pointer('pointerDown', 50);
      pointer('pointerMove', 0);
      pointer('pointerMove', 0);
    });
    expect(onChange.mock.calls).toEqual([['#804040'], ['#ffffff']]);
  });

  it('keeps the pointer focus when the click that opens also mounts the picker', async () => {
    const user = userEvent.setup();

    const Page = () => {
      const [isShown, setIsShown] = useState(false);

      return (
        <>
          <button type="button" onClick={() => setIsShown(true)}>
            Show
          </button>
          {isShown && (
            <ColorPicker theme={ColorPickerPrimaryTheme} isDefaultOpen>
              <ColorPicker.Trigger>
                <button type="button">Color</button>
              </ColorPicker.Trigger>
              <ColorPicker.Content>
                <ColorPicker.HexInput aria-label="Hex" />
              </ColorPicker.Content>
            </ColorPicker>
          )}
        </>
      );
    };

    render(<Page />);
    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(
      screen.getByRole('textbox', { name: 'Hex' }).closest('.hex')
    ).toHaveClass('pointerFocus');
  });

  it('reports a color once while a rejecting owner keeps its value', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        value="#ff0000"
        onChange={onChange}
      >
        <ColorPicker.Range data-testid="range" />
      </ColorPicker>
    );
    const range = screen.getByTestId('range');

    range.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
    range.setPointerCapture = jest.fn();

    const pointer = (type: 'pointerDown' | 'pointerMove', x: number) => {
      const event = createEvent[type](range);
      const fields = {
        pointerId: 1,
        isPrimary: true,
        button: 0,
        clientX: x,
        clientY: x,
      };

      for (const [key, value] of Object.entries(fields)) {
        Object.defineProperty(event, key, { value });
      }

      fireEvent(range, event);
    };

    pointer('pointerDown', 0);
    pointer('pointerMove', -10);
    pointer('pointerMove', -20);
    expect(onChange.mock.calls).toEqual([['#ffffff']]);
  });

  it('shows the keyboard focus on Tab from an editable trigger opened by a click', async () => {
    const user = userEvent.setup();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme}>
        <ColorPicker.Trigger>
          <input aria-label="Color" />
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.HexInput aria-label="Hex" />
        </ColorPicker.Content>
      </ColorPicker>
    );

    await user.click(screen.getByRole('textbox', { name: 'Color' }));
    expect(screen.getByRole('textbox', { name: 'Color' })).toHaveFocus();
    await user.tab();

    const hex = screen.getByRole('textbox', { name: 'Hex' });

    expect(hex).toHaveFocus();
    expect(hex.closest('.hex')).not.toHaveClass('pointerFocus');
  });

  it('keeps the draft and the pointer focus on a click on the prefix', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} onChange={onChange}>
        <ColorPicker.HexInput aria-label="Hex" />
      </ColorPicker>
    );
    const hex = screen.getByRole('textbox', { name: 'Hex' });

    await user.click(hex);
    await user.clear(hex);
    await user.type(hex, 'a1b2c3');
    await user.click(screen.getByText('#'));
    expect(hex).toHaveFocus();
    expect(hex).toHaveValue('a1b2c3');
    expect(onChange).not.toHaveBeenCalled();
    expect(hex.closest('.hex')).toHaveClass('pointerFocus');
  });

  it('retains hue for gray and saturation for black', () => {
    const blue = fromHex('#0000ff');

    expect(fromHex('#808080', blue)).toEqual({
      hue: 240,
      saturation: 0,
      brightness: 128 / 255,
    });
    expect(fromHex('#000000', blue)).toEqual({
      hue: 240,
      saturation: 1,
      brightness: 0,
    });

    for (const hex of [
      '#ff0000',
      '#00ff00',
      '#0000ff',
      '#ffffff',
      '#000000',
      '#404dd4',
    ]) {
      expect(toHex(fromHex(hex))).toBe(hex);
    }

    expect(toHex({ hue: 360, saturation: 1, brightness: 1 })).toBe('#ff0000');
  });
});
