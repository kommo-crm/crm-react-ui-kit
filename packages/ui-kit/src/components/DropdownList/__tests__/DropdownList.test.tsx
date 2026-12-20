import React, { useRef } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import { DropdownList, DropdownListTheme } from '..';

type DropdownListProps = React.ComponentPropsWithoutRef<typeof DropdownList>;

const DropdownListWithRef = (props: DropdownListProps) => {
  const listRef = useRef<HTMLUListElement>(null);

  return <DropdownList {...props} ref={listRef} />;
};

const renderDropdownList = (props: Partial<DropdownListProps>) => {
  return render(
    <DropdownListWithRef
      role="list"
      theme={DropdownListTheme}
      isOpened
      {...props}
    >
      <li>Item 1</li>
      <li>Item 2</li>
      <li>Item 3</li>
    </DropdownListWithRef>
  );
};

describe('DropdownList', () => {
  it('should be defined', () => {
    expect(DropdownList).toBeDefined();
  });

  it('should render as a list element', () => {
    renderDropdownList({});

    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('should render children correctly', () => {
    renderDropdownList({});

    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
    expect(screen.getByText('Item 3')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    const customClass = 'my-custom-class';

    renderDropdownList({ className: customClass });

    expect(
      screen.getByRole('list').closest('.my-custom-class')
    ).toBeInTheDocument();
  });

  it('should call onScroll callback when scrolled', () => {
    const onScroll = jest.fn();

    renderDropdownList({ onScroll });

    const element = screen.getByRole('list');

    fireEvent.scroll(element.closest('[data-radix-scroll-area-viewport]')!);

    expect(onScroll).toHaveBeenCalled();
  });

  it('should handle keyboard navigation', () => {
    const onSelect = jest.fn();
    const onToggle = jest.fn();

    renderDropdownList({ onSelect, onToggle });

    const element = screen.getByRole('list');

    element.focus();

    fireEvent.keyDown(element, { code: 'Enter' });

    expect(onSelect).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(element, { code: 'Escape' });

    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('should call onHoveredIndexChange when hoveredIndex changes', () => {
    const onHoveredIndexChange = jest.fn();

    renderDropdownList({ onHoveredIndexChange });

    const element = screen.getByRole('list');

    element.focus();

    act(() => {
      fireEvent.keyDown(element, { code: 'ArrowDown' });
    });

    expect(onHoveredIndexChange).toHaveBeenCalledWith(1);

    act(() => {
      fireEvent.keyDown(element, { code: 'ArrowUp' });
    });

    expect(onHoveredIndexChange).toHaveBeenCalledWith(1);
  });

  it('should call onSelect with the correct index', () => {
    const onSelect = jest.fn();

    renderDropdownList({ onSelect });

    const element = screen.getByRole('list');

    element.focus();

    fireEvent.keyDown(element, { code: 'ArrowDown' });
    fireEvent.keyDown(element, { code: 'ArrowDown' });
    fireEvent.keyDown(element, { code: 'Enter' });

    expect(onSelect).toHaveBeenCalledWith(2);

    fireEvent.keyDown(element, { code: 'ArrowUp' });
    fireEvent.keyDown(element, { code: 'ArrowUp' });
    fireEvent.keyDown(element, { code: 'Enter' });

    expect(onSelect).toHaveBeenCalledWith(0);
  });

  it('should not apply the opened styles when isOpened is false', () => {
    const onSelect = jest.fn();
    const onHoveredIndexChange = jest.fn();

    renderDropdownList({ isOpened: false, onSelect, onHoveredIndexChange });

    const element = screen.queryByRole('list');

    expect(element).not.toBeInTheDocument();
  });
});
