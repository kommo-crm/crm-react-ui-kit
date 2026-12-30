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

import {
  ColorPicker,
  ColorPickerContentTheme,
  ColorPickerControlsTheme,
} from '..';
import { fromHex, toHex } from '../color';

const LABELS = { input: 'Color code' };

const wrapper = ({ children }: { children: ReactNode }) => (
  <ColorPicker>{children}</ColorPicker>
);

/**
 * Returns the color area of the only picker on the page.
 */
const getRange = (container: ParentNode = document) =>
  container.querySelector<HTMLElement>('.range')!;

/**
 * Returns the hue slider of the only picker on the page.
 */
const getHue = (container: ParentNode = document) =>
  container.querySelector<HTMLElement>('.hue')!;

const getHex = () => screen.getByRole('textbox', { name: 'Color code' });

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
    props: { children: null },
  });
  itFollowsComponentContract({
    component: ColorPicker.Trigger,
    displayName: 'ColorPicker.Trigger',
    props: { children: 'Color' },
    wrapper,
  });

  itFollowsComponentContract({
    component: ColorPicker.Content,
    displayName: 'ColorPicker.Content',
    props: { theme: ColorPickerContentTheme, children: null },
    wrapper: ({ children }) => (
      <ColorPicker isDefaultOpen>
        <ColorPicker.Trigger asChild>
          <button type="button" />
        </ColorPicker.Trigger>
        {children}
      </ColorPicker>
    ),
  });

  itFollowsComponentContract({
    component: ColorPicker.Controls,
    displayName: 'ColorPicker.Controls',
    props: { theme: ColorPickerControlsTheme, labels: LABELS },
    wrapper,
  });

  it('renders the color area, the HEX field and the hue slider in Controls', () => {
    render(
      <ColorPicker defaultValue="#404dd4">
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
          data-testid="controls"
        />
      </ColorPicker>
    );
    const controls = screen.getByTestId('controls');

    expect(controls).toHaveClass('controls');
    expect(Array.from(controls.children)).toEqual([
      getRange(),
      getHex().closest('.hex'),
      getHue(),
    ]);
    expect(getHex()).toHaveValue('404dd4');
    expect(getHex()).toHaveAttribute('autocomplete', 'off');
  });

  it('should name the dialog with the text of the application', () => {
    render(
      <ColorPicker isDefaultOpen>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          theme={ColorPickerContentTheme}
          aria-label="Color of the button"
        >
          {null}
        </ColorPicker.Content>
      </ColorPicker>
    );

    expect(screen.getByRole('dialog')).toHaveAccessibleName(
      'Color of the button'
    );
  });

  it('renders any Content children in source order and focuses the HEX field inside Controls', () => {
    render(
      <ColorPicker isDefaultOpen>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <label>
            <input type="checkbox" /> Transparent
          </label>
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
            data-testid="controls"
          />
          <span>Applies to the chat button</span>
        </ColorPicker.Content>
      </ColorPicker>
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Transparent' });
    const controls = screen.getByTestId('controls');
    const note = screen.getByText('Applies to the chat button');
    const hex = screen.getByRole('textbox', { name: 'Color code' });

    expect(checkbox.compareDocumentPosition(controls)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(controls.compareDocumentPosition(note)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(controls).toContainElement(hex);
    expect(hex).toHaveFocus();
  });

  it('renders its own button that toggles the popup and does not submit the form', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );

    render(
      <form onSubmit={onSubmit}>
        <ColorPicker>
          <ColorPicker.Trigger>Color</ColorPicker.Trigger>
          <ColorPicker.Content
            aria-label="Accent color"
            theme={ColorPickerContentTheme}
          >
            <ColorPicker.Controls
              theme={ColorPickerControlsTheme}
              labels={LABELS}
            />
          </ColorPicker.Content>
        </ColorPicker>
        <button>Save</button>
      </form>
    );
    const button = screen.getByRole('button', { name: 'Color' });

    await user.click(button);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['no type', <input key="field" aria-label="Color" />, null],
    ['a type', <input key="field" type="text" aria-label="Color" />, 'text'],
  ])(
    'gives the behavior to a field with %s and keeps it so',
    async (_, child, type) => {
      const user = userEvent.setup();
      const ref = createRef<HTMLButtonElement>();

      render(
        <ColorPicker>
          <ColorPicker.Trigger asChild ref={ref} className="custom">
            {child}
          </ColorPicker.Trigger>
          <ColorPicker.Content
            aria-label="Accent color"
            theme={ColorPickerContentTheme}
          >
            <ColorPicker.Controls
              theme={ColorPickerControlsTheme}
              labels={LABELS}
            />
          </ColorPicker.Content>
        </ColorPicker>
      );
      const field = screen.getByRole('textbox', { name: 'Color' });

      expect(screen.queryByRole('button')).toBeNull();
      expect(field.getAttribute('type')).toBe(type);
      expect(ref.current).toBe(field);
      expect(field).toHaveClass('custom');
      await user.click(field);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    }
  );

  it('puts the theme of each part on its own element and updates it in an open popup', () => {
    const picker = (content: string, controls: string) => {
      const controlsTheme = {
        ...ColorPickerControlsTheme,
        '--crm-ui-kit-color-picker-controls-spacing': controls,
      };

      return (
        <ColorPicker isDefaultOpen>
          <ColorPicker.Trigger>Color</ColorPicker.Trigger>
          <ColorPicker.Controls
            theme={controlsTheme}
            labels={LABELS}
            data-testid="inline"
          />
          <ColorPicker.Content
            aria-label="Accent color"
            theme={{
              ...ColorPickerContentTheme,
              '--crm-ui-kit-color-picker-content-z-index': content,
            }}
          >
            <ColorPicker.Controls
              theme={controlsTheme}
              labels={LABELS}
              data-testid="popup"
            />
          </ColorPicker.Content>
        </ColorPicker>
      );
    };

    const values = () =>
      (
        [
          [screen.getByRole('dialog'), 'content-z-index'],
          [screen.getByTestId('popup'), 'controls-spacing'],
          [screen.getByTestId('inline'), 'controls-spacing'],
        ] as const
      ).map(([element, name]) =>
        getComputedStyle(element).getPropertyValue(
          `--crm-ui-kit-color-picker-${name}`
        )
      );
    const { rerender } = render(picker('1100', '12px'));

    expect(values()).toEqual(['1100', '12px', '12px']);
    rerender(picker('1200', '14px'));
    expect(values()).toEqual(['1200', '14px', '14px']);
  });

  it('preserves the child ref, respects cancelled clicks and requests controlled opening', async () => {
    const ref = createRef<HTMLButtonElement>();
    const onOpenChange = jest.fn();
    const user = userEvent.setup();
    const picker = (cancel: boolean) => (
      <ColorPicker isOpen={false} onOpenChange={onOpenChange}>
        <ColorPicker.Trigger asChild>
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
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const { rerender } = render(picker(true));
    const button = screen.getByRole('button', { name: 'Color' });

    expect(ref.current).toBe(button);
    await user.click(button);
    expect(onOpenChange).not.toHaveBeenCalled();
    rerender(picker(false));
    await user.click(button);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('normalizes committed HEX once and restores an invalid draft', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const field = getHex();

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
      <ColorPicker value="#404dd4" onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const field = getHex();

    await user.clear(field);
    await user.type(field, 'a1b2c3{Enter}');
    expect(onChange.mock.calls).toEqual([['#a1b2c3']]);
    expect(field).toHaveValue('404dd4');
  });

  it('keeps the popup open when the owner rejects closing', async () => {
    const user = userEvent.setup();
    const onOpenChange = jest.fn();

    render(
      <ColorPicker isOpen onOpenChange={onOpenChange}>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );

    await user.keyboard('{Escape}');
    expect(onOpenChange.mock.calls).toEqual([[false]]);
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
        <ColorPicker>
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker>
        <button type="submit">Save</button>
      </form>
    );
    const field = getHex();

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
            isOpen={isOpen}
            onOpenChange={(value) => setIsOpen(value)}
          >
            <ColorPicker.Trigger asChild>
              <button type="button">Color</button>
            </ColorPicker.Trigger>
            <ColorPicker.Content
              aria-label="Accent color"
              theme={ColorPickerContentTheme}
            >
              <ColorPicker.Controls
                theme={ColorPickerControlsTheme}
                labels={LABELS}
              />
            </ColorPicker.Content>
          </ColorPicker>
        </>
      );
    };

    const hexWrapper = () => getHex().closest('.hex');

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
          <ColorPicker isOpen={isOpen}>
            <ColorPicker.Trigger asChild>
              <button type="button">Color</button>
            </ColorPicker.Trigger>
            <ColorPicker.Content
              aria-label="Accent color"
              theme={ColorPickerContentTheme}
            >
              <ColorPicker.Controls
                theme={ColorPickerControlsTheme}
                labels={LABELS}
              />
            </ColorPicker.Content>
          </ColorPicker>
        </>
      );
    };

    render(<Owner />);
    await user.click(screen.getByRole('button', { name: 'Color' }));
    act(() => screen.getByRole('button', { name: 'Owner' }).focus());
    await user.keyboard('{Enter}');
    expect(getHex().closest('.hex')).not.toHaveClass('pointerFocus');
  });

  it('keeps the pointer focus when the owner opens later after a click', async () => {
    const user = userEvent.setup();
    const picker = (isOpen: boolean) => (
      <ColorPicker isOpen={isOpen}>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const { rerender } = render(picker(false));

    await user.click(screen.getByRole('button', { name: 'Color' }));
    rerender(picker(true));
    expect(getHex().closest('.hex')).toHaveClass('pointerFocus');
  });

  it('reports a color once when moves arrive before a render', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const range = getRange();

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
            <ColorPicker isDefaultOpen>
              <ColorPicker.Trigger asChild>
                <button type="button">Color</button>
              </ColorPicker.Trigger>
              <ColorPicker.Content
                aria-label="Accent color"
                theme={ColorPickerContentTheme}
              >
                <ColorPicker.Controls
                  theme={ColorPickerControlsTheme}
                  labels={LABELS}
                />
              </ColorPicker.Content>
            </ColorPicker>
          )}
        </>
      );
    };

    render(<Page />);
    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(getHex().closest('.hex')).toHaveClass('pointerFocus');
  });

  it('reports a color once while a rejecting owner keeps its value', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker value="#ff0000" onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const range = getRange();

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
      <ColorPicker value="#404dd4" onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const hex = getHex();
    const range = getRange();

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
      <ColorPicker>
        <ColorPicker.Trigger asChild>
          <input aria-label="Color" />
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );

    await user.click(screen.getByRole('textbox', { name: 'Color' }));
    expect(screen.getByRole('textbox', { name: 'Color' })).toHaveFocus();
    await user.tab();

    const hex = getHex();

    expect(hex).toHaveFocus();
    expect(hex.closest('.hex')).not.toHaveClass('pointerFocus');
  });

  it('keeps the draft and the pointer focus on a click on the prefix', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <ColorPicker onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const hex = getHex();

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
      <ColorPicker>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );

    await user.click(screen.getByText('#'));
    await waitFor(() => expect(getHex()).toHaveFocus());
    expect(getHex().closest('.hex')).toHaveClass('pointerFocus');
  });

  it('shows the keyboard focus again after a click focus is left', async () => {
    const user = userEvent.setup();

    render(
      <ColorPicker>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
        <button type="button">Next</button>
      </ColorPicker>
    );
    const hex = getHex();

    await user.click(hex);
    /**
     * Input focuses its field in the frame after mousedown. Tab within that
     * frame gets its focus taken back to HEX, so Shift+Tab leaves the field.
     */
    await act(() => new Promise(requestAnimationFrame));
    expect(hex.closest('.hex')).toHaveClass('pointerFocus');
    await user.tab();
    await user.tab({ shift: true });
    expect(hex).toHaveFocus();
    expect(hex.closest('.hex')).not.toHaveClass('pointerFocus');
  });

  it('keeps the focus of another child of the popup while the color changes', async () => {
    const user = userEvent.setup();

    render(
      <ColorPicker defaultValue="#ff0000">
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
          <input type="checkbox" aria-label="Default" />
        </ColorPicker.Content>
      </ColorPicker>
    );

    await user.click(screen.getByRole('button', { name: 'Color' }));
    expect(getHex()).toHaveFocus();
    await user.click(screen.getByRole('checkbox', { name: 'Default' }));

    const range = getRange();

    stubBox(range);
    firePointer(range, 'pointerDown', [0, 100]);
    firePointer(range, 'pointerUp', [0, 100]);
    expect(getHex()).toHaveValue('000000');
    expect(screen.getByRole('checkbox', { name: 'Default' })).toHaveFocus();
  });

  it('skips a pointer on a control without a size', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const range = getRange();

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
      <ColorPicker defaultValue="#0000ff" onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const range = getRange();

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
      <ColorPicker defaultValue="#ff0000" onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const hue = getHue();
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
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      );

      const Owner = () => {
        const [value, setValue] = useState('#0000ff');

        return (
          <ColorPicker value={value} onChange={(next) => setValue(next)}>
            {parts}
          </ColorPicker>
        );
      };

      render(
        mode === 'controlled' ? (
          <Owner />
        ) : (
          <ColorPicker defaultValue="#0000ff">{parts}</ColorPicker>
        )
      );
      const hex = getHex();
      const hueTop = () =>
        parseFloat((getHue().lastElementChild as HTMLElement).style.top);

      await user.clear(hex);
      await user.type(hex, '808080{Enter}');
      expect(hueTop()).toBeCloseTo(100 / 3);
      await user.clear(hex);
      await user.type(hex, '0000ff{Enter}');
      await user.clear(hex);
      await user.type(hex, '000000{Enter}');
      expect(hueTop()).toBeCloseTo(100 / 3);
      expect(getRange().firstElementChild).toHaveStyle({
        left: '100%',
        top: '100%',
      });
    }
  );

  it('retains hue and saturation when the owner passes gray and black', () => {
    const picker = (value: string) => (
      <ColorPicker value={value}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const { rerender } = render(picker('#0000ff'));
    const hueTop = () =>
      parseFloat((getHue().lastElementChild as HTMLElement).style.top);

    rerender(picker('#808080'));
    expect(hueTop()).toBeCloseTo(100 / 3);
    rerender(picker('#000000'));
    expect(hueTop()).toBeCloseTo(100 / 3);
    expect(getRange().firstElementChild).toHaveStyle({
      left: '0%',
      top: '100%',
    });
    rerender(picker('#0000ff'));
    rerender(picker('#000000'));
    expect(getRange().firstElementChild).toHaveStyle({
      left: '100%',
    });
  });

  it('keeps the owner coordinates when the owner returns to the mount color', () => {
    const picker = (value: string) => (
      <ColorPicker value={value}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const { rerender } = render(picker('#808080'));
    const hueTop = () =>
      parseFloat((getHue().lastElementChild as HTMLElement).style.top);

    rerender(picker('#0000ff'));
    rerender(picker('#808080'));
    expect(hueTop()).toBeCloseTo(100 / 3);
    rerender(picker('#808080'));
    expect(hueTop()).toBeCloseTo(100 / 3);
    rerender(picker('#000000'));
    rerender(picker('#0000ff'));
    rerender(picker('#000000'));
    expect(getRange().firstElementChild).toHaveStyle({
      left: '100%',
    });
  });

  it('moves the hue of the owner gray without onChange', () => {
    const onChange = jest.fn();
    const picker = (value: string) => (
      <ColorPicker value={value} onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const { rerender } = render(picker('#0000ff'));
    const hue = getHue();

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
        <ColorPicker value={value} onChange={onChange}>
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
            data-testid="first"
          />
        </ColorPicker>
        <ColorPicker defaultValue={defaultValue}>
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
            data-testid="second"
          />
        </ColorPicker>
      </>
    );
    const { rerender } = render(page('#ff0000', '#00ff00'));
    const first = within(screen.getByTestId('first')).getByRole('textbox');
    const second = within(screen.getByTestId('second')).getByRole('textbox');

    await user.clear(second);
    await user.type(second, '404dd4{Enter}');
    expect(second).toHaveValue('404dd4');
    expect(first).toHaveValue('ff0000');
    await user.clear(first);
    await user.type(first, 'abc');
    rerender(page('#00ffff', '#123456'));
    expect(first).toHaveValue('00ffff');
    expect(
      (getHue(screen.getByTestId('first')).lastElementChild as HTMLElement)
        .style.top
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
      <ColorPicker onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const hex = getHex();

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

  it('names the part rendered outside the root', () => {
    jest.spyOn(console, 'error').mockImplementation(jest.fn());

    expect(() =>
      render(
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      )
    ).toThrow(/`ColorPicker\.Controls`/);
  });

  it('ignores other buttons and pointers and starts again after a cancel', () => {
    const onChange = jest.fn();

    render(
      <ColorPicker defaultValue="#ff0000" onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const range = getRange();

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

  it('skips the Alt+ArrowDown opening the consumer prevents on Trigger', async () => {
    const user = userEvent.setup();
    let isPrevented = true;

    render(
      <ColorPicker>
        <ColorPicker.Trigger
          asChild
          onKeyDown={(event) => isPrevented && event.preventDefault()}
        >
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );

    act(() => screen.getByRole('button', { name: 'Color' }).focus());
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.queryByRole('dialog')).toBeNull();
    isPrevented = false;
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('keeps the mode it was mounted in and shows white for an invalid value', () => {
    const picker = (props: {
      value?: string;
      isOpen?: boolean;
      isDefaultOpen?: boolean;
    }) => (
      <ColorPicker {...props}>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const { rerender } = render(
      picker({ value: '#ff0000', isOpen: false, isDefaultOpen: true })
    );
    const hex = getHex();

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
      <ColorPicker defaultValue="#404dd4" onChange={onChange}>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const button = screen.getByRole('button', { name: 'Color' });

    await user.click(button);
    await user.clear(getHex());
    await user.type(getHex(), '00ff01');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
    await user.click(button);
    expect(getHex()).toHaveValue('404dd4');
  });

  it('opens on Alt+ArrowDown and keeps an editable trigger open on a click', async () => {
    const user = userEvent.setup();

    render(
      <ColorPicker>
        <ColorPicker.Trigger asChild>
          <input aria-label="Color" />
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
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

  it('closes on Escape in an editable trigger and keeps its focus and text', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const onOpenChange = jest.fn();

    render(
      <ColorPicker onChange={onChange} onOpenChange={onOpenChange}>
        <ColorPicker.Trigger asChild>
          <input aria-label="Color" defaultValue="Accent" />
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const field = screen.getByRole('textbox', { name: 'Color' });

    await user.click(field);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(field).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(field).toHaveFocus();
    expect(field).toHaveValue('Accent');
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps the popup open on Escape the consumer prevents on an editable trigger', async () => {
    const user = userEvent.setup();
    let isPrevented = true;

    render(
      <ColorPicker>
        <ColorPicker.Trigger
          asChild
          onKeyDown={(event) => isPrevented && event.preventDefault()}
        >
          <input aria-label="Color" />
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );

    await user.click(screen.getByRole('textbox', { name: 'Color' }));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    isPrevented = false;
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('keeps the popup open on Escape in a button trigger, as Select does', async () => {
    const user = userEvent.setup();

    render(
      <ColorPicker>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );
    const button = screen.getByRole('button', { name: 'Color' });

    await user.click(button);
    act(() => button.focus());
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    act(() => getHex().focus());
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('leaves Escape to the page when the popup of an editable trigger is closed', async () => {
    const user = userEvent.setup();
    const onPageKeyDown = jest.fn(
      (event: KeyboardEvent) => event.defaultPrevented
    );

    render(
      <ColorPicker>
        <ColorPicker.Trigger asChild>
          <input aria-label="Color" />
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );
    document.addEventListener('keydown', onPageKeyDown);

    await user.click(screen.getByRole('textbox', { name: 'Color' }));
    await user.keyboard('{Escape}');
    await user.keyboard('{Escape}');
    document.removeEventListener('keydown', onPageKeyDown);
    expect(onPageKeyDown).toHaveBeenCalledTimes(2);
    expect(onPageKeyDown).toHaveNthReturnedWith(1, true);
    expect(onPageKeyDown).toHaveNthReturnedWith(2, false);
  });

  it('links the trigger to the popup by its id', async () => {
    const user = userEvent.setup();
    const page = (id?: string) => (
      <ColorPicker>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
          id={id}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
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
      <ColorPicker onChange={onChange}>
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
    );
    const hex = getHex();

    await user.clear(hex);
    await user.type(hex, 'a1b2c3');
    fireEvent.keyDown(hex, { key: 'Enter', isComposing: true });
    /**
     * Safari confirms a composition with keyCode 229 and isComposing false.
     */
    fireEvent.keyDown(hex, { key: 'Enter', keyCode: 229 });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(hex, { key: 'Enter' });
    expect(onChange.mock.calls).toEqual([['#a1b2c3']]);
    unmount();
    render(
      <ColorPicker>
        <ColorPicker.Trigger asChild>
          <input aria-label="Color" />
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
    );

    const field = screen.getByRole('textbox', { name: 'Color' });

    fireEvent.keyDown(field, {
      key: 'ArrowDown',
      altKey: true,
      isComposing: true,
    });
    fireEvent.keyDown(field, { key: 'ArrowDown', altKey: true, keyCode: 229 });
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
      <ColorPicker>
        <ColorPicker.Trigger asChild>
          <button type="button">Color</button>
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>,
      { container: doc.body.appendChild(doc.createElement('div')) }
    );

    await user.click(within(doc.body).getByRole('button', { name: 'Color' }));
    expect(
      within(doc.body)
        .getByRole('textbox', { name: 'Color code' })
        .closest('.hex')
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
