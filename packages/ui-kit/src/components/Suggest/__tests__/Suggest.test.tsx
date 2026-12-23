import '@ui-kit/tests/unit/resizeObserver';

import React, { type ReactNode, StrictMode, useState } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReactDOM from 'react-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { InlineInputPrimaryTheme } from '@ui-kit/components/InlineInput';
import { InputLightTheme } from '@ui-kit/components/Input';
import { Popup } from '@ui-kit/components/Popup';

import {
  Suggest,
  type SuggestFilter,
  type SuggestItem,
  type SuggestListProps,
  SuggestPrimaryTheme,
  type SuggestProps,
} from '..';

import '@testing-library/jest-dom';

const NORTHWIND: SuggestItem = { value: 1, option: 'Northwind Traders' };
const BLUE_HARBOR: SuggestItem = { value: 2, option: 'Blue Harbor' };
const NOVA: SuggestItem = { value: 3, option: 'Nova Logistics' };
const HARBOR: SuggestItem = { value: 4, option: 'Harbor & Sons' };

const ITEMS = [NORTHWIND, BLUE_HARBOR, NOVA, HARBOR];

const renderItems = (items: SuggestItem[]) =>
  items.map((item) => <Suggest.Item key={item.value} item={item} />);

interface TreeProps {
  /**
   * Props of the root.
   */
  root?: Partial<SuggestProps>;
  /**
   * Props of the field.
   */
  field?: Partial<React.ComponentProps<typeof Suggest.Input>>;
  /**
   * Props of the list.
   */
  list?: Partial<SuggestListProps>;
  /**
   * Content of the list.
   */
  children?: ReactNode;
}

const Tree = ({ root, field, list, children }: TreeProps) => (
  <Suggest {...({ theme: SuggestPrimaryTheme, ...root } as SuggestProps)}>
    <Suggest.Input
      theme={InputLightTheme}
      aria-label="Company"
      placeholder="Company"
      {...field}
    />
    <Suggest.List {...list}>{children ?? renderItems(ITEMS)}</Suggest.List>
  </Suggest>
);

const renderSuggest = (props: TreeProps = {}) => {
  const onChange = jest.fn();
  const onInputValueChange = jest.fn();
  const getTree = ({ root, ...rest }: TreeProps) => (
    <>
      <Tree {...rest} root={{ onChange, onInputValueChange, ...root }} />
      <button type="button">Next</button>
    </>
  );
  const view = render(getTree(props));

  return {
    onChange,
    onInputValueChange,
    update: (next: TreeProps) => view.rerender(getTree(next)),
  };
};

const getField = () => screen.getByRole<HTMLInputElement>('combobox');

const getOptions = () =>
  screen.queryAllByRole('option').map(({ textContent }) => textContent);

/**
 * Text of the option that the field points to.
 */
const getHighlighted = () => {
  const id = getField().getAttribute('aria-activedescendant');

  return id ? document.getElementById(id)?.textContent : undefined;
};

const getCompletionNode = () =>
  document.querySelector('span[aria-hidden="true"]');

const getCompletion = () =>
  getCompletionNode()?.firstChild?.lastChild?.textContent;

const getFieldRoot = () => getField().closest('.field');

const waitForFrame = () =>
  act(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      })
  );

/**
 * Selects the text with the mouse and releases the button outside the field.
 * `Input` focuses itself in the frame after a press.
 */
const dragOutOfField = async () => {
  fireEvent.pointerDown(getField());
  fireEvent.mouseDown(getField());
  await waitForFrame();
  fireEvent.mouseUp(document.body);
  fireEvent.click(document.body, { detail: 1 });
};

const notifyResize = () => {
  const observers = jest.mocked(ResizeObserver).mock.calls;

  observers.forEach(([notify]) => notify([], {} as ResizeObserver));
};

const FieldWrapper = ({ children }: { children: ReactNode }) => (
  <Suggest theme={SuggestPrimaryTheme}>{children}</Suggest>
);

const focusOnMount = (input: HTMLInputElement | null) => input?.focus();

const OpenWrapper = ({ children }: { children: ReactNode }) => (
  <Suggest theme={SuggestPrimaryTheme}>
    <Suggest.Input
      ref={focusOnMount}
      theme={InputLightTheme}
      aria-label="Company"
    />
    {children}
  </Suggest>
);

const OpenListWrapper = ({ children }: { children: ReactNode }) => (
  <OpenWrapper>
    <Suggest.List>{children}</Suggest.List>
  </OpenWrapper>
);

describe('Suggest', () => {
  it('should be defined', () => {
    expect(Suggest).toBeDefined();
    expect(Suggest.displayName).toBe('Suggest');
    expect(Suggest.Input).toBeDefined();
    expect(Suggest.InlineInput).toBeDefined();
    expect(Suggest.List).toBeDefined();
    expect(Suggest.Group).toBeDefined();
    expect(Suggest.Item).toBeDefined();
    expect(Suggest.Empty).toBeDefined();
    expect(Suggest.Error).toBeDefined();
  });

  itFollowsComponentContract({
    component: Suggest.Input,
    displayName: 'Suggest.Input',
    props: { 'theme': InputLightTheme, 'aria-label': 'Company' },
    wrapper: FieldWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.InlineInput,
    displayName: 'Suggest.InlineInput',
    props: { 'theme': InlineInputPrimaryTheme, 'aria-label': 'Company' },
    wrapper: FieldWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.List,
    displayName: 'Suggest.List',
    props: { children: renderItems(ITEMS) },
    wrapper: OpenWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Group,
    displayName: 'Suggest.Group',
    props: { title: 'Clients', children: renderItems(ITEMS) },
    wrapper: OpenListWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Item,
    displayName: 'Suggest.Item',
    props: { item: NOVA },
    wrapper: OpenListWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Empty,
    displayName: 'Suggest.Empty',
    props: { children: 'Nothing found' },
    wrapper: OpenListWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Error,
    displayName: 'Suggest.Error',
    props: { children: 'Failed' },
    wrapper: OpenListWrapper,
  });
});

describe('Suggest parts outside their parents', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should name the part that is used outside Suggest', () => {
    expect(() =>
      render(<Suggest.Input theme={InputLightTheme} aria-label="Company" />)
    ).toThrow('`Suggest.Input` must be used within `Suggest`');
  });

  it('should name the option and the group outside the list', () => {
    expect(() => render(<Suggest.Item item={NOVA} />)).toThrow(
      '`Suggest.Item` must be a direct child of `Suggest.List`'
    );
    expect(() =>
      render(<Suggest.Group title="Clients">{[]}</Suggest.Group>)
    ).toThrow('`Suggest.Group` must be a direct child of `Suggest.List`');
  });
});

describe('Suggest opening', () => {
  it('should open with all options on focus and highlight the first one', async () => {
    renderSuggest();

    expect(getField()).toHaveAttribute('aria-expanded', 'false');
    expect(getOptions()).toEqual([]);

    await userEvent.tab();

    expect(getField()).toHaveAttribute('aria-expanded', 'true');
    expect(getOptions()).toEqual(ITEMS.map(({ option }) => option));
    expect(getHighlighted()).toBe('Northwind Traders');
  });

  it('should open on a focus from the code', () => {
    renderSuggest();

    act(() => getField().focus());

    expect(getOptions()).toHaveLength(4);
  });

  it('should show all options and highlight the selected one', async () => {
    renderSuggest({ root: { value: NOVA } });

    await userEvent.tab();

    expect(getField()).toHaveValue('Nova Logistics');
    expect(getOptions()).toHaveLength(4);
    expect(getHighlighted()).toBe('Nova Logistics');
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent(
      'Nova Logistics'
    );
  });

  it('should stay closed until the query is long enough', async () => {
    renderSuggest({ root: { minQueryLength: 3 } });

    await userEvent.type(getField(), 'no');
    expect(getOptions()).toEqual([]);

    await userEvent.type(getField(), 'r');
    expect(getOptions()).toEqual(['Northwind Traders']);
  });

  it('should not open on a return to the window of the browser', () => {
    renderSuggest();

    const field = getField();

    act(() => field.focus());
    fireEvent.keyDown(field, { key: 'Escape' });
    expect(getOptions()).toEqual([]);

    /**
     * The window loses the focus, and the field stays the active element.
     */
    fireEvent.blur(field);
    fireEvent.focus(field);
    expect(getOptions()).toEqual([]);

    fireEvent.click(field);
    expect(getOptions()).toHaveLength(4);
  });

  it.each([{ isDisabled: true }, { isReadonly: true }])(
    'should not open with %p',
    async (field) => {
      renderSuggest({ field });

      await userEvent.click(getField());
      fireEvent.keyDown(getField(), { key: 'ArrowDown' });

      expect(getOptions()).toEqual([]);
    }
  );

  it('should close when the field gets disabled', async () => {
    const { update, onChange } = renderSuggest({ root: { value: NOVA } });

    await userEvent.type(getField(), ' x{Backspace}');
    expect(getOptions()).toHaveLength(1);

    update({ root: { value: NOVA }, field: { isDisabled: true } });
    expect(getOptions()).toEqual([]);

    update({ root: { value: NOVA } });
    expect(getOptions()).toEqual([]);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('Suggest selection', () => {
  it('should select on a click, keep the focus and close', async () => {
    const { onChange, onInputValueChange } = renderSuggest();

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Blue Harbor'));

    expect(onChange.mock.calls).toEqual([[BLUE_HARBOR]]);
    expect(onInputValueChange.mock.calls).toEqual([['Blue Harbor']]);
    expect(getField()).toHaveValue('Blue Harbor');
    expect(getField()).toHaveFocus();
    expect(getOptions()).toEqual([]);

    await userEvent.click(getField());
    expect(getOptions()).toHaveLength(4);
  });

  it('should go through the options in a circle and select with Enter', async () => {
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );
    const onChange = jest.fn();

    render(
      <form onSubmit={onSubmit}>
        <Tree root={{ onChange }} />
      </form>
    );

    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    expect(getHighlighted()).toBe('Harbor & Sons');

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(getHighlighted()).toBe('Blue Harbor');

    await userEvent.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([[BLUE_HARBOR]]);
    expect(onSubmit).not.toHaveBeenCalled();

    /**
     * The list is closed: Enter belongs to the form.
     */
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should highlight the option under the mouse', async () => {
    renderSuggest();

    await userEvent.tab();
    await userEvent.hover(screen.getByText('Nova Logistics'));

    expect(getHighlighted()).toBe('Nova Logistics');
  });

  it('should show the whole text of an option in the tooltip', async () => {
    renderSuggest({
      children: renderItems([
        NOVA,
        { value: 'a', option: <b>A1</b>, title: 'Anna Smith' },
      ]),
    });

    await userEvent.tab();

    expect(screen.getByTitle('Nova Logistics')).toHaveRole('option');
    expect(screen.getByTitle('Anna Smith')).toHaveTextContent('A1');
  });

  it('should keep a highlighted option when the list gets shorter', async () => {
    const { update, onChange } = renderSuggest();

    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    update({ children: renderItems([NORTHWIND, BLUE_HARBOR]) });
    expect(getHighlighted()).toBe('Blue Harbor');

    await userEvent.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([[BLUE_HARBOR]]);
  });

  it('should not report the same text', async () => {
    const { onInputValueChange, onChange } = renderSuggest({
      root: { value: NOVA },
    });

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([[NOVA]]);

    await userEvent.keyboard('{ArrowDown}{Escape}');
    expect(getOptions()).toEqual([]);
    expect(onInputValueChange).not.toHaveBeenCalled();
  });

  it('should show the title of an element option in the field', async () => {
    const item: SuggestItem = {
      value: 'a',
      option: <b>A1</b>,
      title: 'Anna Smith',
    };
    const { onChange } = renderSuggest({ children: renderItems([item]) });

    await userEvent.type(getField(), 'smith');
    await userEvent.click(screen.getByText('A1'));

    expect(getField()).toHaveValue('Anna Smith');
    expect(onChange).toHaveBeenCalledWith(item);
  });

  it.each([0, ''])('should select the value %p', async (value) => {
    const item: SuggestItem = { value, option: 'Zero' };

    renderSuggest({
      root: { value: item },
      children: renderItems([NOVA, item]),
    });

    await userEvent.tab();

    expect(screen.getByRole('option', { selected: true })).toHaveTextContent(
      'Zero'
    );
  });

  it('should not select an Enter of an input method', async () => {
    const { onChange } = renderSuggest();

    await userEvent.tab();
    fireEvent.keyDown(getField(), { key: 'Enter', isComposing: true });
    fireEvent.keyDown(getField(), { key: 'Enter', keyCode: 229 });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.keyDown(getField(), { key: 'Enter' });
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('Suggest text that is not selected', () => {
  it('should leave the text and select nothing, once', async () => {
    const { onChange } = renderSuggest({ root: { defaultValue: NOVA } });

    await userEvent.click(getField());
    await userEvent.keyboard('{Backspace}{Backspace}');
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.tab();

    expect(onChange.mock.calls).toEqual([[null]]);
    expect(getField()).toHaveValue('Nova Logisti');
    expect(getOptions()).toEqual([]);

    await userEvent.tab({ shift: true });
    expect(getOptions()).toEqual(['Nova Logistics']);

    await userEvent.tab();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should bring the text back when the consumer keeps the value', async () => {
    const { onChange, onInputValueChange } = renderSuggest({
      root: { value: NOVA },
    });

    await userEvent.type(getField(), ' x');
    await userEvent.tab();

    expect(onChange.mock.calls).toEqual([[null]]);
    expect(getField()).toHaveValue('Nova Logistics');
    expect(onInputValueChange).toHaveBeenLastCalledWith('Nova Logistics');
  });

  it('should not report an edit that ends with the same text', async () => {
    const { onChange } = renderSuggest({ root: { value: NOVA } });

    await userEvent.type(getField(), 'x{Backspace}');
    await userEvent.tab();

    expect(onChange).not.toHaveBeenCalled();
  });

  it('should select nothing when the field is cleared', async () => {
    const { onChange } = renderSuggest({ root: { defaultValue: NOVA } });

    await userEvent.clear(getField());
    await userEvent.tab();

    expect(onChange.mock.calls).toEqual([[null]]);
    expect(getField()).toHaveValue('');
  });

  it('should report null before the form gets Enter', async () => {
    const calls: unknown[] = [];

    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          calls.push('submit');
        }}
      >
        <Tree
          root={{
            defaultValue: NOVA,
            onChange: (item) => calls.push(item),
          }}
        />
      </form>
    );

    await userEvent.type(getField(), ' zzz{Enter}');

    expect(calls).toEqual([null, 'submit']);
  });

  it('should report null before the form gets Shift+Enter', async () => {
    const { onChange } = renderSuggest({ root: { defaultValue: NOVA } });

    await userEvent.type(getField(), 'zzz');

    expect(
      fireEvent.keyDown(getField(), { key: 'Enter', shiftKey: true })
    ).toBe(true);
    expect(onChange.mock.calls).toEqual([[null]]);
  });

  it('should not send the form with a held Enter that has selected an option', async () => {
    const { onChange } = renderSuggest();

    await userEvent.click(getField());

    expect(fireEvent.keyDown(getField(), { key: 'Enter' })).toBe(false);
    expect(fireEvent.keyDown(getField(), { key: 'Enter', repeat: true })).toBe(
      false
    );
    expect(onChange.mock.calls).toEqual([[NORTHWIND]]);
  });

  it('should report nothing when the user passes the field without an edit', async () => {
    const { onChange, update } = renderSuggest({
      root: { value: NOVA, inputValue: 'Nova' },
    });

    await userEvent.click(getField());
    expect(getOptions()).toEqual(['Nova Logistics']);

    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();

    /**
     * An edit is reported once, the next pass is not an edit.
     */
    await userEvent.type(getField(), 'x');
    await userEvent.tab();
    expect(onChange.mock.calls).toEqual([[null]]);

    update({ root: { value: NOVA, inputValue: 'Nova' } });
    await userEvent.click(getField());
    await userEvent.tab();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should bring the text of the selected option back on Escape', async () => {
    const { onChange, onInputValueChange } = renderSuggest({
      root: { value: NOVA },
    });

    await userEvent.type(getField(), '{Backspace}');
    onInputValueChange.mockClear();
    await userEvent.keyboard('{Escape}');

    expect(getField()).toHaveValue('Nova Logistics');
    expect(onInputValueChange.mock.calls).toEqual([['Nova Logistics']]);
    expect(getOptions()).toEqual([]);

    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should clear the field on Escape when nothing is selected', async () => {
    renderSuggest();

    await userEvent.type(getField(), 'nor{Escape}');

    expect(getField()).toHaveValue('');
  });
});

describe('Suggest Escape and clicks outside', () => {
  it('should mark a handled Escape and leave it to the page otherwise', () => {
    renderSuggest();

    act(() => getField().focus());

    /**
     * `fireEvent` returns false when the event is prevented.
     */
    expect(fireEvent.keyDown(getField(), { key: 'Escape' })).toBe(false);
    expect(getOptions()).toEqual([]);
    expect(fireEvent.keyDown(getField(), { key: 'Escape' })).toBe(true);
  });

  it('should skip a key that the consumer has handled', async () => {
    const onKeyDown = jest.fn((event: React.KeyboardEvent) =>
      event.preventDefault()
    );

    renderSuggest({ field: { onKeyDown } });

    await userEvent.tab();
    await userEvent.keyboard('{Escape}');

    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(getOptions()).toHaveLength(4);
  });

  it('should close on a click outside and stay open on its own parts', async () => {
    renderSuggest({
      children: (
        <Suggest.Group title="Clients">{renderItems(ITEMS)}</Suggest.Group>
      ),
    });

    await userEvent.click(getField());
    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Clients'));
    expect(getOptions()).toHaveLength(4);
    expect(getField()).toHaveFocus();

    await userEvent.click(document.body);
    expect(getOptions()).toEqual([]);
  });

  it('should close on a press on a button that leaves the focus in the field', async () => {
    const onChange = jest.fn();

    render(
      <>
        <Tree root={{ defaultValue: NOVA, onChange }} />
        <button type="button" onMouseDown={(event) => event.preventDefault()}>
          Bold
        </button>
      </>
    );

    await userEvent.type(getField(), '{Backspace}');
    await userEvent.click(screen.getByText('Bold'));

    expect(getField()).toHaveFocus();
    expect(getOptions()).toEqual([]);
    expect(onChange.mock.calls).toEqual([[null]]);
  });

  it('should end the edit on such a button when no option matches', async () => {
    const onChange = jest.fn();
    const handleClick = jest.fn(() => onChange('click'));

    render(
      <>
        <Tree root={{ defaultValue: NOVA, onChange }} />
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={handleClick}
        >
          Save
        </button>
      </>
    );

    await userEvent.type(getField(), 'zzz');
    expect(getOptions()).toEqual([]);

    await userEvent.click(screen.getByText('Save'));
    expect(onChange.mock.calls).toEqual([[null], ['click']]);
  });

  it.each([
    ['an open list', 'no'],
    ['a closed list', 'zzz'],
  ])(
    'should go on with the edit when a selection of the text ends outside, %s',
    async (_, text) => {
      const { onChange } = renderSuggest({ root: { defaultValue: NOVA } });

      await userEvent.clear(getField());
      await userEvent.type(getField(), text);

      const options = getOptions();

      await dragOutOfField();

      expect(getOptions()).toEqual(options);
      expect(getField()).toHaveValue(text);
      expect(onChange).not.toHaveBeenCalled();

      /**
       * The next click outside is an ordinary one.
       */
      await userEvent.click(document.body);
      expect(getOptions()).toEqual([]);
      expect(onChange.mock.calls).toEqual([[null]]);
    }
  );

  it.each([
    ['Suggest.Input', Suggest.Input, InputLightTheme],
    ['Suggest.InlineInput', Suggest.InlineInput, InlineInputPrimaryTheme],
  ])(
    'should go on with the edit on a press on the icon of %s',
    async (_, Field, theme) => {
      const onChange = jest.fn();

      render(
        <div tabIndex={-1}>
          <Suggest
            theme={SuggestPrimaryTheme}
            defaultValue={NOVA}
            onChange={onChange}
          >
            <Field
              theme={theme as never}
              aria-label="Company"
              after={<i>icon</i>}
            />
            <Suggest.List>{renderItems(ITEMS)}</Suggest.List>
          </Suggest>
        </div>
      );

      await userEvent.clear(getField());
      await userEvent.type(getField(), 'no');
      await userEvent.click(screen.getByText('icon'));

      expect(getField()).toHaveFocus();
      expect(getOptions()).toEqual(['Northwind Traders', 'Nova Logistics']);
      expect(onChange).not.toHaveBeenCalled();
    }
  );

  it('should close on Tab before the browser looks for the next control', async () => {
    renderSuggest();

    await userEvent.click(getField());
    fireEvent.keyDown(getField(), { key: 'Tab' });

    expect(getOptions()).toEqual([]);
  });

  it('should not stop at a control inside an option', async () => {
    renderSuggest({
      children: (
        <Suggest.Item
          item={{
            value: 1,
            title: 'Nova',
            option: (
              <span>
                Nova <button type="button">Remove</button>
              </span>
            ),
          }}
        />
      ),
    });

    await userEvent.click(getField());
    await userEvent.tab();

    expect(getOptions()).toEqual([]);
    expect(screen.getByText('Next')).toHaveFocus();
  });

  it('should stay closed with the native readOnly', async () => {
    renderSuggest({ field: { readOnly: true } });

    await userEvent.click(getField());

    expect(getOptions()).toEqual([]);
  });

  it('should follow the native readOnly when both props are passed', async () => {
    renderSuggest({ field: { isReadonly: true, readOnly: false } });

    await userEvent.type(getField(), 'nova{Enter}');

    expect(getField()).toHaveValue('Nova Logistics');
  });

  it('should take the focus to a button inside the field', async () => {
    const onClear = jest.fn();

    renderSuggest({
      field: {
        after: (
          <button type="button" onClick={onClear}>
            Clear
          </button>
        ),
      },
    });

    await userEvent.tab();
    await userEvent.click(screen.getByText('Clear'));

    expect(screen.getByText('Clear')).toHaveFocus();
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('should not take a click from the code for a part of a press', async () => {
    renderSuggest();

    await userEvent.click(getField());
    fireEvent.pointerDown(getField());
    fireEvent.click(screen.getByText('Next'), { detail: 0 });

    expect(getOptions()).toEqual([]);
  });

  it('should respect preventDefault of a click and of leaving the field', async () => {
    const { onChange } = renderSuggest({
      root: { value: NOVA },
      field: {
        onFocus: (event) => event.preventDefault(),
        onClick: (event) => event.preventDefault(),
        onBlur: (event) => event.preventDefault(),
      },
    });

    await userEvent.click(getField());
    expect(getOptions()).toEqual([]);

    await userEvent.keyboard('{Backspace}');
    expect(getOptions()).toHaveLength(1);

    act(() => screen.getByText('Next').focus());
    expect(getOptions()).toHaveLength(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should run the handlers of an option and respect preventDefault', async () => {
    const onClick = jest.fn((event: React.MouseEvent) =>
      event.preventDefault()
    );
    const onMouseMove = jest.fn((event: React.MouseEvent) =>
      event.preventDefault()
    );

    const { onChange } = renderSuggest({
      children: [
        ...renderItems([NORTHWIND]),
        <Suggest.Item
          key="nova"
          item={NOVA}
          onClick={onClick}
          onMouseMove={onMouseMove}
        />,
      ],
    });

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Nova Logistics'));

    expect(onMouseMove).toHaveBeenCalled();
    expect(getHighlighted()).toBe('Northwind Traders');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(getOptions()).toHaveLength(2);
  });

  it('should run the handlers of the list next to its own ones', async () => {
    const list = {
      onMouseDown: jest.fn(),
      onKeyDown: jest.fn(),
      onFocus: jest.fn(),
      onBlur: jest.fn(),
    };

    renderSuggest({
      list,
      children: (
        <Suggest.Error>
          Failed <button type="button">Try again</button>
        </Suggest.Error>
      ),
    });

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Failed'));
    expect(list.onMouseDown).toHaveBeenCalledTimes(1);
    expect(getField()).toHaveFocus();

    await userEvent.tab();
    expect(list.onFocus).toHaveBeenCalledTimes(1);

    await userEvent.tab();
    expect(list.onKeyDown).toHaveBeenCalled();
    expect(list.onBlur).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Try again')).not.toBeInTheDocument();
  });

  it('should take the focus to any control of a state row', async () => {
    renderSuggest({
      children: (
        <Suggest.Error>
          Failed{' '}
          <span role="button" tabIndex={0}>
            Try again
          </span>
        </Suggest.Error>
      ),
    });

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Try again'));

    expect(screen.getByText('Try again')).toHaveFocus();
  });

  it('should close after a click on a button inside an option', async () => {
    const { onChange } = renderSuggest({
      children: (
        <Suggest.Item
          item={{
            value: 1,
            title: 'Nova',
            option: <button type="button">Pick Nova</button>,
          }}
        />
      ),
    });

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Pick Nova'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(getField()).toHaveFocus();
    expect(getOptions()).toEqual([]);
  });

  it('should run the handlers of the consumer and respect preventDefault', async () => {
    const onFocus = jest.fn((event: React.FocusEvent) =>
      event.preventDefault()
    );
    const onClick = jest.fn();
    const onBlur = jest.fn();

    renderSuggest({ field: { onFocus, onClick, onBlur } });

    await userEvent.tab();
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(getOptions()).toEqual([]);

    await userEvent.click(getField());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(getOptions()).toHaveLength(4);

    await userEvent.tab();
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(getOptions()).toEqual([]);
  });
});

describe('Suggest inside another Popup', () => {
  const Nested = (props: TreeProps) => {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [isOpen, setIsOpen] = useState(true);

    return (
      <>
        <button ref={setAnchor} type="button">
          Trigger
        </button>
        <p>Outside</p>
        <Popup
          anchor={anchor}
          isOpen={isOpen}
          onRequestClose={() => setIsOpen(false)}
        >
          <div data-testid="outer">
            <Tree {...props} />
            <p>Inside</p>
          </div>
        </Popup>
      </>
    );
  };

  const queryOuter = () => screen.queryByTestId('outer');

  it('should close only the list on a click outside', async () => {
    render(<Nested />);

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Outside'));
    expect(getOptions()).toEqual([]);
    expect(queryOuter()).toBeInTheDocument();

    await userEvent.click(screen.getByText('Outside'));
    expect(queryOuter()).not.toBeInTheDocument();
  });

  it.each(['mouseup', 'dragend', 'pointercancel'])(
    'should leave the next click to the popup after a press that ends with %s and no click',
    async (name) => {
      render(<Nested />);

      await userEvent.click(getField());
      await userEvent.pointer({
        keys: '[MouseLeft>]',
        target: screen.getByText('Outside'),
      });
      expect(getOptions()).toEqual([]);

      jest.useFakeTimers();
      fireEvent(document.body, new Event(name, { bubbles: true }));
      act(() => jest.runAllTimers());
      jest.useRealTimers();

      fireEvent.click(screen.getByText('Outside'), { detail: 1 });
      expect(queryOuter()).not.toBeInTheDocument();
    }
  );

  it('should leave a click to the popup after Tab has closed the list', async () => {
    render(<Nested />);

    await userEvent.click(getField());
    await userEvent.tab();
    expect(getOptions()).toEqual([]);

    await userEvent.click(screen.getByText('Outside'));
    expect(queryOuter()).not.toBeInTheDocument();
  });

  it('should leave a click to the popup when the list has nothing to show', async () => {
    render(<Nested root={{ defaultInputValue: 'zzz' }} />);

    await userEvent.click(getField());
    await userEvent.tab();
    expect(getOptions()).toEqual([]);

    await userEvent.click(screen.getByText('Outside'));
    expect(queryOuter()).not.toBeInTheDocument();
  });

  it('should leave a click to the popup in StrictMode', async () => {
    render(
      <StrictMode>
        <Nested />
      </StrictMode>
    );

    await userEvent.click(getField());
    await userEvent.tab();
    await userEvent.click(screen.getByText('Outside'));

    expect(queryOuter()).not.toBeInTheDocument();
  });
});

describe('Suggest search', () => {
  it.each([
    ['no', ['Northwind Traders', 'Nova Logistics']],
    ['ARBO', ['Blue Harbor', 'Harbor & Sons']],
    ['harbor blue', ['Blue Harbor']],
    ['  nova ', ['Nova Logistics']],
    ['( [ \\ *', []],
  ])('should find the options for %p', async (query, expected) => {
    renderSuggest();

    fireEvent.focus(getField());
    fireEvent.change(getField(), { target: { value: query } });

    expect(getOptions()).toEqual(expected);
  });

  it.each([
    ['harbor blue', undefined, 'Blue Harbor'],
    ['kharbor', () => (item: SuggestItem) => item === HARBOR, 'Harbor & Sons'],
  ])(
    'should neither mark nor complete %p, which is not in the text',
    async (query, filter, expected) => {
      renderSuggest({
        root: {
          filter,
          isHighlightEnabled: true,
          isAutocompleteEnabled: true,
        },
      });

      await userEvent.type(getField(), query);

      expect(getOptions()).toEqual([expected]);
      expect(document.querySelector('mark')).not.toBeInTheDocument();
      expect(getCompletion()).toBeUndefined();
    }
  );

  it('should use the filter of the consumer without a pause', async () => {
    const check = jest.fn((item: SuggestItem) => item.value === 4);
    const filter: SuggestFilter = jest.fn(() => check);
    const onSearch = jest.fn();

    renderSuggest({ root: { filter, onSearch, searchDelay: 10000 } });

    await userEvent.type(getField(), ' q ');

    expect(getOptions()).toEqual(['Harbor & Sons']);
    expect(filter).toHaveBeenLastCalledWith('q');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should stay closed with no match and show Suggest.Empty when it is there', async () => {
    const { update } = renderSuggest();

    await userEvent.type(getField(), 'zzz');
    expect(getField()).toHaveAttribute('aria-expanded', 'false');

    update({
      children: [
        ...renderItems(ITEMS),
        <Suggest.Empty key="empty">Nothing found</Suggest.Empty>,
      ],
    });

    expect(screen.getByRole('status')).toHaveTextContent('Nothing found');

    /**
     * A state row is not a list of options.
     */
    expect(getField()).toHaveAttribute('aria-expanded', 'false');
    expect(getField()).not.toHaveAttribute('aria-controls');
  });

  it('should hide the group without a match together with its title', async () => {
    renderSuggest({
      children: [
        <Suggest.Group key="a" title="Clients">
          {renderItems([NORTHWIND, BLUE_HARBOR])}
        </Suggest.Group>,
        <Suggest.Group key="b" title="Partners">
          {renderItems([NOVA])}
        </Suggest.Group>,
      ],
    });

    await userEvent.type(getField(), 'nova');

    expect(screen.queryByText('Clients')).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Partners' })).getAllByRole(
        'option'
      )
    ).toHaveLength(1);
  });

  it('should highlight the first option of a new query', async () => {
    renderSuggest();

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}n');

    expect(getHighlighted()).toBe('Northwind Traders');
  });
});

describe('Suggest highlight and autocomplete', () => {
  it('should mark the first literal match only when it is enabled', async () => {
    const { update } = renderSuggest();

    await userEvent.type(getField(), 'harbor');
    expect(document.querySelector('mark')).not.toBeInTheDocument();

    update({ root: { isHighlightEnabled: true } });
    expect(
      [...document.querySelectorAll('mark')].map((mark) => mark.textContent)
    ).toEqual(['Harbor', 'Harbor']);
    expect(getOptions()).toEqual(['Blue Harbor', 'Harbor & Sons']);
  });

  it('should mark the signs of a regular expression as they are', async () => {
    renderSuggest({
      root: { isHighlightEnabled: true },
      children: renderItems([{ value: 1, option: 'Harbor (UK) + Sons' }]),
    });

    await userEvent.type(getField(), '(uk) +');

    expect(document.querySelector('mark')).toHaveTextContent('(UK) +');
  });

  it('should complete the text that starts the highlighted option', async () => {
    renderSuggest({ root: { isAutocompleteEnabled: true } });

    expect(getField()).toHaveAttribute('aria-autocomplete', 'both');
    expect(getCompletion()).toBeUndefined();

    await userEvent.tab();
    expect(getCompletion()).toBe('Northwind Traders');
    expect(getFieldRoot()).toHaveClass('completed');
    /**
     * The placeholder can be the only name of the field.
     */
    expect(getField()).toHaveAttribute('placeholder', 'Company');

    await userEvent.keyboard('NO');
    expect(getCompletion()).toBe('rthwind Traders');
    expect(getFieldRoot()).not.toHaveClass('completed');

    await userEvent.keyboard('{ArrowDown}');
    expect(getCompletion()).toBe('va Logistics');

    await userEvent.clear(getField());
    await userEvent.keyboard('harbo');
    expect(getHighlighted()).toBe('Blue Harbor');
    expect(getCompletion()).toBeUndefined();
  });

  it('should show the placeholder in place of a completion that does not fit', async () => {
    const scrollWidth = jest
      .spyOn(Element.prototype, 'scrollWidth', 'get')
      .mockReturnValue(200);
    const clientWidth = jest
      .spyOn(Element.prototype, 'clientWidth', 'get')
      .mockReturnValue(100);

    renderSuggest({ root: { isAutocompleteEnabled: true } });
    await userEvent.tab();

    expect(getCompletion()).toBe('Northwind Traders');
    expect(getCompletionNode()).toHaveStyle({ visibility: 'hidden' });
    expect(getFieldRoot()).not.toHaveClass('completed');

    /**
     * The field gets wider while the completion is shown.
     */
    scrollWidth.mockReturnValue(100);
    act(notifyResize);
    expect(getCompletionNode()).toHaveStyle({ visibility: 'visible' });
    expect(getFieldRoot()).toHaveClass('completed');

    scrollWidth.mockReturnValue(200);
    await userEvent.keyboard('N');
    expect(getCompletionNode()).toHaveStyle({ visibility: 'hidden' });

    scrollWidth.mockRestore();
    clientWidth.mockRestore();
  });

  it('should not complete the text by default', async () => {
    renderSuggest();

    await userEvent.type(getField(), 'no');

    expect(getField()).toHaveAttribute('aria-autocomplete', 'list');
    expect(getCompletion()).toBeUndefined();
  });

  it('should not complete the text of the selected option that starts another one', async () => {
    const short: SuggestItem = { value: 'short', option: 'Nova' };

    renderSuggest({
      root: { value: short, isAutocompleteEnabled: true },
      children: renderItems([short, NOVA]),
    });

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');

    expect(getHighlighted()).toBe('Nova Logistics');
    expect(getCompletion()).toBeUndefined();
  });

  it('should not complete the text of the selected option', async () => {
    renderSuggest({
      root: { value: NOVA, isAutocompleteEnabled: true },
    });

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');

    expect(getCompletion()).toBeUndefined();
  });
});

describe('Suggest options from a server', () => {
  beforeEach(() => jest.useFakeTimers());

  afterEach(() => jest.useRealTimers());

  /**
   * The place of the list is computed in a promise, so each step is awaited.
   */
  const focusField = () => act(async () => getField().focus());

  const typeText = (value: string) =>
    act(async () => {
      fireEvent.change(getField(), { target: { value } });
    });

  const wait = (ms: number) =>
    act(async () => {
      jest.advanceTimersByTime(ms);
    });

  const SERVER = { filter: null, minQueryLength: 3 } as const;

  it('should call onSearch on each change without searchDelay', async () => {
    const onSearch = jest.fn();

    renderSuggest({ root: { filter: null, onSearch } });
    await typeText('n');
    await typeText('no ');
    await typeText('no');
    await typeText('');

    expect(onSearch.mock.calls).toEqual([['n'], ['no'], ['']]);
  });

  it.each([300, 700])('should wait %p ms and send one query', async (delay) => {
    const onSearch = jest.fn();

    renderSuggest({ root: { ...SERVER, onSearch, searchDelay: delay } });
    await typeText('no');
    await wait(delay);
    expect(onSearch).not.toHaveBeenCalled();

    await typeText('nor');
    await wait(delay - 1);
    await typeText('nort');
    await wait(delay - 1);
    expect(onSearch).not.toHaveBeenCalled();

    await wait(1);
    expect(onSearch.mock.calls).toEqual([['nort']]);
  });

  it.each(['ArrowDown', 'ArrowUp', 'Enter'])(
    'should send a pending query at once on %s and do nothing more',
    async (key) => {
      const onSearch = jest.fn();
      const { onChange } = renderSuggest({
        root: { filter: null, onSearch, searchDelay: 700 },
      });

      await focusField();
      await typeText('nor');
      expect(fireEvent.keyDown(getField(), { key })).toBe(false);

      expect(onSearch.mock.calls).toEqual([['nor']]);
      expect(onChange).not.toHaveBeenCalled();
    }
  );

  it('should send an empty query at once, also after a selection', async () => {
    const onSearch = jest.fn();

    renderSuggest({ root: { filter: null, onSearch, searchDelay: 700 } });
    await focusField();
    await typeText('nor');
    await wait(700);
    await typeText('');
    expect(onSearch.mock.calls).toEqual([['nor'], ['']]);

    await typeText('nov');
    await wait(700);
    fireEvent.click(screen.getByText('Nova Logistics'));
    expect(onSearch.mock.calls.slice(2)).toEqual([['nov'], ['']]);
  });

  it('should drop a pending query that becomes too short', async () => {
    const onSearch = jest.fn();

    renderSuggest({ root: { ...SERVER, onSearch, searchDelay: 700 } });
    await typeText('nor');
    await typeText('no');
    await wait(700);
    await typeText('');
    await wait(700);

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should close when the query becomes too short', async () => {
    renderSuggest({ root: SERVER });
    await focusField();
    await typeText('nor');
    expect(getOptions()).toHaveLength(4);

    await typeText('no');
    expect(getOptions()).toEqual([]);
  });

  const Server = ({ onChange }: { onChange?: SuggestProps['onChange'] }) => {
    const [query, setQuery] = useState('');
    const [answer, setAnswer] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    return (
      <Tree
        root={{
          ...SERVER,
          onChange,
          isLoading,
          isAutocompleteEnabled: true,
          onSearch: (next) => {
            setQuery(next);
            setIsLoading(true);
            setTimeout(() => {
              setAnswer(next);
              setIsLoading(false);
            }, 500);
          },
          searchDelay: 700,
        }}
        field={{ 'data-query': query } as TreeProps['field']}
      >
        {answer && (
          <Suggest.Item item={{ value: answer, option: `${answer} found` }} />
        )}
        <Suggest.Empty>Nothing found</Suggest.Empty>
      </Tree>
    );
  };

  it('should open with the answer and keep the previous options until the next one', async () => {
    const onChange = jest.fn();

    render(<Server onChange={onChange} />);
    await focusField();
    await typeText('nor');
    await wait(700);
    expect(getField()).toHaveAttribute('data-query', 'nor');
    expect(getField()).toHaveAttribute('aria-expanded', 'false');

    await wait(500);
    expect(getOptions()).toEqual(['nor found']);
    expect(getCompletion()).toBe(' found');

    await typeText('nort');
    expect(getOptions()).toEqual(['nor found']);
    expect(getCompletion()).toBeUndefined();

    await wait(700);
    fireEvent.keyDown(getField(), { key: 'Enter' });
    fireEvent.click(screen.getByText('nor found'));
    expect(onChange).not.toHaveBeenCalled();

    await wait(500);
    expect(getOptions()).toEqual(['nort found']);
    fireEvent.keyDown(getField(), { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith({
      value: 'nort',
      option: 'nort found',
    });
  });

  it('should open with the answer after Enter in a closed list', async () => {
    render(<Server />);
    await focusField();
    await typeText('nor');

    /**
     * The first press sends the query, the held key does not send the form.
     */
    expect(fireEvent.keyDown(getField(), { key: 'Enter' })).toBe(false);
    expect(fireEvent.keyDown(getField(), { key: 'Enter', repeat: true })).toBe(
      false
    );
    /**
     * The next press works as in a usual field.
     */
    expect(fireEvent.keyDown(getField(), { key: 'Enter' })).toBe(true);

    await wait(500);
    expect(getOptions()).toEqual(['nor found']);
  });

  it('should open with the answer after Enter in a form with a submit button', async () => {
    render(
      <form onSubmit={(event) => event.preventDefault()}>
        <Server />
        <button type="submit">Save</button>
      </form>
    );
    await focusField();
    await typeText('nor');
    fireEvent.keyDown(getField(), { key: 'Enter' });
    fireEvent.keyDown(getField(), { key: 'Enter' });

    /**
     * The browser sends a form with a click on its button.
     */
    fireEvent.click(screen.getByText('Save'), { detail: 0 });

    await wait(500);
    expect(getOptions()).toEqual(['nor found']);
  });

  it('should wait for the options in a closed list that has the previous ones', async () => {
    const { update } = renderSuggest({ root: { isLoading: true } });

    await focusField();
    expect(getOptions()).toEqual([]);
    expect(getField()).toHaveAttribute('aria-expanded', 'false');

    await act(async () => update({}));
    expect(getOptions()).toHaveLength(4);
  });

  it('should not select a previous option during the pause', async () => {
    const { onChange } = renderSuggest({
      root: { filter: null, onSearch: jest.fn(), searchDelay: 700 },
    });

    await focusField();
    await typeText('harbor');
    fireEvent.click(screen.getByText('Blue Harbor'));
    expect(onChange).not.toHaveBeenCalled();

    await wait(700);
    fireEvent.click(screen.getByText('Blue Harbor'));
    expect(onChange.mock.calls).toEqual([[BLUE_HARBOR]]);
  });

  it('should not complete the text with a previous option', async () => {
    renderSuggest({
      root: {
        filter: null,
        onSearch: jest.fn(),
        searchDelay: 700,
        isAutocompleteEnabled: true,
      },
    });

    await focusField();
    await typeText('north');
    expect(getCompletion()).toBeUndefined();

    await wait(700);
    expect(getCompletion()).toBe('wind Traders');
  });

  it('should send a pending query and select at once with a filter on the page', async () => {
    const onSearch = jest.fn();
    const { onChange } = renderSuggest({
      root: {
        filter: () => (item) => item === HARBOR,
        onSearch,
        searchDelay: 700,
      },
    });

    await focusField();
    await typeText('h');
    await act(async () => {
      fireEvent.keyDown(getField(), { key: 'Enter' });
    });

    expect(onSearch.mock.calls[0]).toEqual(['h']);
    expect(onChange.mock.calls).toEqual([[HARBOR]]);
  });

  it('should ask for the options of the initial text on focus', async () => {
    const onSearch = jest.fn();

    renderSuggest({
      root: { ...SERVER, onSearch, defaultInputValue: 'nova' },
    });
    expect(onSearch).not.toHaveBeenCalled();

    await focusField();
    expect(onSearch.mock.calls).toEqual([['nova']]);
  });

  it('should show a spinner in place of the icon while loading', () => {
    const field = { after: <i>icon</i> };
    const { update } = renderSuggest({ field });

    expect(screen.getByText('icon')).toBeInTheDocument();

    update({ field, root: { isLoading: true } });
    expect(screen.queryByText('icon')).not.toBeInTheDocument();
    expect(document.querySelector('.spinner')).toBeInTheDocument();

    update({ field });
    expect(screen.getByText('icon')).toBeInTheDocument();
  });
});

describe('Suggest failed request', () => {
  const Failing = () => {
    const [status, setStatus] = useState<'error' | 'loading' | 'ready'>(
      'error'
    );

    return (
      <>
        <Tree root={{ isLoading: status === 'loading' }}>
          {status === 'ready' && renderItems(ITEMS)}
          {status === 'error' && (
            <Suggest.Error>
              Failed.{' '}
              <button
                type="button"
                onClick={() => {
                  setStatus('loading');
                  setTimeout(() => setStatus('ready'), 0);
                }}
              >
                Try again
              </button>
            </Suggest.Error>
          )}
          <Suggest.Empty>Nothing found</Suggest.Empty>
        </Tree>
        <button type="button">Next</button>
      </>
    );
  };

  it('should show the error instead of the options and the empty row', async () => {
    renderSuggest({
      children: [
        ...renderItems(ITEMS),
        <Suggest.Empty key="empty">Nothing found</Suggest.Empty>,
        <Suggest.Error key="error">Failed</Suggest.Error>,
      ],
    });

    await userEvent.tab();

    expect(screen.getByRole('alert')).toHaveTextContent('Failed');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(getOptions()).toEqual([]);
  });

  it('should let Tab reach the link and keep the focus after a retry', async () => {
    render(<Failing />);

    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByText('Try again')).toHaveFocus();
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await userEvent.keyboard('{Enter}');
    expect(getField()).toHaveFocus();
    expect(await screen.findAllByRole('option')).toHaveLength(4);
  });

  it('should open with the options after a retry with the mouse', async () => {
    render(<Failing />);

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Try again'));

    expect(getField()).toHaveFocus();
    expect(await screen.findAllByRole('option')).toHaveLength(4);
  });

  it('should return to the field from the link with Shift+Tab', async () => {
    render(<Failing />);

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    expect(getField()).toHaveFocus();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('should close when the focus goes from the link to another field', async () => {
    render(<Failing />);

    await userEvent.tab();
    await userEvent.tab();
    act(() => screen.getByText('Next').focus());

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Next')).toHaveFocus();
  });

  it('should close on Escape from the link and return the focus', async () => {
    render(<Failing />);

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');

    expect(getField()).toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('Suggest controlled mode', () => {
  it('should show a new value and clear the field for null', () => {
    const { update, onInputValueChange } = renderSuggest({
      root: { value: NOVA },
    });

    update({ root: { value: BLUE_HARBOR } });
    expect(getField()).toHaveValue('Blue Harbor');

    update({ root: { value: null } });
    expect(getField()).toHaveValue('');
    expect(onInputValueChange).not.toHaveBeenCalled();
  });

  it('should keep the text when the consumer passes an equal value', async () => {
    const { update } = renderSuggest({ root: { value: { ...NOVA } } });

    await userEvent.type(getField(), 'x');
    update({ root: { value: { ...NOVA } } });

    expect(getField()).toHaveValue('Nova Logisticsx');
  });

  it('should leave the text to the consumer when inputValue is passed', async () => {
    const { update, onInputValueChange } = renderSuggest({
      root: { inputValue: 'no' },
    });

    await userEvent.type(getField(), 'r');
    expect(onInputValueChange).toHaveBeenCalledWith('nor');
    expect(getField()).toHaveValue('no');

    update({ root: { inputValue: 'no', value: NOVA } });
    expect(getField()).toHaveValue('no');
  });

  it('should keep the search of a consumer that drops the value on typing', async () => {
    const Detaching = () => {
      const [value, setValue] = useState<SuggestItem | null>(NOVA);
      const [text, setText] = useState('Nova Logistics');

      const handleTextChange = (next: string) => {
        setText(next);
        setValue(null);
      };

      return (
        <Tree
          root={{
            value,
            onChange: setValue,
            inputValue: text,
            onInputValueChange: handleTextChange,
          }}
        />
      );
    };

    render(<Detaching />);

    await userEvent.type(getField(), '{Backspace}');
    expect(getOptions()).toEqual(['Nova Logistics']);

    await userEvent.clear(getField());
    await userEvent.type(getField(), 'harbor');

    expect(getField()).toHaveValue('harbor');
    expect(getOptions()).toEqual(['Blue Harbor', 'Harbor & Sons']);
  });

  it('should start with defaultInputValue as a query', async () => {
    renderSuggest({ root: { defaultInputValue: 'nova' } });

    await userEvent.tab();

    expect(getField()).toHaveValue('nova');
    expect(getOptions()).toEqual(['Nova Logistics']);
  });

  it('should work in StrictMode', async () => {
    const onChange = jest.fn();

    render(<Tree root={{ defaultValue: NOVA, onChange }} />, {
      wrapper: StrictMode,
    });

    await userEvent.type(getField(), 'x');
    await userEvent.click(document.body);

    expect(onChange.mock.calls).toEqual([[null]]);
    expect(getField()).toHaveValue('Nova Logisticsx');
  });
});

describe('Suggest creating an option', () => {
  const CREATE = 'create';

  interface CreatingProps {
    /**
     * Creates the option on a server.
     */
    request: () => Promise<SuggestItem>;
    /**
     * Option that is selected before.
     */
    initialValue: SuggestItem | null;
  }

  const Creating = ({ request, initialValue }: CreatingProps) => {
    const [value, setValue] = useState(initialValue);
    const [text, setText] = useState(String(initialValue?.option ?? ''));
    const [isCreating, setIsCreating] = useState(false);
    const fieldRef = React.useRef<HTMLInputElement>(null);
    const wasCreating = React.useRef(false);

    React.useEffect(() => {
      if (wasCreating.current && !isCreating) {
        fieldRef.current?.focus();
      }

      wasCreating.current = isCreating;
    }, [isCreating]);

    const handleTextChange = (next: string) => setText(next);

    const handleChange = async (item: SuggestItem | null) => {
      if (item?.value !== CREATE) {
        setValue(item);

        return;
      }

      setValue(null);
      setIsCreating(true);

      try {
        const created = await request();

        setValue(created);
        setText('Acme Inc');
      } catch {
        /**
         * The text stays for another try.
         */
      } finally {
        setIsCreating(false);
      }
    };

    return (
      <Suggest
        theme={SuggestPrimaryTheme}
        value={value}
        onChange={handleChange}
        inputValue={text}
        onInputValueChange={handleTextChange}
      >
        <Suggest.Input
          ref={fieldRef}
          theme={InputLightTheme}
          aria-label="Lead"
          data-value={String(value?.value)}
          isDisabled={isCreating}
        />
        <Suggest.List>
          {renderItems([BLUE_HARBOR])}
          <Suggest.Item
            item={{
              value: CREATE,
              option: `Create new lead ${text}`,
              title: text,
            }}
          />
          <Suggest.Empty>Lead not found</Suggest.Empty>
        </Suggest.List>
      </Suggest>
    );
  };

  const INITIAL_VALUES = [
    ['a selected option', BLUE_HARBOR],
    ['nothing selected', null],
  ] as const;

  it.each(INITIAL_VALUES)(
    'should create an option after %s',
    async (_, initialValue) => {
      let answer: (item: SuggestItem) => void = () => undefined;

      render(
        <Creating
          initialValue={initialValue}
          request={() =>
            new Promise((resolve) => {
              answer = resolve;
            })
          }
        />
      );

      await userEvent.clear(getField());
      await userEvent.type(getField(), 'Acme');
      expect(getOptions()).toEqual(['Create new lead Acme']);
      expect(screen.queryByText('Lead not found')).not.toBeInTheDocument();

      await userEvent.keyboard('{Enter}');
      expect(getField()).toBeDisabled();
      expect(getField()).toHaveValue('Acme');
      expect(getField()).toHaveAttribute('data-value', 'undefined');
      expect(getOptions()).toEqual([]);

      await act(async () => answer({ value: 42, option: 'Acme Inc' }));
      expect(getField()).toHaveValue('Acme Inc');

      /**
       * The new option is selected, so its text searches nothing.
       */
      await userEvent.click(getField());
      expect(getOptions()).toEqual(['Blue Harbor', 'Create new lead Acme Inc']);
    }
  );

  it.each(INITIAL_VALUES)(
    'should offer the row again when the request fails after %s',
    async (_, initialValue) => {
      render(
        <Creating
          initialValue={initialValue}
          request={() => Promise.reject(new Error())}
        />
      );

      await userEvent.clear(getField());
      await userEvent.type(getField(), 'Acme{Enter}');

      expect(getField()).toBeEnabled();
      expect(getField()).toHaveValue('Acme');

      await userEvent.click(getField());
      expect(getOptions()).toEqual(['Create new lead Acme']);
      expect(getField()).toHaveAttribute('data-value', 'undefined');
    }
  );
});

describe('Suggest accessible names', () => {
  it('should name the list after the label of the field', async () => {
    render(
      <>
        <label htmlFor="company">Company name</label>
        <Tree field={{ 'id': 'company', 'aria-label': undefined }} />
      </>
    );

    await userEvent.click(getField());

    const list = screen.getByRole('listbox', { name: 'Company name' });

    expect(getField()).toHaveAttribute('aria-controls', list.id);
  });

  it('should name the list after a label around the field with a completion', async () => {
    render(
      <label htmlFor="company">
        Company
        <Tree
          root={{ isAutocompleteEnabled: true }}
          field={{ 'id': 'company', 'aria-label': undefined }}
        />
      </label>
    );

    await userEvent.type(getField(), 'no');
    await userEvent.keyboard('{ArrowDown}');

    expect(getCompletion()).toBe('va Logistics');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Company');
  });

  it.each([
    [{ 'aria-labelledby': 'name', 'title': 'Company' }, 'Company name'],
    [{ title: 'Company', placeholder: 'Type a name' }, 'Company'],
  ])('should name the list like the field with %p', async (field, name) => {
    render(
      <>
        <span id="name">Company name</span>
        <Tree field={{ 'aria-label': undefined, ...field }} />
      </>
    );

    await userEvent.click(getField());

    expect(getField()).toHaveAccessibleName(name);
    expect(screen.getByRole('listbox')).toHaveAccessibleName(name);
  });

  it('should name the list after all labels of the field', async () => {
    render(
      <>
        <label htmlFor="company">Company</label>
        <label htmlFor="company">of the lead</label>
        <Tree field={{ 'id': 'company', 'aria-label': undefined }} />
      </>
    );

    await userEvent.click(getField());

    expect(getField()).toHaveAccessibleName('Company of the lead');
    expect(screen.getByRole('listbox')).toHaveAccessibleName(
      'Company of the lead'
    );
  });

  it('should name the list after the placeholder with a completion', async () => {
    renderSuggest({
      root: { isAutocompleteEnabled: true },
      field: { 'aria-label': undefined },
    });

    await userEvent.click(getField());
    await userEvent.keyboard('{ArrowDown}');

    expect(getCompletion()).toBe('Blue Harbor');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Company');
  });

  it('should give two fields different ids', async () => {
    render(
      <>
        <Tree />
        <Tree />
      </>
    );

    const [first, second] = screen.getAllByRole('combobox');

    await userEvent.click(first);
    const firstId = screen.getByRole('listbox').id;

    await userEvent.click(second);
    expect(screen.getByRole('listbox').id).not.toBe(firstId);
  });
});

describe('Suggest from two copies of the kit', () => {
  /**
   * The copies share React, as in one application, and nothing else.
   */
  const loadCopy = async () => {
    let copy: typeof import('..') | undefined;

    await jest.isolateModulesAsync(async () => {
      jest.doMock('react', () => React);
      jest.doMock('react-dom', () => ReactDOM);
      copy = await import('..');
    });

    if (!copy) {
      throw new Error('The copy is not loaded');
    }

    return copy.Suggest;
  };

  it('should close its own list and have its own ids', async () => {
    const copies = [await loadCopy(), await loadCopy()];

    expect(copies[0]).not.toBe(copies[1]);

    render(
      <>
        {copies.map((Copy, index) => (
          <Copy key={index} theme={SuggestPrimaryTheme}>
            <Copy.Input theme={InputLightTheme} aria-label="Company" />
            <Copy.List>
              <Copy.Item item={NOVA} />
            </Copy.List>
          </Copy>
        ))}
        <p>Outside</p>
      </>
    );

    const [first, second] = screen.getAllByRole('combobox');

    await userEvent.click(first);
    const firstId = screen.getByRole('listbox').id;

    await userEvent.click(second);
    expect(screen.getByRole('listbox').id).not.toBe(firstId);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(second).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(screen.getByText('Outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

describe('Suggest types', () => {
  const onSearch = () => undefined;

  it('should require filter together with onSearch', () => {
    const props = { theme: SuggestPrimaryTheme, children: null };

    const valid: SuggestProps[] = [
      props,
      { ...props, onSearch, filter: null },
      { ...props, onSearch, filter: () => () => true },
    ];

    // @ts-expect-error onSearch needs filter
    const invalid: SuggestProps = { ...props, onSearch };

    expect([...valid, invalid]).toHaveLength(4);
  });

  it('should not take the props that Suggest sets itself', () => {
    const field = { 'theme': InputLightTheme, 'data-id': 'field' };
    const inline = { theme: InlineInputPrimaryTheme };
    const option = { 'item': NOVA, 'data-id': 'option' };

    const valid = [
      <Suggest.Input
        key="field"
        {...field}
        ref={focusOnMount}
        id="company"
        name="company"
        autoComplete="organization"
        aria-describedby="hint"
        isReadonly
      />,
      <Suggest.InlineInput key="inline" {...inline} maxLength={10} />,
      <Suggest.Item
        key="option"
        {...option}
        ref={() => undefined}
        title="Nova"
        lang="en"
        aria-label="Nova"
      />,
    ];

    const invalid = [
      // @ts-expect-error the field is a combobox
      <Suggest.Input key="field-role" {...field} role="searchbox" />,
      // @ts-expect-error the placeholder is always visible in focus
      <Suggest.Input key="a" {...field} isPlaceholderVisibleOnFocus={false} />,
      // @ts-expect-error the field is a combobox
      <Suggest.InlineInput key="inline-role" {...inline} role="searchbox" />,
      // @ts-expect-error the list sets the id
      <Suggest.Item key="option-id" {...option} id="nova" />,
      // @ts-expect-error the list sets the role
      <Suggest.Item key="option-role" {...option} role="menuitem" />,
      // @ts-expect-error the group has no role of its own
      <Suggest.Group key="group" title="A" role="group">
        {[]}
      </Suggest.Group>,
      // @ts-expect-error the row is a status
      <Suggest.Empty key="empty" role="note">
        None
      </Suggest.Empty>,
      // @ts-expect-error the row is an alert
      <Suggest.Error key="error" role="note">
        Failed
      </Suggest.Error>,
    ];

    /**
     * JSX accepts any attribute with a hyphen, so these ones are checked
     * on the types of the props.
     */
    const attributes: Pick<
      React.ComponentProps<typeof Suggest.Input>,
      // @ts-expect-error Suggest sets the ARIA of the combobox
      'aria-expanded'
    > | null = null;
    const selected: Pick<
      React.ComponentProps<typeof Suggest.Item>,
      // @ts-expect-error the list sets the selected option
      'aria-selected'
    > | null = null;

    expect([...valid, ...invalid]).toHaveLength(11);
    expect([attributes, selected]).toEqual([null, null]);
  });
});

describe('Suggest.Group', () => {
  const ROW_HEIGHT = 36;

  const GROUPS = [
    { title: 'Clients', items: [NORTHWIND, BLUE_HARBOR] },
    { title: 'Partners', items: [NOVA, HARBOR] },
  ];

  const renderGroups = (
    props: Partial<React.ComponentProps<typeof Suggest.Group>> = {}
  ) =>
    renderSuggest({
      children: GROUPS.map(({ title, items }) => (
        <Suggest.Group key={title} title={title} {...props}>
          {renderItems(items)}
        </Suggest.Group>
      )),
    });

  const getViewport = () =>
    screen.getByRole('listbox').closest('[class*="viewport"]');

  const isRow = (element: Element) =>
    element.matches('li[title], [role="presentation"][title]');

  const createRect = (top: number, height: number): DOMRect => ({
    x: 0,
    y: top,
    top,
    left: 0,
    right: 300,
    bottom: top + height,
    width: 300,
    height,
    toJSON: () => null,
  });

  /**
   * Gives each title and option a height of 36 px: jsdom has no layout.
   */
  const mockLayout = () => {
    const spy = jest.spyOn(Element.prototype, 'getBoundingClientRect');

    spy.mockImplementation(() => {
      const element = spy.mock.contexts.at(-1) as Element;
      const viewport = element.closest('[class*="viewport"]');

      if (!viewport || viewport === element) {
        return createRect(0, 100);
      }

      const rows = [...viewport.querySelectorAll('*')].filter(isRow);
      const row = [element, ...element.querySelectorAll('*')].find(isRow);
      const top = rows.indexOf(row ?? element) * ROW_HEIGHT;

      return createRect(top - viewport.scrollTop, ROW_HEIGHT);
    });
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should scroll to the group on a click on its title and keep the focus', async () => {
    const onClick = jest.fn();
    const { onChange } = renderGroups({ onClick });

    await userEvent.tab();
    mockLayout();
    await userEvent.click(screen.getByText('Partners'));

    expect(getViewport()?.scrollTop).toBe(3 * ROW_HEIGHT);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(getField()).toHaveFocus();
  });

  it('should not select the option that a double click on a title brings under the pointer', async () => {
    const { onChange } = renderGroups();

    await userEvent.tab();
    mockLayout();
    fireEvent.click(screen.getByText('Partners'), { detail: 1 });
    fireEvent.click(screen.getByText('Nova Logistics'), { detail: 2 });

    expect(getViewport()?.scrollTop).toBe(3 * ROW_HEIGHT);
    expect(onChange).not.toHaveBeenCalled();
    expect(getOptions()).toHaveLength(4);
  });

  it('should follow a new stickyTitles while the list is open', async () => {
    const children = GROUPS.map(({ title, items }) => (
      <Suggest.Group key={title} title={title}>
        {renderItems(items)}
      </Suggest.Group>
    ));
    const { update } = renderSuggest({ children });

    await userEvent.tab();
    mockLayout();
    update({ children, list: { stickyTitles: 'stack' } });
    await userEvent.click(screen.getByText('Partners'));

    /**
     * The title of the first group stays above.
     */
    expect(getViewport()?.scrollTop).toBe(2 * ROW_HEIGHT);
  });

  it('should not scroll when the consumer prevents the click', async () => {
    renderGroups({ onClick: (event) => event.preventDefault() });

    await userEvent.tab();
    mockLayout();
    await userEvent.click(screen.getByText('Partners'));

    expect(getViewport()?.scrollTop).toBe(0);
  });

  it('should set the color of the title and show it whole in the tooltip', async () => {
    renderGroups({ backgroundColor: 'rgb(255, 204, 102)' });

    await userEvent.tab();

    expect(screen.getByTitle('Clients')).toHaveStyle({
      backgroundColor: 'rgb(255, 204, 102)',
    });
  });
});
