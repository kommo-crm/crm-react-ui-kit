import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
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
}

const OpenSelect = (props: OpenSelectProps) => {
  const { children, onChange } = props;

  return (
    <Select theme={SelectRootTheme} isDefaultOpen onChange={onChange}>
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

  it('should keep the style of the consumer on the list box', () => {
    renderContent({ style: { zIndex: 7 } });

    expect(queryBox()).toHaveStyle({ zIndex: 7 });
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

  it.each([
    ['null', null],
    ['false', false],
    ['true', true],
    ['an empty string', ''],
  ])('should render no footer node for %s', (_, footer) => {
    renderContent({ footer });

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
