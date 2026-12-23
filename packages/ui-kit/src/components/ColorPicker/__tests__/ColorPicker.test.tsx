import React, { createRef, useState, type ReactNode } from 'react';
import {
  act,
  createEvent,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { ColorPicker, ColorPickerPrimaryTheme } from '..';
import { fromHex, toHex } from '../color';

const wrapper = ({ children }: { children: ReactNode }) => (
  <ColorPicker theme={ColorPickerPrimaryTheme}>{children}</ColorPicker>
);

type PointerType =
  | 'pointerDown'
  | 'pointerMove'
  | 'pointerUp'
  | 'pointerCancel'
  | 'lostPointerCapture';

/**
 * Gives a control a 100×100 box at the origin and a stub for pointer capture.
 */
const stubBox = (node: HTMLElement) => {
  node.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
  node.setPointerCapture = jest.fn();
};

/**
 * Fires a pointer event with the fields that jsdom does not copy from the init object.
 */
const firePointer = (
  node: HTMLElement,
  type: PointerType,
  [x, y]: [number, number],
  fields: { pointerId?: number; isPrimary?: boolean; button?: number } = {}
) => {
  const event = createEvent[type](node);
  const values = {
    pointerId: 1,
    isPrimary: true,
    button: 0,
    clientX: x,
    clientY: y,
    ...fields,
  };

  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(event, key, { value });
  }

  fireEvent(node, event);
};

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

  itFollowsComponentContract({
    component: ColorPicker.Content,
    displayName: 'ColorPicker.Content',
    props: { children: null },
    wrapper: ({ children }) => (
      <ColorPicker theme={ColorPickerPrimaryTheme} isDefaultOpen>
        <ColorPicker.Trigger>
          <button type="button" />
        </ColorPicker.Trigger>
        {children}
      </ColorPicker>
    ),
  });

  for (const name of ['Controls', 'HexInput', 'Range', 'HueSlider'] as const) {
    itFollowsComponentContract({
      component: ColorPicker[name],
      displayName: `ColorPicker.${name}`,
      props: {},
      wrapper,
    });
  }

  it('renders any Content children in source order and focuses the HEX field inside Controls', () => {
    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} isDefaultOpen>
        <ColorPicker.Trigger>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <label>
            <input type="checkbox" /> Transparent
          </label>
          <ColorPicker.Controls data-testid="controls">
            <ColorPicker.Range />
            <ColorPicker.HexInput />
            <ColorPicker.HueSlider />
          </ColorPicker.Controls>
          <span>Applies to the chat button</span>
        </ColorPicker.Content>
      </ColorPicker>
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Transparent' });
    const controls = screen.getByTestId('controls');
    const note = screen.getByText('Applies to the chat button');
    const hex = screen.getByRole('textbox', { name: 'Hex color' });

    expect(checkbox.compareDocumentPosition(controls)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(controls.compareDocumentPosition(note)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(controls).toContainElement(hex);
    expect(hex).toHaveFocus();
  });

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
        <input aria-label="Name" />
        <ColorPicker theme={ColorPickerPrimaryTheme}>
          <ColorPicker.HexInput aria-label="Color" />
        </ColorPicker>
        <button type="submit">Save</button>
      </form>
    );
    const field = screen.getByRole('textbox', { name: 'Color' });

    await user.clear(field);
    await user.type(field, 'a1b2c3{Enter}');
    expect(field).toHaveValue('a1b2c3');
    expect(onSubmit).not.toHaveBeenCalled();
    await user.type(screen.getByRole('textbox', { name: 'Name' }), '{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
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

    stubBox(range);

    act(() => {
      firePointer(range, 'pointerDown', [50, 50]);
      firePointer(range, 'pointerMove', [0, 0]);
      firePointer(range, 'pointerMove', [0, 0]);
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

    stubBox(range);
    firePointer(range, 'pointerDown', [0, 0]);
    firePointer(range, 'pointerMove', [-10, -10]);
    firePointer(range, 'pointerMove', [-20, -20]);
    expect(onChange.mock.calls).toEqual([['#ffffff']]);
  });

  it('reports a rejected color again on the next action', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        value="#404dd4"
        onChange={onChange}
      >
        <ColorPicker.Range data-testid="range" />
        <ColorPicker.HexInput aria-label="Hex" />
      </ColorPicker>
    );
    const hex = screen.getByRole('textbox', { name: 'Hex' });
    const range = screen.getByTestId('range');

    await user.clear(hex);
    await user.type(hex, 'a1b2c3{Enter}');
    await user.clear(hex);
    await user.type(hex, 'a1b2c3{Enter}');
    expect(onChange.mock.calls).toEqual([['#a1b2c3'], ['#a1b2c3']]);

    stubBox(range);
    firePointer(range, 'pointerDown', [0, 0]);
    firePointer(range, 'pointerMove', [0, 0]);
    firePointer(range, 'pointerUp', [0, 0]);
    firePointer(range, 'pointerDown', [0, 0]);
    expect(onChange.mock.calls.slice(2)).toEqual([['#ffffff'], ['#ffffff']]);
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

  it('focuses an unfocused field on a click on the prefix', async () => {
    const user = userEvent.setup();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme}>
        <ColorPicker.HexInput aria-label="Hex" />
      </ColorPicker>
    );

    await user.click(screen.getByText('#'));
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Hex' })).toHaveFocus()
    );
    expect(
      screen.getByRole('textbox', { name: 'Hex' }).closest('.hex')
    ).toHaveClass('pointerFocus');
  });

  it('shows the keyboard focus again after a click focus is left', async () => {
    const user = userEvent.setup();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme}>
        <ColorPicker.HexInput aria-label="Hex" />
        <button type="button">Next</button>
      </ColorPicker>
    );
    const hex = screen.getByRole('textbox', { name: 'Hex' });

    await user.click(hex);
    expect(hex.closest('.hex')).toHaveClass('pointerFocus');
    await user.tab();
    await user.tab({ shift: true });
    expect(hex).toHaveFocus();
    expect(hex.closest('.hex')).not.toHaveClass('pointerFocus');
  });

  it('keeps the focus of another child of the popup while the color changes', async () => {
    const user = userEvent.setup();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} defaultValue="#ff0000">
        <ColorPicker.Trigger>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.Range data-testid="range" />
          <ColorPicker.HexInput aria-label="Hex" />
          <input type="checkbox" aria-label="Default" />
        </ColorPicker.Content>
      </ColorPicker>
    );

    await user.click(screen.getByRole('button', { name: 'Color' }));
    expect(screen.getByRole('textbox', { name: 'Hex' })).toHaveFocus();
    await user.click(screen.getByRole('checkbox', { name: 'Default' }));

    const range = screen.getByTestId('range');

    stubBox(range);
    firePointer(range, 'pointerDown', [0, 100]);
    firePointer(range, 'pointerUp', [0, 100]);
    expect(screen.getByRole('textbox', { name: 'Hex' })).toHaveValue('000000');
    expect(screen.getByRole('checkbox', { name: 'Default' })).toHaveFocus();
  });

  it('skips a pointer on a control without a size', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} onChange={onChange}>
        <ColorPicker.Range data-testid="range" />
      </ColorPicker>
    );
    const range = screen.getByTestId('range');

    range.setPointerCapture = jest.fn();
    firePointer(range, 'pointerDown', [0, 100]);
    expect(onChange).not.toHaveBeenCalled();
    stubBox(range);
    firePointer(range, 'pointerMove', [0, 100]);
    expect(onChange.mock.calls).toEqual([['#000000']]);
  });

  it('maps the range corners to white, the pure hue and black and holds the edge outside', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        defaultValue="#0000ff"
        onChange={onChange}
      >
        <ColorPicker.Range data-testid="range" />
      </ColorPicker>
    );
    const range = screen.getByTestId('range');

    stubBox(range);
    firePointer(range, 'pointerDown', [0, 0]);
    firePointer(range, 'pointerMove', [100, 0]);
    firePointer(range, 'pointerMove', [50, 100]);
    firePointer(range, 'pointerMove', [200, -50]);
    expect(onChange.mock.calls).toEqual([
      ['#ffffff'],
      ['#0000ff'],
      ['#000000'],
      ['#0000ff'],
    ]);
    expect(range.firstElementChild).toHaveStyle({ left: '100%', top: '0%' });
  });

  it('maps both slider edges to red and the middle to cyan', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        defaultValue="#ff0000"
        onChange={onChange}
      >
        <ColorPicker.HueSlider data-testid="hue" />
      </ColorPicker>
    );
    const hue = screen.getByTestId('hue');
    const marker = hue.lastElementChild;

    stubBox(hue);
    firePointer(hue, 'pointerDown', [0, 50]);
    expect(onChange.mock.calls).toEqual([['#00ffff']]);
    firePointer(hue, 'pointerMove', [0, -20]);
    expect(marker).toHaveStyle({ top: '0%' });
    firePointer(hue, 'pointerMove', [0, 120]);
    expect(marker).toHaveStyle({ top: '100%' });
    expect(onChange.mock.calls).toEqual([['#00ffff'], ['#ff0000']]);
  });

  it.each(['uncontrolled', 'controlled'])(
    'retains hue for gray and saturation for black typed in HEX when %s',
    async (mode) => {
      const user = userEvent.setup();
      const parts = (
        <>
          <ColorPicker.Range data-testid="range" />
          <ColorPicker.HueSlider data-testid="hue" />
          <ColorPicker.HexInput aria-label="Hex" />
        </>
      );

      const Owner = () => {
        const [value, setValue] = useState('#0000ff');

        return (
          <ColorPicker
            theme={ColorPickerPrimaryTheme}
            value={value}
            onChange={(next) => setValue(next)}
          >
            {parts}
          </ColorPicker>
        );
      };

      render(
        mode === 'controlled' ? (
          <Owner />
        ) : (
          <ColorPicker theme={ColorPickerPrimaryTheme} defaultValue="#0000ff">
            {parts}
          </ColorPicker>
        )
      );
      const hex = screen.getByRole('textbox', { name: 'Hex' });
      const hueTop = () =>
        parseFloat(
          (screen.getByTestId('hue').lastElementChild as HTMLElement).style.top
        );

      await user.clear(hex);
      await user.type(hex, '808080{Enter}');
      expect(hueTop()).toBeCloseTo(100 / 3);
      await user.clear(hex);
      await user.type(hex, '0000ff{Enter}');
      await user.clear(hex);
      await user.type(hex, '000000{Enter}');
      expect(hueTop()).toBeCloseTo(100 / 3);
      expect(screen.getByTestId('range').firstElementChild).toHaveStyle({
        left: '100%',
        top: '100%',
      });
    }
  );

  it('retains hue and saturation when the owner passes gray and black', () => {
    const picker = (value: string) => (
      <ColorPicker theme={ColorPickerPrimaryTheme} value={value}>
        <ColorPicker.Range data-testid="range" />
        <ColorPicker.HueSlider data-testid="hue" />
      </ColorPicker>
    );
    const { rerender } = render(picker('#0000ff'));
    const hueTop = () =>
      parseFloat(
        (screen.getByTestId('hue').lastElementChild as HTMLElement).style.top
      );

    rerender(picker('#808080'));
    expect(hueTop()).toBeCloseTo(100 / 3);
    rerender(picker('#000000'));
    expect(hueTop()).toBeCloseTo(100 / 3);
    expect(screen.getByTestId('range').firstElementChild).toHaveStyle({
      left: '0%',
      top: '100%',
    });
    rerender(picker('#0000ff'));
    rerender(picker('#000000'));
    expect(screen.getByTestId('range').firstElementChild).toHaveStyle({
      left: '100%',
    });
  });

  it('keeps the owner coordinates when the owner returns to the mount color', () => {
    const picker = (value: string) => (
      <ColorPicker theme={ColorPickerPrimaryTheme} value={value}>
        <ColorPicker.Range data-testid="range" />
        <ColorPicker.HueSlider data-testid="hue" />
      </ColorPicker>
    );
    const { rerender } = render(picker('#808080'));
    const hueTop = () =>
      parseFloat(
        (screen.getByTestId('hue').lastElementChild as HTMLElement).style.top
      );

    rerender(picker('#0000ff'));
    rerender(picker('#808080'));
    expect(hueTop()).toBeCloseTo(100 / 3);
    rerender(picker('#000000'));
    rerender(picker('#0000ff'));
    rerender(picker('#000000'));
    expect(screen.getByTestId('range').firstElementChild).toHaveStyle({
      left: '100%',
    });
  });

  it('moves the hue of the owner gray without onChange', () => {
    const onChange = jest.fn();
    const picker = (value: string) => (
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        value={value}
        onChange={onChange}
      >
        <ColorPicker.HueSlider data-testid="hue" />
      </ColorPicker>
    );
    const { rerender } = render(picker('#0000ff'));
    const hue = screen.getByTestId('hue');

    rerender(picker('#808080'));
    stubBox(hue);
    firePointer(hue, 'pointerDown', [0, 50]);
    expect(
      parseFloat((hue.lastElementChild as HTMLElement).style.top)
    ).toBeCloseTo(50);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('syncs the parts with a new owner value without onChange, per instance', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const page = (value: string, defaultValue: string) => (
      <>
        <ColorPicker
          theme={ColorPickerPrimaryTheme}
          value={value}
          onChange={onChange}
        >
          <ColorPicker.HexInput aria-label="First" />
          <ColorPicker.HueSlider data-testid="hue" />
        </ColorPicker>
        <ColorPicker
          theme={ColorPickerPrimaryTheme}
          defaultValue={defaultValue}
        >
          <ColorPicker.HexInput aria-label="Second" />
        </ColorPicker>
      </>
    );
    const { rerender } = render(page('#ff0000', '#00ff00'));
    const first = screen.getByRole('textbox', { name: 'First' });
    const second = screen.getByRole('textbox', { name: 'Second' });

    await user.clear(second);
    await user.type(second, '404dd4{Enter}');
    expect(second).toHaveValue('404dd4');
    expect(first).toHaveValue('ff0000');
    await user.clear(first);
    await user.type(first, 'abc');
    rerender(page('#00ffff', '#123456'));
    expect(first).toHaveValue('00ffff');
    expect(
      (screen.getByTestId('hue').lastElementChild as HTMLElement).style.top
    ).toBe('50%');
    expect(second).toHaveValue('404dd4');
    expect(onChange).not.toHaveBeenCalled();
    await user.clear(first);
    await user.type(first, '112233{Enter}');
    expect(onChange.mock.calls).toEqual([['#112233']]);
  });

  it('reports a typed or pasted HEX once and ignores incomplete input', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} onChange={onChange}>
        <ColorPicker.HexInput aria-label="Hex" />
      </ColorPicker>
    );
    const hex = screen.getByRole('textbox', { name: 'Hex' });

    await user.clear(hex);
    await user.type(hex, 'a');
    expect(onChange).not.toHaveBeenCalled();
    await user.clear(hex);
    await user.paste('#00Ff01');
    await user.tab();
    await user.click(hex);
    await user.tab();
    expect(onChange.mock.calls).toEqual([['#00ff01']]);
    expect(hex).toHaveValue('00ff01');
    await user.clear(hex);
    await user.tab();
    expect(hex).toHaveValue('00ff01');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('shares the color with parts inside fragments', () => {
    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} defaultValue="#00ffff">
        <>
          <ColorPicker.HexInput aria-label="Hex" />
          <input type="checkbox" aria-label="Default" />
        </>
        <>
          <ColorPicker.HueSlider data-testid="hue" />
        </>
      </ColorPicker>
    );

    expect(screen.getByRole('textbox', { name: 'Hex' })).toHaveValue('00ffff');
    expect(
      (screen.getByTestId('hue').lastElementChild as HTMLElement).style.top
    ).toBe('50%');
  });

  it('names the part rendered outside the root', () => {
    jest.spyOn(console, 'error').mockImplementation(jest.fn());

    expect(() => render(<ColorPicker.Range />)).toThrow(/`ColorPicker\.Range`/);
  });

  it('ignores other buttons and pointers and starts again after a cancel', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        defaultValue="#ff0000"
        onChange={onChange}
      >
        <ColorPicker.Range data-testid="range" />
      </ColorPicker>
    );
    const range = screen.getByTestId('range');

    stubBox(range);
    firePointer(range, 'pointerDown', [0, 100], { button: 2 });
    firePointer(range, 'pointerDown', [0, 100], { isPrimary: false });
    firePointer(range, 'pointerDown', [0, 0]);
    firePointer(range, 'pointerDown', [0, 100], { pointerId: 2 });
    firePointer(range, 'pointerMove', [0, 100], { pointerId: 2 });
    firePointer(range, 'pointerDown', [0, 100], {
      pointerId: 3,
      isPrimary: false,
    });
    firePointer(range, 'pointerCancel', [0, 0]);
    firePointer(range, 'pointerMove', [0, 100]);
    firePointer(range, 'pointerDown', [100, 0], { pointerId: 4 });
    firePointer(range, 'lostPointerCapture', [100, 0], { pointerId: 4 });
    firePointer(range, 'pointerMove', [0, 100], { pointerId: 4 });
    expect(onChange.mock.calls).toEqual([['#ffffff'], ['#ff0000']]);
  });

  it('skips the internal handlers the consumer prevents', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} onChange={onChange}>
        <ColorPicker.HexInput
          aria-label="Hex"
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
            }
          }}
        />
        <ColorPicker.Range
          data-testid="range"
          onPointerDown={(event) => event.preventDefault()}
        />
      </ColorPicker>
    );
    const hex = screen.getByRole('textbox', { name: 'Hex' });
    const range = screen.getByTestId('range');

    stubBox(range);
    firePointer(range, 'pointerDown', [0, 100]);
    await user.clear(hex);
    await user.type(hex, 'a1b2c3{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    await user.tab();
    expect(onChange.mock.calls).toEqual([['#a1b2c3']]);
  });

  it('skips the other internal handlers the consumer prevents', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const onPrevent = (event: { preventDefault: () => void }) =>
      event.preventDefault();

    render(
      <ColorPicker theme={ColorPickerPrimaryTheme} onChange={onChange}>
        <ColorPicker.Trigger onKeyDown={onPrevent}>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.HexInput aria-label="Popup hex" />
        </ColorPicker.Content>
        <ColorPicker.HexInput aria-label="Typed" onChange={onPrevent} />
        <ColorPicker.HexInput
          aria-label="Blurred"
          onBlur={onPrevent}
          onPointerDown={onPrevent}
        />
        <ColorPicker.Range data-testid="range" onPointerMove={onPrevent} />
      </ColorPicker>
    );
    const typed = screen.getByRole('textbox', { name: 'Typed' });
    const blurred = screen.getByRole('textbox', { name: 'Blurred' });
    const range = screen.getByTestId('range');

    await user.type(typed, 'a');
    expect(typed).toHaveValue('ffffff');
    await user.click(blurred);
    expect(blurred.closest('.hex')).not.toHaveClass('pointerFocus');
    await user.clear(blurred);
    await user.type(blurred, 'a1b2c3');
    await user.tab();
    expect(onChange).not.toHaveBeenCalled();
    stubBox(range);
    firePointer(range, 'pointerDown', [0, 100]);
    firePointer(range, 'pointerMove', [100, 0]);
    expect(onChange.mock.calls).toEqual([['#000000']]);
    act(() => screen.getByRole('button', { name: 'Color' }).focus());
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('keeps the mode it was mounted in and shows white for an invalid value', () => {
    const picker = (props: {
      value?: string;
      isOpen?: boolean;
      isDefaultOpen?: boolean;
    }) => (
      <ColorPicker theme={ColorPickerPrimaryTheme} {...props}>
        <ColorPicker.Trigger>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.Range />
        </ColorPicker.Content>
        <ColorPicker.HexInput aria-label="Hex" />
      </ColorPicker>
    );
    const { rerender } = render(
      picker({ value: '#ff0000', isOpen: false, isDefaultOpen: true })
    );
    const hex = screen.getByRole('textbox', { name: 'Hex' });

    expect(hex).toHaveValue('ff0000');
    rerender(picker({ isDefaultOpen: true }));
    expect(hex).toHaveValue('ffffff');
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(picker({ value: '#00ff00' }));
    rerender(picker({ value: 'bad' }));
    expect(hex).toHaveValue('ffffff');
    rerender(picker({ value: '#00ff00' }));
    rerender(picker({ value: '' }));
    expect(hex).toHaveValue('ffffff');
  });

  it('discards an uncommitted HEX draft when Escape closes the popup', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker
        theme={ColorPickerPrimaryTheme}
        defaultValue="#404dd4"
        onChange={onChange}
      >
        <ColorPicker.Trigger>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.HexInput aria-label="Hex" />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const button = screen.getByRole('button', { name: 'Color' });

    await user.click(button);
    await user.clear(screen.getByRole('textbox', { name: 'Hex' }));
    await user.type(screen.getByRole('textbox', { name: 'Hex' }), '00ff01');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
    await user.click(button);
    expect(screen.getByRole('textbox', { name: 'Hex' })).toHaveValue('404dd4');
  });

  it('opens on Alt+ArrowDown and keeps an editable trigger open on a click', async () => {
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
    const field = screen.getByRole('textbox', { name: 'Color' });

    act(() => field.focus());
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(field);
    await user.click(field);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('links the trigger to the popup by its id', async () => {
    const user = userEvent.setup();
    const page = (id?: string) => (
      <ColorPicker theme={ColorPickerPrimaryTheme}>
        <ColorPicker.Trigger>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content id={id}>
          <ColorPicker.HexInput aria-label="Hex" />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const { rerender } = render(page());
    const button = screen.getByRole('button', { name: 'Color' });

    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).not.toHaveAttribute('aria-controls');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAttribute(
      'aria-controls',
      screen.getByRole('dialog').id
    );
    rerender(page('panel'));
    expect(screen.getByRole('dialog')).toHaveAttribute('id', 'panel');
    expect(button).toHaveAttribute('aria-controls', 'panel');
  });

  it('ignores Enter and Alt+ArrowDown that confirm an IME composition', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    const { unmount } = render(
      <ColorPicker theme={ColorPickerPrimaryTheme} onChange={onChange}>
        <ColorPicker.HexInput aria-label="Hex" />
      </ColorPicker>
    );
    const hex = screen.getByRole('textbox', { name: 'Hex' });

    await user.clear(hex);
    await user.type(hex, 'a1b2c3');
    fireEvent.keyDown(hex, { key: 'Enter', isComposing: true });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(hex, { key: 'Enter' });
    expect(onChange.mock.calls).toEqual([['#a1b2c3']]);
    unmount();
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

    const field = screen.getByRole('textbox', { name: 'Color' });

    fireEvent.keyDown(field, {
      key: 'ArrowDown',
      altKey: true,
      isComposing: true,
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.keyDown(field, { key: 'ArrowDown', altKey: true });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('follows the input of the document the trigger lives in', async () => {
    const frame = document.createElement('iframe');

    document.body.append(frame);

    const doc = frame.contentDocument as Document;
    const user = userEvent.setup({ document: doc });

    const { unmount } = render(
      <ColorPicker theme={ColorPickerPrimaryTheme}>
        <ColorPicker.Trigger>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content>
          <ColorPicker.HexInput aria-label="Hex" />
        </ColorPicker.Content>
      </ColorPicker>,
      { container: doc.body.appendChild(doc.createElement('div')) }
    );

    await user.click(within(doc.body).getByRole('button', { name: 'Color' }));
    expect(
      within(doc.body).getByRole('textbox', { name: 'Hex' }).closest('.hex')
    ).toHaveClass('pointerFocus');
    unmount();
    frame.remove();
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
