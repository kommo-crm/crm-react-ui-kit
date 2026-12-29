import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { Select, SelectArrowTheme, SelectItemTheme, SelectListTheme } from '..';

import { SelectItem } from '../Select.types';
import { SelectRootTheme } from '../Select.theme';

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

  it('should return the focus to the button when the list closes', () => {
    renderSelect();

    const button = screen.getByRole('button');

    fireEvent.click(button);

    const list = screen.getByRole('list');

    expect(list).toHaveFocus();

    fireEvent.keyDown(list, { code: 'Escape' });

    expect(list).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it('should move the focus to the list that opens when another one closes', () => {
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
                {defaultItems.map((item, index) => (
                  <Select.Item
                    theme={SelectItemTheme}
                    key={item.value}
                    item={item}
                    index={index}
                  />
                ))}
              </Select.List>
            </Select>
          ))}
        </>
      );
    };

    render(<TwoSelects />);

    const firstList = screen.getByRole('list');

    expect(firstList).toHaveFocus();

    fireEvent.click(screen.getByText('Option 2'));

    expect(firstList).not.toBeInTheDocument();
    expect(screen.getByRole('list')).toHaveFocus();
  });

  it('should leave the focus on another element when the list closes', () => {
    const renderWithField = (isOpen: boolean) => (
      <>
        <input />
        <Select theme={SelectRootTheme} isOpen={isOpen}>
          <Select.Button theme={SelectButtonLightTheme}>Button</Select.Button>
          <Select.List theme={SelectListTheme}>
            {defaultItems.map((item, index) => (
              <Select.Item
                theme={SelectItemTheme}
                key={item.value}
                item={item}
                index={index}
              />
            ))}
          </Select.List>
        </Select>
      </>
    );

    const { rerender } = render(renderWithField(true));
    const field = screen.getByRole('textbox');

    field.focus();
    rerender(renderWithField(false));

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(field).toHaveFocus();
  });

  it('should return the focus to the button inside an iframe', () => {
    render(<iframe title="Frame" />);

    const frame = screen.getByTitle<HTMLIFrameElement>('Frame');
    const doc = frame.contentDocument as Document;
    const { getByRole, queryByRole } = render(
      <Select theme={SelectRootTheme}>
        <Select.Button theme={SelectButtonLightTheme}>Button</Select.Button>
        <Select.List theme={SelectListTheme}>
          <Select.Item theme={SelectItemTheme} item={defaultItems[0]} />
        </Select.List>
      </Select>,
      { container: doc.body.appendChild(doc.createElement('div')) }
    );

    frame.focus();
    fireEvent.click(getByRole('button'));
    fireEvent.keyDown(getByRole('list'), { code: 'Escape' });

    expect(queryByRole('list')).not.toBeInTheDocument();
    expect(doc.activeElement).toBe(getByRole('button'));
  });

  it('should return the focus to the button without a scroll of the page', () => {
    renderSelect();

    const button = screen.getByRole('button');
    const focus = jest.spyOn(button, 'focus');

    fireEvent.click(button);
    fireEvent.keyDown(screen.getByRole('list'), { code: 'Escape' });

    expect(button).toHaveFocus();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('should leave the focus in a field when the container of an open list changes', () => {
    const renderWithContainer = (container: HTMLElement | null) => (
      <>
        <input />
        <Select theme={SelectRootTheme} isOpen>
          <Select.Button theme={SelectButtonLightTheme}>Button</Select.Button>
          <Select.List theme={SelectListTheme} container={container}>
            {defaultItems.map((item, index) => (
              <Select.Item
                theme={SelectItemTheme}
                key={item.value}
                item={item}
                index={index}
              />
            ))}
          </Select.List>
        </Select>
      </>
    );

    const { rerender } = render(renderWithContainer(null));
    const field = screen.getByRole('textbox');

    field.focus();
    rerender(renderWithContainer(document.body));

    expect(field).toHaveFocus();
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

  it('should highlight options without an index by their position', () => {
    render(
      <Select theme={SelectRootTheme} isDefaultOpen>
        <Select.Button theme={SelectButtonLightTheme}>Button</Select.Button>
        <Select.List theme={SelectListTheme}>
          {defaultItems.map((item) => (
            <Select.Item theme={SelectItemTheme} key={item.value} item={item} />
          ))}
        </Select.List>
      </Select>
    );

    const list = screen.getByRole('list');
    const getHighlighted = () =>
      screen
        .getAllByRole('listitem')
        .filter((option) => option.classList.contains('hovered'))
        .map((option) => option.title);

    fireEvent.keyDown(list, { code: 'ArrowDown' });

    expect(getHighlighted()).toEqual(['Option 1']);

    fireEvent.keyDown(list, { code: 'ArrowDown' });

    expect(getHighlighted()).toEqual(['Option 2']);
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
});
