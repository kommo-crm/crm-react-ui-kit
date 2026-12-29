import '@ui-kit/tests/unit/resizeObserver';

import React, {
  createElement,
  type ElementType,
  type ReactElement,
  type ReactNode,
  StrictMode,
  useState,
} from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReactDOM, { createPortal } from 'react-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { InlineInputPrimaryTheme } from '@ui-kit/components/InlineInput';
import { InputLightTheme } from '@ui-kit/components/Input';
import { Popup } from '@ui-kit/components/Popup';

import { TextareaLightTheme } from '@ui-kit/components/TextArea';

import {
  BLUE_HARBOR,
  createRect,
  dragOutOfField,
  getCompletion,
  getCompletionNode,
  getField,
  getFieldRoot,
  getHighlighted,
  getOptions,
  HARBOR,
  ITEMS,
  NORTHWIND,
  notifyResize,
  NOVA,
  queryPanel,
  querySpinner,
  renderItems,
  renderSuggest,
  Tree,
  type TreeProps,
} from '@ui-kit/tests/unit/suggestTree';

import {
  Suggest,
  SuggestEmptyTheme,
  SuggestErrorTheme,
  type SuggestFieldProps,
  SuggestFieldTheme,
  type SuggestFilter,
  SuggestGroupTitleTheme,
  type SuggestItem,
  SuggestItemTheme,
  SuggestListTheme,
  SuggestLoadingMoreTheme,
  type SuggestProps,
} from '..';

import '@testing-library/jest-dom';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <Suggest>{children}</Suggest>
);

const FieldWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <Suggest.Field theme={SuggestFieldTheme}>
      {children as ReactElement}
    </Suggest.Field>
  </RootWrapper>
);

const OpenWrapper = ({ children }: { children: ReactNode }) => (
  <Suggest isDefaultOpen>
    <Suggest.Field theme={SuggestFieldTheme}>
      <Suggest.Input theme={InputLightTheme} aria-label="Company" />
    </Suggest.Field>
    {children}
  </Suggest>
);

const OpenListWrapper = ({ children }: { children: ReactNode }) => (
  <OpenWrapper>
    <Suggest.List theme={SuggestListTheme}>{children}</Suggest.List>
  </OpenWrapper>
);

const OpenGroupWrapper = ({ children }: { children: ReactNode }) => (
  <OpenListWrapper>
    <Suggest.Group>
      {children}
      <Suggest.Item item={NOVA} theme={SuggestItemTheme} />
    </Suggest.Group>
  </OpenListWrapper>
);

const OpenItemsWrapper = ({ children }: { children: ReactNode }) => (
  <OpenListWrapper>
    {children}
    <Suggest.Item item={NOVA} theme={SuggestItemTheme} />
  </OpenListWrapper>
);

/**
 * Styles of the theme classes that an element has itself.
 */
const getThemeStyles = (element: HTMLElement) =>
  [...document.head.querySelectorAll('style')]
    .map(({ textContent }) => textContent ?? '')
    .filter((styles) =>
      [...element.classList].some((name) => styles.startsWith(`.${name} `))
    );

describe('Suggest', () => {
  it('should be defined', () => {
    expect(Suggest).toBeDefined();
    expect(Suggest.displayName).toBe('Suggest');
    expect(Suggest.Field).toBeDefined();
    expect(Suggest.Input).toBeDefined();
    expect(Suggest.InlineInput).toBeDefined();
    expect(Suggest.TextArea).toBeDefined();
    expect(Suggest.List).toBeDefined();
    expect(Suggest.Group).toBeDefined();
    expect(Suggest.GroupTitle).toBeDefined();
    expect(Suggest.Item).toBeDefined();
    expect(Suggest.LoadingMore).toBeDefined();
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
    component: Suggest.TextArea,
    displayName: 'Suggest.TextArea',
    props: { 'theme': TextareaLightTheme, 'aria-label': 'Company' },
    wrapper: FieldWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Field,
    displayName: 'Suggest.Field',
    props: {
      theme: SuggestFieldTheme,
      children: <input aria-label="Company" />,
    },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.List,
    displayName: 'Suggest.List',
    props: { theme: SuggestListTheme, children: renderItems(ITEMS) },
    wrapper: OpenWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Group,
    displayName: 'Suggest.Group',
    props: {
      children: [
        <Suggest.GroupTitle key="title" theme={SuggestGroupTitleTheme}>
          Clients
        </Suggest.GroupTitle>,
        ...renderItems(ITEMS),
      ],
    },
    wrapper: OpenListWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.GroupTitle,
    displayName: 'Suggest.GroupTitle',
    props: { theme: SuggestGroupTitleTheme, children: 'Clients' },
    wrapper: OpenGroupWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.LoadingMore,
    displayName: 'Suggest.LoadingMore',
    props: { theme: SuggestLoadingMoreTheme },
    wrapper: OpenItemsWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Item,
    displayName: 'Suggest.Item',
    props: { theme: SuggestItemTheme, item: NOVA },
    wrapper: OpenListWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Empty,
    displayName: 'Suggest.Empty',
    props: { theme: SuggestEmptyTheme, children: 'Nothing found' },
    wrapper: OpenListWrapper,
  });

  itFollowsComponentContract({
    component: Suggest.Error,
    displayName: 'Suggest.Error',
    props: { theme: SuggestErrorTheme, children: 'Failed' },
    wrapper: OpenListWrapper,
  });

  it.each([
    {
      part: Suggest.Field,
      theme: SuggestFieldTheme,
      props: { children: <input aria-label="Company" /> },
      wrapper: RootWrapper,
    },
    {
      part: Suggest.List,
      theme: SuggestListTheme,
      props: { children: renderItems(ITEMS) },
      wrapper: OpenWrapper,
    },
    {
      part: Suggest.GroupTitle,
      theme: SuggestGroupTitleTheme,
      props: { children: 'Clients' },
      wrapper: OpenGroupWrapper,
    },
    {
      part: Suggest.Item,
      theme: SuggestItemTheme,
      props: { item: NOVA },
      wrapper: OpenListWrapper,
    },
    {
      part: Suggest.LoadingMore,
      theme: SuggestLoadingMoreTheme,
      props: {},
      wrapper: OpenItemsWrapper,
    },
    {
      part: Suggest.Empty,
      theme: SuggestEmptyTheme,
      props: { children: 'Nothing found' },
      wrapper: OpenListWrapper,
    },
    {
      part: Suggest.Error,
      theme: SuggestErrorTheme,
      props: { children: 'Failed' },
      wrapper: OpenListWrapper,
    },
  ])(
    'should set the theme of $part.displayName on its element',
    ({ part, theme, props, wrapper }) => {
      const partProps = { ...props, theme, 'data-testid': 'part' };

      render(createElement(part as ElementType, partProps), { wrapper });

      expect(getThemeStyles(screen.getByTestId('part'))).toEqual([
        expect.stringContaining(
          Object.entries(theme)
            .map(([name, value]) => `${name}: ${value};`)
            .join('\n  ')
        ),
      ]);
    }
  );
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
    ).toThrow('`Suggest.Input` must be used within `Suggest.Field`');
  });

  it('should name the option and the group outside the list', () => {
    expect(() =>
      render(<Suggest.Item item={NOVA} theme={SuggestItemTheme} />)
    ).toThrow('`Suggest.Item` must be a direct child of `Suggest.List`');
    expect(() => render(<Suggest.Group>{[]}</Suggest.Group>)).toThrow(
      '`Suggest.Group` must be a direct child of `Suggest.List`'
    );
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
    renderSuggest({ search: { minQueryLength: 3 } });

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
    const { onChange, onTextChange } = renderSuggest();

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Blue Harbor'));

    expect(onChange.mock.calls).toEqual([[BLUE_HARBOR]]);
    expect(onTextChange.mock.calls).toEqual([['Blue Harbor']]);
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
    const { onTextChange, onChange } = renderSuggest({
      root: { value: NOVA },
    });

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([[NOVA]]);

    await userEvent.keyboard('{ArrowDown}{Escape}');
    expect(getOptions()).toEqual([]);
    expect(onTextChange).not.toHaveBeenCalled();

    await userEvent.type(getField(), 'x');
    expect(onTextChange.mock.calls).toEqual([['Nova Logisticsx']]);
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
    const { onChange, onTextChange } = renderSuggest({
      root: { value: NOVA },
    });

    await userEvent.type(getField(), ' x');
    await userEvent.tab();

    expect(onChange.mock.calls).toEqual([[null]]);
    expect(getField()).toHaveValue('Nova Logistics');
    expect(onTextChange).toHaveBeenLastCalledWith('Nova Logistics');
  });

  it('should not report an edit that ends with the same text', async () => {
    const { onChange } = renderSuggest({ root: { value: NOVA } });

    await userEvent.type(getField(), 'x{Backspace}');
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.type(getField(), 'x');
    await userEvent.tab();
    expect(onChange.mock.calls).toEqual([[null]]);
  });

  it('should report no null when nothing was selected', async () => {
    const { onChange } = renderSuggest();

    await userEvent.type(getField(), 'zzz');
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.clear(getField());
    await userEvent.type(getField(), 'nova{Enter}');
    expect(onChange.mock.calls).toEqual([[NOVA]]);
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

  it.each(['shiftKey', 'ctrlKey', 'altKey', 'metaKey'])(
    'should leave Enter with %s to the form and select nothing',
    async (modifier) => {
      const { onChange } = renderSuggest({ root: { defaultValue: NOVA } });

      await userEvent.type(getField(), '{Backspace}');
      expect(getHighlighted()).toBe('Nova Logistics');

      expect(
        fireEvent.keyDown(getField(), { key: 'Enter', [modifier]: true })
      ).toBe(true);
      expect(onChange.mock.calls).toEqual([[null]]);
      expect(getOptions()).toEqual([]);
    }
  );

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
      root: { value: NOVA },
      search: { value: 'Nova' },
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

    update({ root: { value: NOVA }, search: { value: 'Nova' } });
    await userEvent.click(getField());
    await userEvent.tab();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should bring the text of the selected option back on Escape', async () => {
    const { onChange, onTextChange } = renderSuggest({
      root: { value: NOVA },
    });

    await userEvent.type(getField(), '{Backspace}');
    onTextChange.mockClear();
    await userEvent.keyboard('{Escape}');

    expect(getField()).toHaveValue('Nova Logistics');
    expect(onTextChange.mock.calls).toEqual([['Nova Logistics']]);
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
        <Suggest.Group>
          <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
            Clients
          </Suggest.GroupTitle>
          {renderItems(ITEMS)}
        </Suggest.Group>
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

  it.each([
    ['an open list', '{Backspace}'],
    ['a closed list', 'zzz'],
  ])(
    'should end the edit before the handler of such a button, %s',
    async (_, keys) => {
      const onChange = jest.fn();

      render(
        <>
          <Tree root={{ defaultValue: NOVA, onChange }} />
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onChange('click')}
          >
            Save
          </button>
        </>
      );

      await userEvent.type(getField(), keys);
      await userEvent.click(screen.getByText('Save'));

      expect(getField()).toHaveFocus();
      expect(getOptions()).toEqual([]);
      expect(onChange.mock.calls).toEqual([[null], ['click']]);
    }
  );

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
          <Suggest defaultValue={NOVA} onChange={onChange}>
            <Suggest.Field theme={SuggestFieldTheme}>
              <Field
                theme={theme as never}
                aria-label="Company"
                after={<i>icon</i>}
              />
            </Suggest.Field>
            <Suggest.List theme={SuggestListTheme}>
              {renderItems(ITEMS)}
            </Suggest.List>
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

  it('should go on with the edit on a press on the icon of a replaced field', () => {
    const { update } = renderSuggest({ field: { key: 'a' } });

    update({ field: { key: 'b', after: <i>icon</i> } });
    act(() => getField().focus());

    /**
     * `fireEvent` returns false for a prevented event.
     */
    expect(fireEvent.mouseDown(screen.getByText('icon'))).toBe(false);
  });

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
          theme={SuggestItemTheme}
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

  it('should go on with the edit on a click from the code', async () => {
    const { onChange } = renderSuggest({ root: { defaultValue: NOVA } });

    await userEvent.type(getField(), '{Backspace}');
    fireEvent.click(screen.getByText('Next'), { detail: 0 });
    expect(getOptions()).toEqual(['Nova Logistics']);
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.click(screen.getByText('Next'));
    expect(onChange.mock.calls).toEqual([[null]]);
  });

  it('should stay open when a press outside gives the focus to the field', async () => {
    render(
      <>
        <Tree />
        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault();
            getField().focus();
          }}
        >
          Find
        </button>
      </>
    );

    await userEvent.click(screen.getByText('Find'));
    expect(getField()).toHaveFocus();
    expect(getOptions()).toHaveLength(4);

    await userEvent.click(document.body);
    expect(getOptions()).toEqual([]);
  });

  it('should stay open on a press on the list that ends outside', async () => {
    renderSuggest();

    await userEvent.click(getField());
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: screen.getByText('Blue Harbor') },
    ]);
    fireEvent.mouseUp(document.body);
    fireEvent.click(document.body, { detail: 1 });
    expect(getOptions()).toHaveLength(4);

    /**
     * The next press is outside and leaves the focus in the field.
     */
    fireEvent.pointerDown(document.body);
    fireEvent.click(document.body, { detail: 1 });
    expect(getOptions()).toEqual([]);
  });

  it('should stay open on a click on an element that an option renders elsewhere', async () => {
    renderSuggest({
      children: (
        <Suggest.Item
          theme={SuggestItemTheme}
          item={{
            value: 1,
            title: 'Nova',
            option: <>Nova {createPortal(<i>Hint</i>, document.body)}</>,
          }}
          onClick={(event) => event.preventDefault()}
        />
      ),
    });

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Hint'));

    expect(getOptions()).toHaveLength(1);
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

    await userEvent.click(document.body);
    expect(getOptions()).toEqual([]);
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
          theme={SuggestItemTheme}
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
      onPointerDownCapture: jest.fn(),
      onMouseDown: jest.fn(),
      onKeyDown: jest.fn(),
      onFocus: jest.fn(),
      onBlur: jest.fn(),
    };

    renderSuggest({
      list,
      children: (
        <Suggest.Error theme={SuggestErrorTheme}>
          Failed <button type="button">Try again</button>
        </Suggest.Error>
      ),
    });

    await userEvent.click(getField());
    await userEvent.click(screen.getByText('Failed'));
    expect(list.onPointerDownCapture).toHaveBeenCalledTimes(1);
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
        <Suggest.Error theme={SuggestErrorTheme}>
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
          theme={SuggestItemTheme}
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
    render(<Nested search={{ defaultValue: 'zzz' }} />);

    await userEvent.click(getField());
    await userEvent.tab();
    expect(getOptions()).toEqual([]);

    await userEvent.click(screen.getByText('Outside'));
    expect(queryOuter()).not.toBeInTheDocument();
  });

  /**
   * On macOS the context menu opens on the press and takes its `mouseup`.
   */
  it('should leave a click to the popup after the context menu', async () => {
    render(<Nested />);

    await userEvent.click(getField());
    fireEvent.mouseDown(screen.getByText('Outside'), { button: 2 });
    fireEvent.contextMenu(screen.getByText('Outside'));
    act(() => getField().blur());
    expect(getOptions()).toEqual([]);
    expect(queryOuter()).toBeInTheDocument();
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));

    fireEvent.pointerDown(screen.getByText('Outside'));
    fireEvent.click(screen.getByText('Outside'), { detail: 1 });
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
    ['(', []],
    ['nov.', []],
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
        search: { filter, isAutocompleteEnabled: true },
        list: { isHighlightEnabled: true },
      });

      await userEvent.type(getField(), query);

      expect(getOptions()).toEqual([expected]);
      expect(document.querySelector('mark')).not.toBeInTheDocument();
      expect(getCompletion()).toBeUndefined();
    }
  );

  it('should filter at once with searchDelay and the built-in filter', async () => {
    renderSuggest({ search: { searchDelay: 10000 } });

    await userEvent.type(getField(), 'nova');

    expect(getOptions()).toEqual(['Nova Logistics']);
  });

  it('should use the filter of the consumer without a pause', async () => {
    const check = jest.fn((item: SuggestItem) => item.value === 4);
    const filter: SuggestFilter = jest.fn(() => check);
    const onSearch = jest.fn();

    renderSuggest({ search: { filter, onSearch, searchDelay: 10000 } });

    await userEvent.type(getField(), ' q ');

    expect(getOptions()).toEqual(['Harbor & Sons']);
    expect(filter).toHaveBeenLastCalledWith('q');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should stay closed with no match and show Suggest.Empty when it is there', async () => {
    const { update } = renderSuggest();

    await userEvent.type(getField(), 'zzz');
    expect(queryPanel()).not.toBeInTheDocument();

    update({
      children: [
        ...renderItems(ITEMS),
        <Suggest.Empty key="empty" theme={SuggestEmptyTheme}>
          Nothing found
        </Suggest.Empty>,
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
        <Suggest.Group key="a">
          <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
            Clients
          </Suggest.GroupTitle>
          {renderItems([NORTHWIND, BLUE_HARBOR])}
        </Suggest.Group>,
        <Suggest.Group key="b">
          <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
            Partners
          </Suggest.GroupTitle>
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
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');

    const viewport = screen.getByRole('listbox').closest('.viewport');

    if (!viewport) {
      throw new Error('The list has no scrolled part');
    }

    viewport.scrollTop = 40;
    await userEvent.keyboard('n');

    expect(getHighlighted()).toBe('Northwind Traders');
    expect(viewport.scrollTop).toBe(0);
  });
});

describe('Suggest highlight and autocomplete', () => {
  it('should mark the first literal match only when it is enabled', async () => {
    const { update } = renderSuggest();

    await userEvent.type(getField(), 'harbor');
    expect(document.querySelector('mark')).not.toBeInTheDocument();

    update({ list: { isHighlightEnabled: true } });
    expect(
      [...document.querySelectorAll('mark')].map((mark) => mark.textContent)
    ).toEqual(['Harbor', 'Harbor']);
    expect(getOptions()).toEqual(['Blue Harbor', 'Harbor & Sons']);
  });

  it('should complete the text that starts the highlighted option', async () => {
    renderSuggest({ search: { isAutocompleteEnabled: true } });

    expect(getField()).toHaveAttribute('autocomplete', 'off');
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

  it('should keep the completion in place with styles of the page for inputs', async () => {
    render(
      <div className="page">
        <style>{'.page input { width: 100%; padding: 0 10px; }'}</style>
        <Tree search={{ isAutocompleteEnabled: true }} />
      </div>
    );
    await userEvent.tab();

    expect(getField()).toHaveStyle({ width: '100%', padding: '0px 10px' });
    expect(getCompletionNode()?.firstChild).toHaveStyle({
      width: '0px',
      padding: '0px',
    });
  });

  it('should keep the completion out of the form', async () => {
    render(
      <form aria-label="Form">
        <Tree search={{ isAutocompleteEnabled: true }} />
      </form>
    );
    await userEvent.tab();

    expect(getCompletion()).toBe('Northwind Traders');
    expect(screen.getByRole<HTMLFormElement>('form').elements).toHaveLength(1);
  });

  it('should show the placeholder in place of a completion that does not fit', async () => {
    const scrollWidth = jest
      .spyOn(Element.prototype, 'scrollWidth', 'get')
      .mockReturnValue(200);
    const clientWidth = jest
      .spyOn(Element.prototype, 'clientWidth', 'get')
      .mockReturnValue(100);

    renderSuggest({ search: { isAutocompleteEnabled: true } });
    await userEvent.tab();

    expect(getCompletion()).toBe('Northwind Traders');
    expect(getCompletionNode()).toHaveStyle({ visibility: 'hidden' });
    expect(getFieldRoot()).not.toHaveClass('completed');

    /**
     * The field gets wider while the completion is shown.
     */
    scrollWidth.mockReturnValue(100);
    act(() => notifyResize());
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
      root: { value: short },
      search: { isAutocompleteEnabled: true },
      children: renderItems([short, NOVA]),
    });

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');

    expect(getHighlighted()).toBe('Nova Logistics');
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

    renderSuggest({ search: { filter: null, onSearch } });
    await typeText('n');
    await typeText('no ');
    await typeText('no');
    await typeText('');

    expect(onSearch.mock.calls).toEqual([['n'], ['no'], ['']]);
  });

  it.each([300, 700])('should wait %p ms and send one query', async (delay) => {
    const onSearch = jest.fn();

    renderSuggest({ search: { ...SERVER, onSearch, searchDelay: delay } });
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
        search: { filter: null, onSearch, searchDelay: 700 },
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

    renderSuggest({ search: { filter: null, onSearch, searchDelay: 700 } });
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

    renderSuggest({ search: { ...SERVER, onSearch, searchDelay: 700 } });
    await typeText('nor');
    await typeText('no');
    await wait(700);
    await typeText('');
    await wait(700);
    expect(onSearch).not.toHaveBeenCalled();

    await typeText('nova');
    await wait(700);
    expect(onSearch.mock.calls).toEqual([['nova']]);
  });

  it('should close when the query becomes too short', async () => {
    renderSuggest({ search: SERVER });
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
        root={{ onChange, isLoading }}
        search={{
          ...SERVER,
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
          <Suggest.Item
            item={{ value: answer, option: `${answer} found` }}
            theme={SuggestItemTheme}
          />
        )}
        <Suggest.Empty theme={SuggestEmptyTheme}>Nothing found</Suggest.Empty>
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
    expect(queryPanel()).not.toBeInTheDocument();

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
      search: { filter: null, onSearch: jest.fn(), searchDelay: 700 },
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
      search: {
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
      search: {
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
      search: { ...SERVER, onSearch, defaultValue: 'nova' },
    });
    expect(onSearch).not.toHaveBeenCalled();

    await focusField();
    expect(onSearch.mock.calls).toEqual([['nova']]);
  });

  it('should highlight the first option of the answer', async () => {
    const { update } = renderSuggest();

    await focusField();
    update({ root: { isLoading: true } });
    fireEvent.keyDown(getField(), { key: 'ArrowDown' });
    expect(getHighlighted()).toBe('Blue Harbor');

    update({});
    expect(getHighlighted()).toBe('Northwind Traders');
  });

  it('should hide the previous error while the next answer is loading', async () => {
    const children = [
      ...renderItems(ITEMS),
      <Suggest.Error key="error" theme={SuggestErrorTheme}>
        Failed
      </Suggest.Error>,
    ];
    const { update } = renderSuggest({ children });

    await focusField();
    expect(screen.getByRole('alert')).toBeInTheDocument();

    update({ children, root: { isLoading: true } });
    expect(queryPanel()).not.toBeInTheDocument();
  });

  it('should show a spinner in place of the icon while loading', () => {
    const field = { after: <i>icon</i> };
    const { update } = renderSuggest({ field });

    expect(screen.getByText('icon')).toBeInTheDocument();

    update({ field, root: { isLoading: true } });
    expect(screen.queryByText('icon')).not.toBeInTheDocument();
    expect(querySpinner()).toBeInTheDocument();

    update({ field });
    expect(screen.getByText('icon')).toBeInTheDocument();
  });

  /**
   * Collects whether the spinner was in the field at any moment of an action,
   * a render that no frame shows included.
   */
  const recordSpinner = async (action: () => Promise<void>) => {
    let wasShown = querySpinner() !== null;
    const observer = new MutationObserver((records) => {
      wasShown =
        wasShown ||
        records.some(({ addedNodes }) =>
          Array.from(addedNodes).some(
            (node) =>
              node instanceof Element &&
              (node.matches('.spinner') || node.querySelector('.spinner'))
          )
        );
    });

    observer.observe(document.body, { childList: true, subtree: true });
    await action();
    await Promise.resolve();
    observer.disconnect();

    return wasShown;
  };

  const PAUSED = { filter: null, searchDelay: 700 } as const;

  it('should show a spinner from the first letter until the answer', async () => {
    render(<Server />);
    await focusField();
    await typeText('no');
    expect(querySpinner()).not.toBeInTheDocument();

    await typeText('nor');
    expect(querySpinner()).toBeInTheDocument();

    await wait(699);
    expect(getField()).toHaveAttribute('data-query', '');
    expect(querySpinner()).toBeInTheDocument();

    await wait(1);
    expect(getField()).toHaveAttribute('data-query', 'nor');
    expect(querySpinner()).toBeInTheDocument();

    await wait(500);
    expect(getOptions()).toEqual(['nor found']);
    expect(querySpinner()).not.toBeInTheDocument();
  });

  it('should show a spinner in place of the icon during the pause', async () => {
    renderSuggest({
      search: { ...PAUSED, onSearch: jest.fn() },
      field: { after: <i>icon</i> },
    });

    await typeText('n');
    expect(screen.queryByText('icon')).not.toBeInTheDocument();
    expect(querySpinner()).toBeInTheDocument();

    await wait(700);
    expect(screen.getByText('icon')).toBeInTheDocument();
    expect(querySpinner()).not.toBeInTheDocument();
  });

  it('should hide the spinner when the query comes back to the sent one', async () => {
    renderSuggest({ search: { ...PAUSED, onSearch: jest.fn() } });
    await typeText('no');
    await wait(700);

    await typeText('nor');
    expect(querySpinner()).toBeInTheDocument();

    await typeText('no');
    expect(querySpinner()).not.toBeInTheDocument();
  });

  it('should not show a spinner without searchDelay until isLoading', async () => {
    const onSearch = jest.fn();

    renderSuggest({ search: { filter: null, onSearch } });

    expect(await recordSpinner(() => typeText('nor'))).toBe(false);
    expect(onSearch.mock.calls).toEqual([['nor']]);
  });

  it('should not show a spinner without onSearch', async () => {
    renderSuggest({ search: PAUSED });

    expect(await recordSpinner(() => typeText('nor'))).toBe(false);
  });

  it('should not show a spinner for a query shorter than minQueryLength', async () => {
    const onSearch = jest.fn();

    renderSuggest({ search: { ...PAUSED, onSearch, minQueryLength: 3 } });
    expect(await recordSpinner(() => typeText('no'))).toBe(false);

    await typeText('nor');
    expect(querySpinner()).toBeInTheDocument();

    await typeText('no');
    expect(querySpinner()).not.toBeInTheDocument();
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should not show a spinner for an empty query', async () => {
    const onSearch = jest.fn();

    renderSuggest({ search: { ...PAUSED, onSearch } });
    await typeText('nor');
    await wait(700);

    expect(await recordSpinner(() => typeText(''))).toBe(false);
    expect(onSearch.mock.calls).toEqual([['nor'], ['']]);
  });

  it.each<[string, SuggestFilter | undefined]>([
    ['its own', () => (item) => item === HARBOR],
    ['the built-in', undefined],
  ])(
    'should not show a spinner during the pause with %s filter',
    async (_name, filter) => {
      const onSearch = jest.fn();
      const search = { filter, onSearch, searchDelay: 700 };

      renderSuggest({ search: search as Partial<SuggestFieldProps> });

      expect(await recordSpinner(() => typeText('harbor'))).toBe(false);
      await wait(700);
      expect(onSearch.mock.calls).toEqual([['harbor']]);
    }
  );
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
            <Suggest.Error theme={SuggestErrorTheme}>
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
          <Suggest.Empty theme={SuggestEmptyTheme}>Nothing found</Suggest.Empty>
        </Tree>
        <button type="button">Next</button>
      </>
    );
  };

  it('should show the error instead of the options and the empty row', async () => {
    renderSuggest({
      children: [
        ...renderItems(ITEMS),
        <Suggest.Empty key="empty" theme={SuggestEmptyTheme}>
          Nothing found
        </Suggest.Empty>,
        <Suggest.Error key="error" theme={SuggestErrorTheme}>
          Failed
        </Suggest.Error>,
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

  /**
   * Safari does not focus a pressed button: the focus goes to the panel.
   */
  it('should leave the focus in the field when the panel gets it', async () => {
    render(<Failing />);

    await userEvent.click(getField());

    act(() => screen.getByTestId('panel').focus());

    expect(getField()).toHaveFocus();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('should leave the focus on the panel when the consumer prevents it', async () => {
    renderSuggest({ list: { onFocus: (event) => event.preventDefault() } });

    await userEvent.click(getField());
    act(() => screen.getByTestId('panel').focus());

    expect(screen.getByTestId('panel')).toHaveFocus();
  });

  it('should leave Tab and the blur of the row to the consumer that prevents them', async () => {
    renderSuggest({
      list: {
        onKeyDown: (event) => event.preventDefault(),
        onBlur: (event) => event.preventDefault(),
      },
      children: (
        <Suggest.Error theme={SuggestErrorTheme}>
          <button type="button">Try again</button>
        </Suggest.Error>
      ),
    });

    await userEvent.tab();
    await userEvent.tab();
    fireEvent.keyDown(screen.getByText('Try again'), { key: 'Tab' });
    act(() => screen.getByText('Next').focus());

    expect(screen.getByText('Next')).toHaveFocus();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('should go through several controls of the row with Tab', async () => {
    renderSuggest({
      children: (
        <Suggest.Error theme={SuggestErrorTheme}>
          <button type="button" disabled>
            Wait
          </button>
          <button type="button">Try again</button>
          <button type="button">Report</button>
        </Suggest.Error>
      ),
    });

    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByText('Try again')).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByText('Report')).toHaveFocus();

    await userEvent.tab({ shift: true });
    expect(screen.getByText('Try again')).toHaveFocus();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('should stay open when the window of the browser loses the focus', async () => {
    render(<Failing />);

    await userEvent.tab();
    await userEvent.tab();

    /**
     * The link stays the active element.
     */
    fireEvent.blur(screen.getByText('Try again'));

    expect(screen.getByRole('alert')).toBeInTheDocument();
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

it.each([0, ''])(
  'should leave the text of the field in place with an empty icon %p',
  (after) => {
    render(
      <Suggest>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.Input
            theme={InputLightTheme}
            aria-label="Company"
            after={after}
          />
        </Suggest.Field>
      </Suggest>
    );

    expect(getField()).not.toHaveClass('has_after');
  }
);

describe('Suggest width of the list', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  const mockWidth = (element: Element | null, width: number, left = 0) => {
    if (!element) {
      throw new Error('The field has no such part');
    }

    jest
      .spyOn(element, 'getBoundingClientRect')
      .mockReturnValue(createRect(0, 36, width, left));
  };

  it('should follow the width of the field', async () => {
    renderSuggest();
    mockWidth(getField().parentElement, 300);
    await userEvent.tab();
    expect(queryPanel()).toHaveStyle({ width: '300px' });

    mockWidth(getField().parentElement, 200);
    await act(async () => notifyResize());
    expect(queryPanel()).toHaveStyle({ width: '200px' });
  });

  it('should be the same for a field beyond the start of the page', async () => {
    renderSuggest();
    mockWidth(getField().parentElement, 300, -380);
    await userEvent.tab();

    expect(queryPanel()).toHaveStyle({ width: '300px' });
  });

  it('should follow the icon when the frame has a fixed width', async () => {
    const renderTree = (isLoading: boolean) => (
      <Suggest isLoading={isLoading}>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.InlineInput
            theme={InlineInputPrimaryTheme}
            aria-label="Company"
          />
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme} data-testid="panel">
          {renderItems(ITEMS)}
        </Suggest.List>
      </Suggest>
    );
    let end = 325;

    /**
     * The spinner is a `span`, the frame is not.
     */
    jest
      .spyOn(HTMLSpanElement.prototype, 'getBoundingClientRect')
      .mockImplementation(() => createRect(0, 36, end));

    const { rerender } = render(renderTree(false));

    mockWidth(getField().parentElement, 300);
    await userEvent.tab();
    expect(queryPanel()).toHaveStyle({ width: '300px' });

    rerender(renderTree(true));
    expect(queryPanel()).toHaveStyle({ width: '325px' });

    end = 340;
    await act(async () =>
      notifyResize(getFieldRoot()?.querySelector('span.after'))
    );
    expect(queryPanel()).toHaveStyle({ width: '340px' });

    rerender(renderTree(false));
    expect(queryPanel()).toHaveStyle({ width: '300px' });
  });

  it.each([
    ['an icon', <i key="icon">0</i>],
    ['a zero', 0],
  ])(
    'should include %s that InlineInput shows after its frame',
    async (_name, after) => {
      render(
        <Suggest>
          <Suggest.Field theme={SuggestFieldTheme}>
            <Suggest.InlineInput
              theme={InlineInputPrimaryTheme}
              aria-label="Company"
              after={after}
            />
          </Suggest.Field>
          <Suggest.List theme={SuggestListTheme} data-testid="panel">
            {renderItems(ITEMS)}
          </Suggest.List>
        </Suggest>
      );
      mockWidth(getField().parentElement, 275);
      mockWidth(getFieldRoot()?.querySelector('span.after') ?? null, 300);
      await userEvent.tab();

      expect(queryPanel()).toHaveStyle({ width: '300px' });
    }
  );
});

describe('Suggest controlled mode', () => {
  it('should show a new value and clear the field for null', () => {
    const { update, onTextChange } = renderSuggest({
      root: { value: NOVA },
    });

    update({ root: { value: BLUE_HARBOR } });
    expect(getField()).toHaveValue('Blue Harbor');

    update({ root: { value: null } });
    expect(getField()).toHaveValue('');
    expect(onTextChange).not.toHaveBeenCalled();
  });

  it.each([
    ['a new text of the same option', { ...NOVA, option: 'Nova Group' }],
    ['the same digits of another type', { ...NOVA, value: '3' }],
  ])('should show %s in place of an edit', async (_, value) => {
    const { update } = renderSuggest({ root: { value: NOVA } });

    await userEvent.type(getField(), 'x');
    update({ root: { value } });

    expect(getField()).toHaveValue(String(value.option));
  });

  it('should select the first of the options with the same value', async () => {
    renderSuggest({
      root: { value: NOVA },
      children: [
        <Suggest.Item key="a" item={NOVA} theme={SuggestItemTheme} />,
        <Suggest.Item
          key="b"
          item={{ ...NOVA, option: 'Copy' }}
          theme={SuggestItemTheme}
        />,
      ],
    });

    await userEvent.tab();

    expect(
      screen
        .getAllByRole('option', { selected: true })
        .map(({ textContent }) => textContent)
    ).toEqual(['Nova Logistics']);
  });

  it('should not select an option of a list that is gone', async () => {
    const onChange = jest.fn();
    const getTree = (hasList: boolean) => (
      <Suggest onChange={onChange}>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.Input theme={InputLightTheme} aria-label="Company" />
        </Suggest.Field>
        {hasList && (
          <Suggest.List theme={SuggestListTheme}>
            {renderItems(ITEMS)}
          </Suggest.List>
        )}
      </Suggest>
    );
    const { rerender } = render(getTree(true));

    await userEvent.tab();
    rerender(getTree(false));
    await userEvent.keyboard('{Enter}');

    expect(getField()).toHaveAttribute('aria-expanded', 'false');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should check no option while the list is closed', async () => {
    const check = jest.fn(() => true);
    const search = { value: 'nova', filter: () => check };
    const { update } = renderSuggest({ search });

    await userEvent.tab();
    expect(getOptions()).toHaveLength(4);

    await userEvent.tab();
    check.mockClear();
    update({ search: { ...search, filter: () => check } });
    expect(check).not.toHaveBeenCalled();
  });

  it('should check no option for a query that is too short', async () => {
    const check = jest.fn(() => true);
    const filter = jest.fn(() => check);

    renderSuggest({ search: { filter, minQueryLength: 3 } });
    await userEvent.type(getField(), 'no');
    expect(filter).not.toHaveBeenCalled();

    await userEvent.type(getField(), 'v');
    expect(check).toHaveBeenCalled();
    expect(getOptions()).toHaveLength(4);
  });

  it('should close when the field is gone', async () => {
    const getTree = (hasField: boolean) => (
      <Suggest>
        {hasField && (
          <Suggest.Field theme={SuggestFieldTheme}>
            <Suggest.Input theme={InputLightTheme} aria-label="Company" />
          </Suggest.Field>
        )}
        <Suggest.List theme={SuggestListTheme}>
          {renderItems(ITEMS)}
        </Suggest.List>
      </Suggest>
    );
    const { rerender } = render(getTree(true));

    await userEvent.tab();
    expect(getOptions()).toHaveLength(4);

    rerender(getTree(false));
    expect(getOptions()).toEqual([]);

    rerender(getTree(true));
    expect(getOptions()).toEqual([]);
  });

  it('should show all options when the new value has the text of the query', async () => {
    const search = { value: 'Nova Logistics' };
    const { update } = renderSuggest({ root: { value: null }, search });

    await userEvent.tab();
    expect(getOptions()).toEqual(['Nova Logistics']);

    update({ root: { value: NOVA }, search });
    expect(getOptions()).toHaveLength(4);
  });

  it('should keep the text when the consumer passes an equal value', async () => {
    const { update } = renderSuggest({ root: { value: { ...NOVA } } });

    await userEvent.type(getField(), 'x');
    update({ root: { value: { ...NOVA } } });

    expect(getField()).toHaveValue('Nova Logisticsx');
  });

  it('should leave the text to the consumer when it controls the text', async () => {
    const { update, onTextChange } = renderSuggest({
      search: { value: 'no' },
    });

    await userEvent.type(getField(), 'r');
    expect(onTextChange).toHaveBeenCalledWith('nor');
    expect(getField()).toHaveValue('no');

    update({ root: { value: NOVA }, search: { value: 'no' } });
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
          root={{ value, onChange: setValue }}
          search={{ value: text, onChange: handleTextChange }}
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

  it('should start with the initial text as a query', async () => {
    renderSuggest({ search: { defaultValue: 'nova' } });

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
      <Suggest value={value} onChange={handleChange}>
        <Suggest.Field
          theme={SuggestFieldTheme}
          value={text}
          onChange={handleTextChange}
        >
          <Suggest.Input
            ref={fieldRef}
            theme={InputLightTheme}
            aria-label="Lead"
            isDisabled={isCreating}
          />
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme}>
          {renderItems([BLUE_HARBOR])}
          <Suggest.Item
            item={{
              value: CREATE,
              option: `Create new lead ${text}`,
              title: text,
            }}
            theme={SuggestItemTheme}
          />
          <Suggest.Empty theme={SuggestEmptyTheme}>
            Lead not found
          </Suggest.Empty>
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
      expect(getOptions()).toEqual([]);

      await act(async () => answer({ value: 42, option: 'Acme Inc' }));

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

  it('should name the list after the placeholder with a completion', async () => {
    renderSuggest({
      search: { isAutocompleteEnabled: true },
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
          <Copy key={index}>
            <Copy.Field theme={SuggestFieldTheme}>
              <Copy.Input theme={InputLightTheme} aria-label="Company" />
            </Copy.Field>
            <Copy.List theme={SuggestListTheme}>
              <Copy.Item item={NOVA} theme={SuggestItemTheme} />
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
        <Suggest.Group key={title} {...props}>
          <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
            {title}
          </Suggest.GroupTitle>
          {renderItems(items)}
        </Suggest.Group>
      )),
    });

  const getViewport = () =>
    screen.getByRole('listbox').closest('[class*="viewport"]');

  const isRow = (element: Element) =>
    element.matches('li[title], [role="presentation"][title]');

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
    [screen.getByText('Partners'), screen.getByText('Nova Logistics')].forEach(
      (target, index) => {
        fireEvent.pointerDown(target);
        fireEvent.click(target, { detail: index + 1 });
      }
    );

    expect(getViewport()?.scrollTop).toBe(3 * ROW_HEIGHT);
    expect(onChange).not.toHaveBeenCalled();
    expect(getOptions()).toHaveLength(4);
  });

  it('should follow a new stickyTitles while the list is open', async () => {
    const children = GROUPS.map(({ title, items }) => (
      <Suggest.Group key={title}>
        <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
          {title}
        </Suggest.GroupTitle>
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
});
