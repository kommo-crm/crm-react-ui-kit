import React, { type CSSProperties, type ReactNode } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { noop } from '@ui-kit/utils';

import { Select, SelectItemTheme, SelectListTheme } from '..';

import { SelectItem } from '../Select.types';
import { SelectRootTheme } from '../Select.theme';
import { type ContentProps, useSelectListContext } from '../components/Content';
import { type OptionListProps } from '../components/OptionList';

/**
 * jsdom has no ResizeObserver, Radix ScrollArea inside the list needs one.
 */
class ResizeObserverMock {
  observe = noop;

  unobserve = noop;

  disconnect = noop;
}

beforeAll(() => {
  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    value: ResizeObserverMock,
  });
});

beforeEach(() => {
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    writable: true,
    value: noop,
  });
});

afterEach(() => {
  delete (Element.prototype as Partial<Element>).scrollIntoView;
});

/**
 * Style that the placement of the list box gives; undefined – the one
 * jsdom gives.
 */
let mockPlacementStyle: CSSProperties | undefined;

jest.mock('../components/List/hooks', () => {
  const hooks = jest.requireActual('../components/List/hooks');

  return {
    ...hooks,
    useListPlacement: (options: object) => {
      const placement = hooks.useListPlacement(options);

      return mockPlacementStyle
        ? { ...placement, style: mockPlacementStyle }
        : placement;
    },
  };
});

afterEach(() => {
  mockPlacementStyle = undefined;
});

const ITEMS: SelectItem[] = [
  { value: 'Option 1', option: 'Option 1' },
  { value: 'Option 2', option: 'Option 2' },
  { value: 'Option 3', option: 'Option 3' },
];

const renderOptions = () => {
  return ITEMS.map((item, index) => (
    <Select.Item
      theme={SelectItemTheme}
      key={item.value}
      item={item}
      index={index}
    />
  ));
};

interface OpenSelectProps {
  children: ReactNode;
  onChange?: (item: SelectItem) => void;
  onOpenChange?: (isOpened: boolean) => void;
}

const OpenSelect = (props: OpenSelectProps) => {
  const { children, onChange, onOpenChange } = props;

  return (
    <Select
      theme={SelectRootTheme}
      isDefaultOpen
      onChange={onChange}
      onOpenChange={onOpenChange}
    >
      <Select.Button theme={SelectButtonLightTheme} aria-label="select">
        <Select.Value placeholder="select" />
      </Select.Button>
      {children}
      <span>outside</span>
    </Select>
  );
};

const InContent = (props: { children: ReactNode }) => {
  const { children } = props;

  return (
    <OpenSelect>
      <Select.Content theme={SelectListTheme}>{children}</Select.Content>
    </OpenSelect>
  );
};

type TestContentProps = Partial<ContentProps> & {
  viewportProps?: Partial<OptionListProps>;
  footer?: ReactNode;
  onChange?: (item: SelectItem) => void;
};

const renderContent = (props: TestContentProps = {}) => {
  const { viewportProps, footer, onChange, ...contentProps } = props;

  return render(
    <OpenSelect onChange={onChange}>
      <Select.Content theme={SelectListTheme} className="box" {...contentProps}>
        <Select.Viewport {...viewportProps}>{renderOptions()}</Select.Viewport>
        <Select.Footer>{footer}</Select.Footer>
      </Select.Content>
    </OpenSelect>
  );
};

const queryBox = () => {
  return document.querySelector<HTMLElement>('.box');
};

/**
 * Renders the element and returns the error it throws, with the React log
 * of that error silenced.
 */
const getRenderError = (element: React.ReactElement) => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(noop);

  try {
    render(element);
  } catch (error) {
    return error;
  } finally {
    consoleError.mockRestore();
  }

  return null;
};

describe('Select.Content', () => {
  itFollowsComponentContract({
    component: Select.Content,
    displayName: 'Select.Content',
    props: {
      theme: SelectListTheme,
      children: <Select.Viewport>{renderOptions()}</Select.Viewport>,
    },
    wrapper: OpenSelect,
  });

  it('should render the parts in the order they are given', () => {
    render(
      <OpenSelect>
        <Select.Content theme={SelectListTheme} className="box">
          <Select.Footer>Footer</Select.Footer>
          <Select.Viewport>{renderOptions()}</Select.Viewport>
        </Select.Content>
      </OpenSelect>
    );

    const parts = Array.from(queryBox()?.children ?? []);

    expect(parts).toHaveLength(2);
    expect(parts[0]).toHaveTextContent('Footer');
    expect(parts[1]).toContainElement(screen.getByRole('list'));
  });

  it('should keep the keys and the click inside for a footer of the consumer above the options', async () => {
    const onChange = jest.fn();
    const DeadlineFooter = () => (
      <Select.Footer>
        <button type="button">Apply</button>
      </Select.Footer>
    );

    render(
      <OpenSelect onChange={onChange}>
        <Select.Content theme={SelectListTheme} className="box">
          <DeadlineFooter />
          <Select.Viewport>{renderOptions()}</Select.Viewport>
        </Select.Content>
      </OpenSelect>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(queryBox()).toBeInTheDocument();

    act(() => {
      screen.getByRole('list').focus();
    });
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expect(onChange).toHaveBeenCalledWith(ITEMS[1]);
  });

  it('should close the list on a click outside with a footer of the consumer above the options', async () => {
    const DeadlineFooter = () => <Select.Footer>Footer</Select.Footer>;

    render(
      <OpenSelect>
        <Select.Content theme={SelectListTheme} className="box">
          <DeadlineFooter />
          <Select.Viewport>{renderOptions()}</Select.Viewport>
        </Select.Content>
      </OpenSelect>
    );

    await userEvent.click(screen.getByText('outside'));

    expect(queryBox()).not.toBeInTheDocument();
  });

  it('should scroll the viewport, not the options, to the highlighted option', async () => {
    renderContent();

    const list = screen.getByRole('list');
    const viewport = list.closest('[data-radix-scroll-area-viewport]');
    const setViewportScroll = jest.fn();
    const setListScroll = jest.fn();

    Object.defineProperty(viewport, 'scrollTop', {
      configurable: true,
      get: () => 0,
      set: setViewportScroll,
    });
    Object.defineProperty(list, 'scrollTop', {
      configurable: true,
      get: () => 0,
      set: setListScroll,
    });

    act(() => {
      list.focus();
    });
    await userEvent.keyboard('{ArrowDown}');

    expect(setViewportScroll).toHaveBeenCalled();
    expect(setListScroll).not.toHaveBeenCalled();
  });

  it('should keep the style of the consumer on the list box', () => {
    renderContent({ style: { zIndex: 7 } });

    expect(queryBox()).toHaveStyle({ zIndex: 7 });
  });

  it('should put the placement of the list box over the style of the consumer', () => {
    mockPlacementStyle = { top: '10px', left: '20px' };

    renderContent({ style: { zIndex: 7, top: '1px' } });

    expect(queryBox()).toHaveStyle({ zIndex: 7, top: '10px', left: '20px' });
  });

  it('should run the click handler of the consumer and keep the list open on a click inside', async () => {
    const onClickCapture = jest.fn();

    renderContent({ onClickCapture, footer: 'Footer' });

    await userEvent.click(screen.getByText('Footer'));

    expect(onClickCapture).toHaveBeenCalledTimes(1);
    expect(queryBox()).toBeInTheDocument();

    await userEvent.click(screen.getByText('outside'));

    expect(queryBox()).not.toBeInTheDocument();
  });

  it('should run the press handlers of the consumer next to the press handling of the list', async () => {
    const onPointerDownCapture = jest.fn();
    const onMouseDown = jest.fn();

    renderContent({ onPointerDownCapture, onMouseDown, footer: 'Footer' });

    await act(() => new Promise((resolve) => setTimeout(resolve)));

    const footer = screen.getByText('Footer');

    fireEvent.pointerDown(footer);

    const isPressLeft = fireEvent.mouseDown(footer);

    fireEvent.click(screen.getByText('outside'), { detail: 1 });

    expect(onPointerDownCapture).toHaveBeenCalledTimes(1);
    expect(onMouseDown).toHaveBeenCalledTimes(1);
    expect(isPressLeft).toBe(false);
    expect(queryBox()).toBeInTheDocument();
  });

  it('should leave a press to the consumer that prevents its default', async () => {
    renderContent({
      onMouseDown: (event) => event.preventDefault(),
      footer: <button type="button">Apply</button>,
    });

    const list = screen.getByRole('list');
    const apply = screen.getByRole('button', { name: 'Apply' });

    act(() => {
      list.focus();
    });
    fireEvent.mouseDown(apply);
    act(() => {
      list.blur();
    });
    fireEvent.mouseUp(apply);
    await act(() => new Promise((resolve) => setTimeout(resolve)));

    expect(document.body).toHaveFocus();
  });

  it('should run the focus handlers of the consumer and close the list when the focus leaves it', async () => {
    const onFocusCapture = jest.fn();
    const onBlurCapture = jest.fn();

    render(
      <>
        <OpenSelect>
          <Select.Content
            theme={SelectListTheme}
            className="box"
            onFocusCapture={onFocusCapture}
            onBlurCapture={onBlurCapture}
          >
            <Select.Viewport>{renderOptions()}</Select.Viewport>
            <Select.Footer>
              <input aria-label="field" />
            </Select.Footer>
          </Select.Content>
        </OpenSelect>
        <button type="button">next</button>
      </>
    );

    await userEvent.click(screen.getByRole('textbox', { name: 'field' }));

    expect(onFocusCapture).toHaveBeenCalled();

    await userEvent.tab();

    expect(screen.getByRole('button', { name: 'next' })).toHaveFocus();
    expect(onBlurCapture).toHaveBeenCalled();
    expect(queryBox()).not.toBeInTheDocument();
  });

  it('should ignore the keys of the list while it has no options', async () => {
    const Field = () => {
      const { onKeyDown, highlightOption } = useSelectListContext('Field');

      return (
        <input
          aria-label="field"
          onChange={() => highlightOption(0)}
          onKeyDown={onKeyDown}
        />
      );
    };

    render(
      <OpenSelect>
        <Select.Content theme={SelectListTheme} className="box">
          <Select.Footer>
            <Field />
          </Select.Footer>
        </Select.Content>
      </OpenSelect>
    );

    await userEvent.click(screen.getByRole('textbox', { name: 'field' }));
    await userEvent.keyboard('x{ArrowDown}{Enter}');

    expect(queryBox()).toBeInTheDocument();
  });

  it.each([
    ['a fraction', 1.5],
    ['NaN', NaN],
  ])('should ignore a highlight index that is %s', async (_, index) => {
    const onChange = jest.fn();

    const Field = () => {
      const { onKeyDown, highlightOption } = useSelectListContext('Field');

      return (
        <input
          aria-label="field"
          onChange={() => highlightOption(index)}
          onKeyDown={onKeyDown}
        />
      );
    };

    renderContent({ onChange, footer: <Field /> });

    await userEvent.click(screen.getByRole('textbox', { name: 'field' }));
    await userEvent.keyboard('x{ArrowDown}{Enter}');

    expect(onChange).toHaveBeenCalledWith(ITEMS[0]);
  });

  it('should throw outside Select', () => {
    const error = getRenderError(
      <Select.Content theme={SelectListTheme}>
        <Select.Footer>Footer</Select.Footer>
      </Select.Content>
    );

    expect(error).toEqual(
      new Error('`Select.Content` must be used within `Select`')
    );
  });
});

describe('Select.Content keys', () => {
  const FooterField = () => {
    const { onKeyDown } = useSelectListContext('FooterField');

    return <input aria-label="field" onKeyDown={onKeyDown} />;
  };

  it('should close the list on Escape from a part and return the focus to the button', async () => {
    renderContent({ footer: <input aria-label="field" /> });

    await userEvent.click(screen.getByRole('textbox', { name: 'field' }));
    await userEvent.keyboard('{Escape}');

    expect(queryBox()).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'select' })).toHaveFocus();
  });

  it('should report one closing on Escape from the options', async () => {
    const onOpenChange = jest.fn();

    render(
      <OpenSelect onOpenChange={onOpenChange}>
        <Select.Content theme={SelectListTheme} className="box">
          <Select.Viewport>{renderOptions()}</Select.Viewport>
        </Select.Content>
      </OpenSelect>
    );

    await userEvent.keyboard('{Escape}');

    expect(queryBox()).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('should report one closing on Escape from a part that passes its keys to the options', async () => {
    const onOpenChange = jest.fn();

    render(
      <OpenSelect onOpenChange={onOpenChange}>
        <Select.Content theme={SelectListTheme} className="box">
          <Select.Viewport>{renderOptions()}</Select.Viewport>
          <Select.Footer>
            <FooterField />
          </Select.Footer>
        </Select.Content>
      </OpenSelect>
    );

    await userEvent.click(screen.getByRole('textbox', { name: 'field' }));
    await userEvent.keyboard('{Escape}');

    expect(queryBox()).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('should leave Space to a part that passes its keys to the options', async () => {
    const onChange = jest.fn();

    renderContent({ onChange, footer: <FooterField /> });

    const field = screen.getByRole('textbox', { name: 'field' });

    await userEvent.click(field);
    await userEvent.keyboard('{ArrowDown}a b');

    expect(field).toHaveValue('a b');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should close the list on Escape from the options whatever key code it has', async () => {
    const onOpenChange = jest.fn();

    render(
      <OpenSelect onOpenChange={onOpenChange}>
        <Select.Content theme={SelectListTheme} className="box">
          <Select.Viewport>{renderOptions()}</Select.Viewport>
        </Select.Content>
      </OpenSelect>
    );

    const list = within(queryBox() as HTMLElement).getByRole('list');

    fireEvent.keyDown(list, { key: 'Escape', code: 'CapsLock' });

    expect(queryBox()).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('should keep the list open on a key in the place of Escape that is not Escape', () => {
    renderContent();

    fireEvent.keyDown(screen.getByRole('list'), { key: 'q', code: 'Escape' });

    expect(queryBox()).toBeInTheDocument();
  });

  it('should leave Escape unhandled when the open state is controlled', async () => {
    const isEscapePrevented = jest.fn();

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        isEscapePrevented(event.defaultPrevented);
      }
    };

    document.addEventListener('keydown', handleDocumentKeyDown);

    render(
      <Select theme={SelectRootTheme} isOpen>
        <Select.Button theme={SelectButtonLightTheme} aria-label="select">
          <Select.Value placeholder="select" />
        </Select.Button>
        <Select.Content theme={SelectListTheme} className="box">
          <Select.Viewport>{renderOptions()}</Select.Viewport>
          <Select.Footer>
            <input aria-label="field" />
          </Select.Footer>
        </Select.Content>
      </Select>
    );

    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('textbox', { name: 'field' }));
    await userEvent.keyboard('{Escape}');

    document.removeEventListener('keydown', handleDocumentKeyDown);

    expect(queryBox()).toBeInTheDocument();
    expect(isEscapePrevented.mock.calls).toEqual([[false], [false]]);
  });

  it('should focus the options that render after the list opened', () => {
    const LateOptions = (props: { isLoaded: boolean; field?: ReactNode }) => {
      const { isLoaded, field } = props;

      return (
        <OpenSelect>
          <Select.Content theme={SelectListTheme} className="box">
            {isLoaded ? (
              <Select.Viewport>{renderOptions()}</Select.Viewport>
            ) : (
              <span>Loading</span>
            )}
            <Select.Footer>{field}</Select.Footer>
          </Select.Content>
        </OpenSelect>
      );
    };

    const { rerender } = render(<LateOptions isLoaded={false} />);

    rerender(<LateOptions isLoaded />);

    expect(within(queryBox() as HTMLElement).getByRole('list')).toHaveFocus();
  });

  it('should keep the focus that a part above the options takes when the box opens', () => {
    const focusOnMount = (node: HTMLInputElement | null) => {
      node?.focus();
    };

    render(
      <OpenSelect>
        <Select.Content theme={SelectListTheme} className="box">
          <input aria-label="search" ref={focusOnMount} />
          <Select.Viewport>{renderOptions()}</Select.Viewport>
        </Select.Content>
      </OpenSelect>
    );

    expect(screen.getByRole('textbox', { name: 'search' })).toHaveFocus();
  });

  it('should keep the focus that a part of the box holds when the options render', () => {
    const LateOptions = (props: { isLoaded: boolean }) => {
      const { isLoaded } = props;

      return (
        <OpenSelect>
          <Select.Content theme={SelectListTheme} className="box">
            {isLoaded && <Select.Viewport>{renderOptions()}</Select.Viewport>}
            <Select.Footer>
              <input aria-label="field" />
            </Select.Footer>
          </Select.Content>
        </OpenSelect>
      );
    };

    const { rerender } = render(<LateOptions isLoaded={false} />);
    const field = screen.getByRole('textbox', { name: 'field' });

    field.focus();
    rerender(<LateOptions isLoaded />);

    expect(field).toHaveFocus();
  });

  it('should leave Escape to the consumer that prevents its default', async () => {
    renderContent({
      footer: <input aria-label="field" />,
      onKeyDown: (event) => event.preventDefault(),
    });

    await userEvent.click(screen.getByRole('textbox', { name: 'field' }));
    await userEvent.keyboard('{Escape}');

    expect(queryBox()).toBeInTheDocument();
  });

  it('should ignore Escape and Enter that belong to text input through an IME', async () => {
    const onChange = jest.fn();

    renderContent({ onChange, footer: <FooterField /> });

    const field = screen.getByRole('textbox', { name: 'field' });

    await userEvent.click(field);
    await userEvent.keyboard('{ArrowDown}');

    fireEvent.keyDown(field, {
      key: 'Escape',
      code: 'Escape',
      isComposing: true,
    });
    fireEvent.keyDown(field, {
      key: 'Enter',
      code: 'Enter',
      isComposing: true,
    });
    fireEvent.keyDown(field, { key: 'Enter', code: 'Enter', keyCode: 229 });

    expect(queryBox()).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.keyDown(field, { key: 'Enter', code: 'Enter' });

    expect(onChange).toHaveBeenCalledWith(ITEMS[0]);
  });

  it('should close a Select in the footer first and the outer one on the next Escape', async () => {
    render(
      <OpenSelect>
        <Select.Content theme={SelectListTheme} className="box">
          <Select.Viewport>{renderOptions()}</Select.Viewport>
          <Select.Footer>
            <Select theme={SelectRootTheme} isDefaultOpen>
              <Select.Button theme={SelectButtonLightTheme} aria-label="inner">
                <Select.Value placeholder="inner" />
              </Select.Button>
              <Select.List theme={SelectListTheme} className="inner">
                {renderOptions()}
              </Select.List>
            </Select>
          </Select.Footer>
        </Select.Content>
      </OpenSelect>
    );

    const innerList = document.querySelector<HTMLElement>('.inner ul');

    expect(innerList).toHaveFocus();

    await userEvent.keyboard('{Escape}');

    expect(document.querySelector('.inner')).not.toBeInTheDocument();
    expect(queryBox()).toBeInTheDocument();
    expect(
      within(queryBox() as HTMLElement).getByRole('button', { name: 'inner' })
    ).toHaveFocus();

    await userEvent.keyboard('{Escape}');

    expect(queryBox()).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'select' })).toHaveFocus();
  });
});

describe('Select.Viewport', () => {
  itFollowsComponentContract({
    component: Select.Viewport,
    displayName: 'Select.Viewport',
    props: { children: renderOptions() },
    wrapper: InContent,
  });

  it('should run the key handler of the consumer next to the navigation', async () => {
    const onChange = jest.fn();
    const onKeyDown = jest.fn();

    renderContent({ onChange, viewportProps: { onKeyDown } });

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expect(onKeyDown).toHaveBeenCalledTimes(3);
    expect(onChange).toHaveBeenCalledWith(ITEMS[1]);
  });

  it('should leave a key to the consumer that prevents its default', async () => {
    const onChange = jest.fn();

    renderContent({
      onChange,
      viewportProps: { onKeyDown: (event) => event.preventDefault() },
    });

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expect(onChange).not.toHaveBeenCalled();
    expect(queryBox()).toBeInTheDocument();
  });

  it('should throw outside Select.Content', () => {
    const error = getRenderError(
      <OpenSelect>
        <Select.Viewport>{renderOptions()}</Select.Viewport>
      </OpenSelect>
    );

    expect(error).toEqual(
      new Error('`Select.Viewport` must be used within `Select.Content`')
    );
  });
});

describe('Select.Footer', () => {
  itFollowsComponentContract({
    component: Select.Footer,
    displayName: 'Select.Footer',
    props: { children: 'Footer' },
    wrapper: InContent,
  });

  it('should render no footer node for children that render nothing', () => {
    renderContent({ footer: false });

    expect(queryBox()?.childElementCount).toBe(1);
  });

  it('should render a footer node for zero', () => {
    renderContent({ footer: 0 });

    expect(queryBox()?.childElementCount).toBe(2);
  });

  it('should throw outside Select.Content', () => {
    const error = getRenderError(
      <OpenSelect>
        <Select.Footer>Footer</Select.Footer>
      </OpenSelect>
    );

    expect(error).toEqual(
      new Error('`Select.Footer` must be used within `Select.Content`')
    );
  });
});

describe('Select.List inside Select.Content', () => {
  it('should throw', () => {
    const error = getRenderError(
      <OpenSelect>
        <Select.Content theme={SelectListTheme}>
          <Select.List theme={SelectListTheme}>{renderOptions()}</Select.List>
        </Select.Content>
      </OpenSelect>
    );

    expect(error).toEqual(
      new Error(
        '`Select.List` renders a list box of its own. Inside `Select.Content` use `Select.Viewport`.'
      )
    );
  });

  it.each([
    [
      'Select.Viewport',
      <Select.Viewport key="viewport">{renderOptions()}</Select.Viewport>,
    ],
    ['Select.Footer', <Select.Footer key="footer">Footer</Select.Footer>],
  ])(
    'should throw for %s of a Select in the footer without its own Select.Content',
    (name, part) => {
      const error = getRenderError(
        <OpenSelect>
          <Select.Content theme={SelectListTheme}>
            <Select.Footer>
              <OpenSelect>{part}</OpenSelect>
            </Select.Footer>
          </Select.Content>
        </OpenSelect>
      );

      expect(error).toEqual(
        new Error(`\`${name}\` must be used within \`Select.Content\``)
      );
    }
  );

  it('should render a Select.List of a Select in the footer', async () => {
    render(
      <OpenSelect>
        <Select.Content theme={SelectListTheme}>
          <Select.Footer>
            <OpenSelect>
              <Select.List theme={SelectListTheme} className="inner">
                {renderOptions()}
              </Select.List>
            </OpenSelect>
          </Select.Footer>
        </Select.Content>
      </OpenSelect>
    );

    expect(document.querySelector('.inner ul')).toBeInTheDocument();
  });
});
