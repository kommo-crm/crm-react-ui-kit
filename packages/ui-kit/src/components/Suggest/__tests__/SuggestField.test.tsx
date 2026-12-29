import '@ui-kit/tests/unit/resizeObserver';

import { readFileSync } from 'fs';
import { join } from 'path';

import React, {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactElement,
  useEffect,
  useRef,
  useState,
} from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  InlineInput,
  InlineInputPrimaryTheme,
} from '@ui-kit/components/InlineInput';
import { Input, InputLightTheme } from '@ui-kit/components/Input';
import { TextArea, TextareaLightTheme } from '@ui-kit/components/TextArea';

import {
  BLUE_HARBOR,
  createRect,
  getCompletion,
  getCompletionNode,
  getOptions,
  ITEMS,
  NORTHWIND,
  NOVA,
  queryPanel,
  querySpinner,
  renderItems,
} from '@ui-kit/tests/unit/suggestTree';

import {
  Suggest,
  SuggestEmptyTheme,
  type SuggestFieldProps,
  SuggestFieldTheme,
  type SuggestItem,
  SuggestListTheme,
  type SuggestProps,
} from '..';

import '@testing-library/jest-dom';

type NativeField = HTMLInputElement | HTMLTextAreaElement;

const getNative = () =>
  screen.getByLabelText<NativeField>('Company', {
    selector: 'input, textarea',
  });

interface RenderOptions {
  /**
   * Props of the root.
   */
  root?: Partial<SuggestProps>;
  /**
   * Props of `Suggest.Field`.
   */
  search?: Partial<SuggestFieldProps>;
}

const renderField = (
  children: ReactElement,
  { root, search }: RenderOptions = {}
) => {
  const onChange = jest.fn();
  const onTextChange = jest.fn();
  const onOpenChange = jest.fn();
  const getTree = (child: ReactElement, next: RenderOptions) => (
    <>
      <Suggest onChange={onChange} onOpenChange={onOpenChange} {...next.root}>
        <Suggest.Field
          {...({
            theme: SuggestFieldTheme,
            onChange: onTextChange,
            ...next.search,
          } as SuggestFieldProps)}
        >
          {child}
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme} data-testid="panel">
          {renderItems(ITEMS)}
        </Suggest.List>
      </Suggest>
      <button type="button">Next</button>
    </>
  );
  const view = render(getTree(children, { root, search }));

  return {
    onChange,
    onTextChange,
    onOpenChange,
    update: (child: ReactElement, next: RenderOptions = {}) =>
      view.rerender(getTree(child, next)),
  };
};

const FIELDS: [string, ReactElement][] = [
  [
    'Suggest.Input',
    <Suggest.Input key="0" theme={InputLightTheme} aria-label="Company" />,
  ],
  [
    'Suggest.InlineInput',
    <Suggest.InlineInput
      key="1"
      theme={InlineInputPrimaryTheme}
      aria-label="Company"
    />,
  ],
  [
    'Suggest.TextArea',
    <Suggest.TextArea
      key="2"
      theme={TextareaLightTheme}
      aria-label="Company"
    />,
  ],
  ['Input', <Input key="3" theme={InputLightTheme} aria-label="Company" />],
  [
    'InlineInput',
    <InlineInput
      key="4"
      theme={InlineInputPrimaryTheme}
      aria-label="Company"
    />,
  ],
  [
    'TextArea',
    <TextArea key="5" theme={TextareaLightTheme} aria-label="Company" />,
  ],
  ['input', <input key="6" aria-label="Company" />],
  ['textarea', <textarea key="7" aria-label="Company" />],
];

const INPUT = <input aria-label="Company" />;

const TEXTAREA = <textarea aria-label="Company" />;

describe('Suggest.Field', () => {
  it.each(FIELDS)(
    'should search and select with the mouse and Enter in %s',
    async (_, field) => {
      const { onChange, onTextChange } = renderField(field);

      await userEvent.type(getNative(), 'nova');
      expect(getOptions()).toEqual(['Nova Logistics']);

      await userEvent.click(screen.getByText('Nova Logistics'));
      expect(getNative()).toHaveValue('Nova Logistics');
      expect(getNative()).toHaveFocus();
      expect(queryPanel()).not.toBeInTheDocument();

      await userEvent.clear(getNative());
      await userEvent.type(getNative(), 'blue{Enter}');
      expect(getNative()).toHaveValue('Blue Harbor');
      expect(onChange.mock.calls).toEqual([[NOVA], [BLUE_HARBOR]]);
      expect(onTextChange).toHaveBeenLastCalledWith('Blue Harbor');
    }
  );

  const Controlled = ({ children }: { children: ReactElement }) => {
    const [text, setText] = useState('Nva');

    const handleChange = (next: string) => setText(next);

    return (
      <Suggest>
        <Suggest.Field
          theme={SuggestFieldTheme}
          value={text}
          onChange={handleChange}
        >
          {children}
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme}>
          {renderItems(ITEMS)}
        </Suggest.List>
      </Suggest>
    );
  };

  it.each([
    ['controlled', <Controlled key="0">{INPUT}</Controlled>],
    [
      'uncontrolled',
      <Suggest key="1">
        <Suggest.Field theme={SuggestFieldTheme} defaultValue="Nva">
          {INPUT}
        </Suggest.Field>
      </Suggest>,
    ],
  ])(
    'should keep the caret in the middle of a %s text',
    async (_, children) => {
      render(children);

      await userEvent.type(getNative(), 'o', {
        initialSelectionStart: 1,
        initialSelectionEnd: 1,
      });

      expect(getNative()).toHaveValue('Nova');
      expect(getNative().selectionStart).toBe(2);
    }
  );

  it('should not send the text of the selected option when a controlled text changes', async () => {
    const onSearch = jest.fn();

    const Search = () => {
      const [text, setText] = useState('Nova');

      const handleChange = (next: string) => setText(next);

      return (
        <Suggest defaultValue={{ value: 1, option: 'Nova' }}>
          <Suggest.Field
            theme={SuggestFieldTheme}
            value={text}
            onChange={handleChange}
            filter={null}
            onSearch={onSearch}
          >
            {INPUT}
          </Suggest.Field>
          <Suggest.List theme={SuggestListTheme}>
            {renderItems(ITEMS)}
          </Suggest.List>
        </Suggest>
      );
    };

    render(<Search />);
    await userEvent.type(getNative(), 'x');

    expect(onSearch.mock.calls).toEqual([['Novax']]);
  });

  it('should run the handlers of the field, onChange before its own one', async () => {
    const handlers = {
      onChange: jest.fn(),
      onFocus: jest.fn(),
      onBlur: jest.fn(),
      onClick: jest.fn(),
      onKeyDown: jest.fn(),
    };
    const { onTextChange } = renderField(
      <input aria-label="Company" {...handlers} />
    );

    await userEvent.type(getNative(), 'nova{Enter}');
    act(() => getNative().blur());

    expect(getNative()).toHaveValue('Nova Logistics');
    expect(handlers.onChange).toHaveBeenCalledTimes(4);
    expect(handlers.onFocus).toHaveBeenCalledTimes(1);
    expect(handlers.onBlur).toHaveBeenCalledTimes(1);
    expect(handlers.onClick).toHaveBeenCalledTimes(1);
    expect(handlers.onKeyDown).toHaveBeenCalledTimes(5);
    expect(handlers.onChange.mock.invocationCallOrder[0]).toBeLessThan(
      onTextChange.mock.invocationCallOrder[0]
    );
  });

  it('should ignore a change that the field has prevented', () => {
    const { onTextChange } = renderField(
      <input
        aria-label="Company"
        onChange={(event) => {
          if (event.target.value === 'no') {
            event.preventDefault();
          }
        }}
      />
    );

    fireEvent.change(getNative(), { target: { value: 'no' } });
    expect(onTextChange).not.toHaveBeenCalled();

    fireEvent.change(getNative(), { target: { value: 'nov' } });
    expect(onTextChange.mock.calls).toEqual([['nov']]);
  });

  it('should give its class, ref and attributes to the element around the field', () => {
    const ref = React.createRef<HTMLDivElement>();
    const fieldRef = React.createRef<HTMLInputElement>();

    render(
      <Suggest>
        <Suggest.Field
          ref={ref}
          theme={SuggestFieldTheme}
          className="custom"
          data-testid="field"
        >
          <input ref={fieldRef} aria-label="Company" />
        </Suggest.Field>
      </Suggest>
    );

    expect(ref.current).toBe(screen.getByTestId('field'));
    expect(ref.current).toHaveClass('custom');
    expect(ref.current).toContainElement(fieldRef.current);
    expect(fieldRef.current).toBe(getNative());
  });
});

describe('Suggest.Field with an element that does not fit', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const Box = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'input'>>(
    (props, ref) => (
      <div ref={ref}>
        <input {...props} />
      </div>
    )
  );

  Box.displayName = 'Box';

  it.each<[string, ReactElement | ReactElement[], string]>([
    [
      'a ref on another element',
      <Box key="0" aria-label="Company" />,
      'The field in `Suggest.Field` must pass `ref` to an `input` or a `textarea`',
    ],
    [
      'a fragment',
      <React.Fragment key="1">{INPUT}</React.Fragment>,
      '`Suggest.Field` must have one element inside, the field',
    ],
    [
      'two elements',
      [<input key="a" />, <input key="b" />],
      '`Suggest.Field` must have one element inside, the field',
    ],
  ])('should name the mistake for %s', (_, children, message) => {
    expect(() => renderField(children as ReactElement)).toThrow(message);
  });

  it('should stay closed for a component without forwardRef', async () => {
    const Plain = (props: ComponentPropsWithoutRef<'input'>) => (
      <input {...props} aria-label="Company" />
    );
    const { onTextChange } = renderField(<Plain />);

    await userEvent.type(getNative(), 'no');

    expect(onTextChange).toHaveBeenLastCalledWith('no');
    expect(getNative()).toHaveValue('no');
    expect(queryPanel()).not.toBeInTheDocument();
    expect(jest.mocked(console.error).mock.calls.flat().join(' ')).toContain(
      'forwardRef'
    );
  });

  it.each([
    ['Suggest.Input', FIELDS[0][1]],
    ['Suggest.InlineInput', FIELDS[1][1]],
    ['Suggest.TextArea', FIELDS[2][1]],
  ])('should name %s outside Suggest.Field', (name, field) => {
    expect(() => render(<Suggest>{field}</Suggest>)).toThrow(
      `\`${name}\` must be used within \`Suggest.Field\``
    );
  });
});

describe('Suggest.Field that cannot be changed', () => {
  const LOCKED: [string, ReactElement][] = [
    [
      'Suggest.Input isDisabled',
      <Suggest.Input
        key="0"
        theme={InputLightTheme}
        aria-label="Company"
        isDisabled
      />,
    ],
    [
      'Suggest.InlineInput isReadonly',
      <Suggest.InlineInput
        key="1"
        theme={InlineInputPrimaryTheme}
        aria-label="Company"
        isReadonly
      />,
    ],
    [
      'Suggest.TextArea isReadOnly',
      <Suggest.TextArea
        key="2"
        theme={TextareaLightTheme}
        aria-label="Company"
        isReadOnly
      />,
    ],
    [
      'Suggest.TextArea isDisabled',
      <Suggest.TextArea
        key="3"
        theme={TextareaLightTheme}
        aria-label="Company"
        isDisabled
      />,
    ],
    ['input disabled', <input key="4" aria-label="Company" disabled />],
  ];

  it.each(LOCKED)(
    'should stay closed and leave the keys with %s',
    async (_, field) => {
      const { onOpenChange } = renderField(field);

      await userEvent.click(getNative());
      act(() => getNative().focus());

      expect(fireEvent.keyDown(getNative(), { key: 'ArrowDown' })).toBe(true);
      expect(queryPanel()).not.toBeInTheDocument();
      expect(onOpenChange).not.toHaveBeenCalled();
    }
  );

  it.each([{ isDefaultOpen: true }, { isOpen: true }])(
    'should not show the list with %p',
    (root) => {
      const { onOpenChange } = renderField(LOCKED[0][1], { root });

      expect(queryPanel()).not.toBeInTheDocument();
      expect(onOpenChange.mock.calls).toEqual([[false]]);
    }
  );

  /**
   * jsdom does not move the focus out of a disabled field, so we check the call.
   */
  it('should lose the focus only when it is disabled', async () => {
    const { update } = renderField(<input aria-label="Company" />);
    const blur = jest.spyOn(getNative(), 'blur');

    await userEvent.click(getNative());
    update(<input aria-label="Company" readOnly />);
    expect(queryPanel()).not.toBeInTheDocument();
    expect(blur).not.toHaveBeenCalled();

    update(<input aria-label="Company" disabled />);
    expect(blur).toHaveBeenCalled();
  });

  describe('and changes together with an action of the consumer', () => {
    type Action = (field: HTMLInputElement) => void;

    interface LockedProps {
      isLocked: boolean;
      kind: 'disabled' | 'readOnly' | 'fieldset';
      action: Action;
      onChange?: (item: SuggestItem | null) => void;
    }

    /**
     * Runs the action in the effect of the render that locks or unlocks
     * the field.
     */
    const Locked = ({ isLocked, kind, action, onChange }: LockedProps) => {
      const fieldRef = useRef<HTMLInputElement>(null);
      const wasLockedRef = useRef(isLocked);

      useEffect(() => {
        if (wasLockedRef.current !== isLocked && fieldRef.current) {
          action(fieldRef.current);
        }

        wasLockedRef.current = isLocked;
      }, [isLocked, action]);

      return (
        <fieldset disabled={kind === 'fieldset' && isLocked}>
          <Suggest defaultValue={NORTHWIND} onChange={onChange}>
            <Suggest.Field theme={SuggestFieldTheme}>
              <Suggest.Input
                ref={fieldRef}
                theme={InputLightTheme}
                aria-label="Company"
                isDisabled={kind === 'disabled' && isLocked}
                isReadonly={kind === 'readOnly' && isLocked}
              />
            </Suggest.Field>
            <Suggest.List theme={SuggestListTheme} data-testid="panel">
              {renderItems(ITEMS)}
            </Suggest.List>
          </Suggest>
          <button type="button">Next</button>
        </fieldset>
      );
    };

    const focus: Action = (field) => field.focus();
    const click: Action = (field) => field.click();
    const leave: Action = () => screen.getByText('Next').focus();

    it.each([
      ['disabled', 'focus', focus],
      ['disabled', 'click', click],
      ['readOnly', 'focus', focus],
      ['readOnly', 'click', click],
      ['fieldset', 'focus', focus],
    ] as const)(
      'should open when it is no longer %s and gets a %s',
      (kind, _, action) => {
        const { rerender } = render(
          <Locked isLocked kind={kind} action={action} />
        );

        rerender(<Locked isLocked={false} kind={kind} action={action} />);

        expect(queryPanel()).toBeInTheDocument();
      }
    );

    it('should not end the edit when it gets readOnly and loses the focus', () => {
      const onChange = jest.fn();
      const props = { kind: 'readOnly', action: leave, onChange } as const;
      const { rerender } = render(<Locked isLocked={false} {...props} />);

      act(() => getNative().focus());
      fireEvent.change(getNative(), { target: { value: 'Nova' } });
      expect(getOptions()).toEqual(['Nova Logistics']);

      rerender(<Locked isLocked {...props} />);

      expect(screen.getByText('Next')).toHaveFocus();
      expect(getNative()).toHaveValue('Nova');
      expect(queryPanel()).not.toBeInTheDocument();
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  it('should follow the fieldset around it', async () => {
    const getTree = (isDisabled: boolean) => (
      <fieldset disabled={isDisabled}>
        <Suggest>
          <Suggest.Field theme={SuggestFieldTheme}>{INPUT}</Suggest.Field>
          <Suggest.List theme={SuggestListTheme} data-testid="panel">
            {renderItems(ITEMS)}
          </Suggest.List>
        </Suggest>
      </fieldset>
    );
    const { rerender } = render(getTree(true));

    fireEvent.focus(getNative());
    expect(queryPanel()).not.toBeInTheDocument();

    rerender(getTree(false));
    await userEvent.click(getNative());
    expect(queryPanel()).toBeInTheDocument();
  });

  it.each(['disabled', 'fieldset'])(
    'should close when the page turns the field off without a render, %s',
    async (kind) => {
      const onOpenChange = jest.fn();

      render(
        <fieldset data-testid="fieldset">
          <Suggest onOpenChange={onOpenChange}>
            <Suggest.Field theme={SuggestFieldTheme}>{INPUT}</Suggest.Field>
            <Suggest.List theme={SuggestListTheme} data-testid="panel">
              {renderItems(ITEMS)}
            </Suggest.List>
          </Suggest>
        </fieldset>
      );
      await userEvent.click(getNative());
      expect(queryPanel()).toBeInTheDocument();

      const target =
        kind === 'fieldset' ? screen.getByTestId('fieldset') : getNative();

      await act(async () => target.setAttribute('disabled', ''));

      expect(queryPanel()).not.toBeInTheDocument();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    }
  );

  it('should close when the field turns itself off', async () => {
    const Saving = forwardRef<
      HTMLInputElement,
      ComponentPropsWithoutRef<'input'>
    >((props, ref) => {
      const [isSaving, setIsSaving] = useState(false);

      return (
        <>
          <input {...props} ref={ref} disabled={isSaving} />
          <button type="button" onClick={() => setIsSaving(true)}>
            Save
          </button>
        </>
      );
    });

    Saving.displayName = 'Saving';

    const { onOpenChange } = renderField(<Saving aria-label="Company" />);

    await userEvent.click(getNative());
    expect(getOptions()).toHaveLength(4);

    await act(async () => {
      fireEvent.click(screen.getByText('Save'), { detail: 0 });
    });

    expect(queryPanel()).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });
});

describe('Suggest.Field place of the list', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  /**
   * jsdom has no layout: the native field is 200 px wide, its frame 300 px.
   */
  const mockWidths = () => {
    const spy = jest.spyOn(Element.prototype, 'getBoundingClientRect');

    spy.mockImplementation(() => {
      const element = spy.mock.contexts.at(-1) as Element;

      return createRect(0, 36, element.matches('input, textarea') ? 200 : 300);
    });
  };

  it.each([
    [FIELDS[0], '300px'],
    [FIELDS[1], '300px'],
    [FIELDS[2], '300px'],
    [FIELDS[3], '200px'],
    [FIELDS[6], '200px'],
    [FIELDS[7], '200px'],
  ])('should be as wide as the field, %#', async ([, field], width) => {
    renderField(field);
    mockWidths();
    await userEvent.tab();

    expect(queryPanel()).toHaveStyle({ width });
  });

  it('should follow another field', async () => {
    const { update } = renderField(FIELDS[0][1]);

    mockWidths();
    update(INPUT);
    await userEvent.tab();
    expect(queryPanel()).toHaveStyle({ width: '200px' });
  });
});

describe('Fields of the kit', () => {
  const FIELDS_OF_KIT = FIELDS.slice(0, 3);

  it.each(FIELDS_OF_KIT)(
    'should show a spinner in %s while loading and during the pause',
    async (_, field) => {
      const { update } = renderField(field, { root: { isLoading: true } });

      expect(querySpinner()).toBeInTheDocument();

      const search = {
        filter: null,
        onSearch: jest.fn(),
        searchDelay: 10000,
      };

      update(field, { search });
      expect(querySpinner()).not.toBeInTheDocument();

      await userEvent.type(getNative(), 'n');
      expect(querySpinner()).toBeInTheDocument();

      await userEvent.clear(getNative());
      expect(querySpinner()).not.toBeInTheDocument();
    }
  );

  it('should show no spinner in a field of the consumer', () => {
    renderField(INPUT, { root: { isLoading: true } });

    expect(querySpinner()).not.toBeInTheDocument();
  });

  it.each(FIELDS_OF_KIT)(
    'should keep the placeholder of %s in focus unless it is turned off',
    (_, field) => {
      const { update } = renderField(field);
      const visibleClass = getNative().className;

      update(React.cloneElement(field, { isPlaceholderVisibleOnFocus: false }));

      expect(visibleClass).toContain('placeholder_visible');
      expect(getNative().className).not.toContain('placeholder_visible');
    }
  );
});

describe('Suggest.Field completion', () => {
  const search = { isAutocompleteEnabled: true };

  it.each([FIELDS[0], FIELDS[1], FIELDS[3], FIELDS[6]])(
    'should complete the text of %s',
    async (_, field) => {
      renderField(field, { search });
      await userEvent.type(getNative(), 'no');

      expect(getNative()).toHaveAttribute('aria-autocomplete', 'both');
      expect(getCompletion()).toBe('rthwind Traders');
    }
  );

  it.each([FIELDS[2], FIELDS[7]])(
    'should not complete the text of %s',
    async (_, field) => {
      renderField(field, { search });
      await userEvent.type(getNative(), 'no');

      expect(getOptions()).toHaveLength(2);
      expect(getNative()).toHaveAttribute('aria-autocomplete', 'list');
      expect(getCompletionNode()).not.toBeInTheDocument();
    }
  );

  it.each([
    ['center', 'ltr', 'hidden'],
    ['end', 'ltr', 'hidden'],
    ['right', 'ltr', 'hidden'],
    ['left', 'rtl', 'hidden'],
    ['right', 'rtl', 'visible'],
    ['left', 'ltr', 'visible'],
  ] as const)(
    'should be placed after a text aligned to the start only: %s, %s',
    async (textAlign, direction, visibility) => {
      renderField(
        <input aria-label="Company" style={{ textAlign, direction }} />,
        { search }
      );
      await userEvent.type(getNative(), 'no');

      expect(getCompletionNode()).toHaveStyle({ visibility });
    }
  );
});

describe('Suggest.Field roles', () => {
  it('should be a combobox for a single-line field', async () => {
    renderField(INPUT);

    expect(getNative()).toHaveRole('combobox');
    expect(getNative()).toHaveAttribute('aria-expanded', 'false');
    expect(getNative()).not.toHaveAttribute('aria-haspopup');
  });

  it('should stay a textbox for a textarea', async () => {
    renderField(TEXTAREA);
    await userEvent.tab();

    const list = screen.getByRole('listbox', { name: 'Company' });
    const [option] = screen.getAllByRole('option');

    expect(getNative()).toHaveRole('textbox');
    expect(getNative()).not.toHaveAttribute('role');
    expect(getNative()).not.toHaveAttribute('aria-expanded');
    expect(getNative()).toHaveAttribute('aria-haspopup', 'listbox');
    expect(getNative()).toHaveAttribute('aria-autocomplete', 'list');
    expect(getNative()).toHaveAttribute('aria-controls', list.id);
    expect(getNative()).toHaveAttribute('aria-activedescendant', option.id);
  });
});

describe('Suggest.Field keys of a textarea', () => {
  const press = (key: string, init = {}) =>
    fireEvent.keyDown(getNative(), { key, ...init });

  it('should go through the options and select with Enter in an open list', async () => {
    const { onChange } = renderField(TEXTAREA);

    await userEvent.click(getNative());
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(onChange.mock.calls).toEqual([[BLUE_HARBOR]]);
    expect(getNative()).toHaveValue('Blue Harbor');
    expect(queryPanel()).not.toBeInTheDocument();
  });

  it('should leave the arrows and Enter to the text in a closed list', async () => {
    const { onChange } = renderField(TEXTAREA);

    await userEvent.click(getNative());
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(press('ArrowUp')).toBe(true);
    expect(press('ArrowDown')).toBe(true);
    expect(queryPanel()).not.toBeInTheDocument();

    await userEvent.keyboard('{Enter}{Enter}');
    expect(getNative()).toHaveValue('Blue Harbor\n\n');
    expect(queryPanel()).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledTimes(1);

    /**
     * Another input opens the list again.
     */
    await userEvent.keyboard('{Backspace}');
    expect(getOptions()).toEqual(['Blue Harbor']);
  });

  it('should always break the line on Shift+Enter', async () => {
    const { onChange } = renderField(TEXTAREA);

    await userEvent.type(getNative(), 'no');
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    expect(getNative()).toHaveValue('no\n');
    expect(getOptions()).toHaveLength(2);

    await userEvent.keyboard('{Escape}{Shift>}{Enter}{/Shift}');
    expect(getNative()).toHaveValue('no\n\n');
    expect(queryPanel()).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(['ctrlKey', 'altKey', 'metaKey'])(
    'should close without a selection on Enter with %s',
    async (modifier) => {
      const { onChange } = renderField(TEXTAREA, {
        root: { defaultValue: NOVA },
      });

      await userEvent.type(getNative(), '{Backspace}');
      expect(getOptions()).toHaveLength(1);

      expect(press('Enter', { [modifier]: true })).toBe(true);
      expect(queryPanel()).not.toBeInTheDocument();
      expect(getNative()).toHaveValue('Nova Logistic');
      expect(onChange).not.toHaveBeenCalled();
    }
  );

  it('should add no line with a held Enter that has selected an option', async () => {
    renderField(TEXTAREA);

    await userEvent.click(getNative());
    expect(press('Enter')).toBe(false);
    expect(press('Enter', { repeat: true })).toBe(false);

    /**
     * The next press and its repeats belong to the text.
     */
    expect(press('Enter')).toBe(true);
    expect(press('Enter', { repeat: true })).toBe(true);
  });

  it('should keep the text on Escape and end the edit on leaving', async () => {
    const { onChange, onTextChange } = renderField(TEXTAREA, {
      root: { defaultValue: NOVA },
    });

    await userEvent.type(getNative(), '{Backspace}');
    onTextChange.mockClear();

    expect(press('Escape')).toBe(false);
    expect(queryPanel()).not.toBeInTheDocument();
    expect(getNative()).toHaveValue('Nova Logistic');
    expect(onTextChange).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(press('Escape')).toBe(true);

    await userEvent.tab();
    expect(getNative()).toHaveValue('Nova Logistic');
    expect(onChange.mock.calls).toEqual([[null]]);
  });

  it('should leave the keys to the text while a row is in place of the options', async () => {
    render(
      <Suggest defaultValue={NORTHWIND}>
        <Suggest.Field theme={SuggestFieldTheme}>{TEXTAREA}</Suggest.Field>
        <Suggest.List theme={SuggestListTheme}>
          {renderItems(ITEMS)}
          <Suggest.Empty theme={SuggestEmptyTheme}>Nothing found</Suggest.Empty>
        </Suggest.List>
      </Suggest>
    );
    await userEvent.type(getNative(), 'zzz');
    expect(screen.getByRole('status')).toBeInTheDocument();

    expect(press('ArrowDown')).toBe(true);
    expect(press('Enter')).toBe(true);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('should send a pending query from an open list only', async () => {
    const onSearch = jest.fn();
    const { onChange } = renderField(TEXTAREA, {
      search: { filter: null, onSearch, searchDelay: 10000 },
    });

    await userEvent.click(getNative());
    await userEvent.keyboard('no');
    expect(press('Enter')).toBe(false);
    expect(onSearch.mock.calls).toEqual([['no']]);
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    expect(press('Enter')).toBe(true);
  });
});

describe('Suggest.TextArea', () => {
  /**
   * jsdom does not compute `calc()` with variables, so the declaration is read
   * from the rule that matches the field.
   */
  it('should always keep the place of the spinner free', () => {
    const styles = document.createElement('style');

    styles.textContent = readFileSync(
      join(__dirname, '../components/TextArea/SuggestTextArea.module.css'),
      'utf8'
    );
    document.head.append(styles);
    renderField(
      <Suggest.TextArea theme={TextareaLightTheme} aria-label="Company" />
    );

    const paddings = [...(styles.sheet?.cssRules ?? [])]
      .filter(
        (rule): rule is CSSStyleRule =>
          'selectorText' in rule &&
          getNative().matches(String(rule.selectorText))
      )
      .map(({ style }) => style.getPropertyValue('padding-right'))
      .filter(Boolean)
      .map((padding) => padding.replace(/\s+/g, ' '));

    styles.remove();

    expect(paddings).toEqual([
      'calc( var(--crm-ui-kit-textarea-padding-horizontal) + 20px + 8px )',
    ]);
  });
});
