import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { noop } from '@ui-kit/utils';

import { Select, SelectArrowTheme, SelectItemTheme, SelectListTheme } from '..';

import { SelectItem } from '../Select.types';
import { SelectRootTheme } from '../Select.theme';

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

const defaultItems: SelectItem[] = [
  {
    value: 'Option 1',
    option: (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        Option 1
        <span
          style={{
            display: 'inline-block',
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: '#ff3b30',
          }}
        />
      </div>
    ),
    title: 'Option 1',
  },
  { value: 'Option 2', option: 'Option 2' },
  { value: 'Option 3', option: 'Option 3' },
];

const renderSelect = (
  props: Partial<React.ComponentProps<typeof Select>> = {},
  items: SelectItem[] = defaultItems
) => {
  const onChangeMock = jest.fn();

  const renderResult = render(
    <Select.Root theme={SelectRootTheme} onChange={onChangeMock} {...props}>
      <Select.Button role="button" theme={SelectButtonLightTheme}>
        <Select.Value placeholder={'placeholder'} />

        <Select.Arrow theme={SelectArrowTheme} />
      </Select.Button>
      <Select.List theme={SelectListTheme} role="list">
        {items.map((item, index) => (
          <Select.Item
            theme={SelectItemTheme}
            role="option"
            key={item.value}
            item={item}
            index={index}
          />
        ))}
      </Select.List>
    </Select.Root>
  );

  return { ...renderResult, onChangeMock };
};

describe('Select', () => {
  it('should be defined', () => {
    expect(renderSelect).toBeDefined();
  });

  it('should renders the Select component', () => {
    renderSelect();

    const button = screen.getByRole('button');

    expect(button).toBeInTheDocument();

    fireEvent.click(button);

    expect(screen.getAllByRole('option')).toHaveLength(defaultItems.length);
  });

  it('should open and close the dropdown list', () => {
    renderSelect();

    const button = screen.getByRole('button');

    fireEvent.click(button);

    expect(screen.getByRole('list')).toBeInTheDocument();

    fireEvent.click(button);

    expect(screen.queryByText('list')).not.toBeInTheDocument();
  });

  it('should selects an item from the dropdown list', () => {
    const { onChangeMock } = renderSelect({ defaultValue: defaultItems[0] });
    const button = screen.getByRole('button');

    fireEvent.click(button);
    const option = screen.getAllByRole('option');

    fireEvent.click(option[1]);

    expect(button).toHaveTextContent(option[1].textContent!);

    expect(onChangeMock).toHaveBeenCalledWith({
      value: 'Option 2',
      option: 'Option 2',
    });
  });

  it('should select the first value without a React warning', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(noop);

    const { container } = renderSelect();

    await userEvent.click(screen.getByRole('button'));
    await userEvent.click(screen.getAllByRole('option')[1]);

    expect(container.querySelector('input[type="hidden"]')).toHaveValue(
      'Option 2'
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('should does not open the dropdown list when disabled', () => {
    renderSelect({ isDisabled: true });

    const button = screen.getByRole('button');

    fireEvent.click(button);

    expect(screen.queryByText('Option 1')).not.toBeInTheDocument();
  });

  it('should renders defaultValue correctly', () => {
    renderSelect({ defaultValue: defaultItems[1] });

    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('should focus the list when opened', () => {
    renderSelect();

    fireEvent.click(screen.getByRole('button'));

    expect(document.activeElement).toBe(screen.getByRole('list'));
  });

  describe('keyboard navigation', () => {
    it('should select the hovered item with Enter', () => {
      const { onChangeMock } = renderSelect();

      fireEvent.click(screen.getByRole('button'));

      const list = screen.getByRole('list');

      fireEvent.keyDown(list, { code: 'ArrowDown' });
      fireEvent.keyDown(list, { code: 'ArrowDown' });
      fireEvent.keyDown(list, { code: 'Enter' });

      expect(onChangeMock).toHaveBeenCalledWith(defaultItems[1]);
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    it('should wrap around from the first item to the last one', () => {
      const { onChangeMock } = renderSelect({ defaultValue: defaultItems[0] });

      fireEvent.click(screen.getByRole('button'));

      const list = screen.getByRole('list');

      fireEvent.keyDown(list, { code: 'ArrowUp' });
      fireEvent.keyDown(list, { code: 'Space' });

      expect(onChangeMock).toHaveBeenCalledWith(defaultItems[2]);
    });

    it('should close the list with Escape', () => {
      renderSelect();

      fireEvent.click(screen.getByRole('button'));
      fireEvent.keyDown(screen.getByRole('list'), { code: 'Escape' });

      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });
  });

  describe('ListFooter', () => {
    const renderSelectWithFooter = () => {
      const onChangeMock = jest.fn();

      render(
        <Select.Root theme={SelectRootTheme} onChange={onChangeMock}>
          <Select.Button role="button" theme={SelectButtonLightTheme}>
            <Select.Value placeholder={'placeholder'} />
          </Select.Button>
          <Select.List theme={SelectListTheme} role="list">
            <Select.ListFooter data-testid="footer">
              <input aria-label="custom value" />
            </Select.ListFooter>
            {defaultItems.map((item, index) => (
              <Select.Item
                theme={SelectItemTheme}
                role="option"
                key={item.value}
                item={item}
                index={index}
              />
            ))}
          </Select.List>
        </Select.Root>
      );

      fireEvent.click(screen.getByRole('button'));

      return { onChangeMock };
    };

    it('should render the footer in the list box after the items', () => {
      renderSelectWithFooter();

      const list = screen.getByRole('list');
      const footer = screen.getByTestId('footer');

      const scrollArea = footer.parentElement?.previousElementSibling;

      expect(list).not.toContainElement(footer);
      expect(scrollArea).toContainElement(list);
      expect(screen.getAllByRole('option')).toHaveLength(defaultItems.length);
    });

    it('should not count the footer as an item', () => {
      const { onChangeMock } = renderSelectWithFooter();

      const list = screen.getByRole('list');

      fireEvent.keyDown(list, { code: 'ArrowDown' });
      fireEvent.keyDown(list, { code: 'ArrowDown' });
      fireEvent.keyDown(list, { code: 'Enter' });

      expect(onChangeMock).toHaveBeenCalledWith(defaultItems[1]);
    });

    it('should keep the list open on a click inside the footer', () => {
      renderSelectWithFooter();

      const input = screen.getByRole('textbox', { name: 'custom value' });

      fireEvent.mouseDown(input);
      fireEvent.click(input);

      expect(screen.getByRole('list')).toBeInTheDocument();
    });

    it('should leave the keys of the footer content to it', () => {
      const { onChangeMock } = renderSelectWithFooter();

      const input = screen.getByRole('textbox', { name: 'custom value' });

      const isSpaceHandled = !fireEvent.keyDown(input, { code: 'Space' });

      fireEvent.keyDown(input, { code: 'Enter' });

      expect(isSpaceHandled).toBe(false);
      expect(onChangeMock).not.toHaveBeenCalled();
      expect(screen.getByRole('list')).toBeInTheDocument();
    });
  });
});
