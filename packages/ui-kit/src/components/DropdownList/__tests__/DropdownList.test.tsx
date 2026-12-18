import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { noop } from '@ui-kit/utils';

import { DropdownList, DropdownListTheme, DropdownListProps } from '..';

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

const renderDropdownList = (
  props: Partial<DropdownListProps> & React.RefAttributes<HTMLDivElement>
) => {
  return render(
    <DropdownList theme={DropdownListTheme} isOpened {...props}>
      <ul>
        <li>Item 1</li>
        <li>Item 2</li>
        <li>Item 3</li>
      </ul>
    </DropdownList>
  );
};

describe('DropdownList', () => {
  it('should be defined', () => {
    expect(DropdownList).toBeDefined();
  });

  it('should render children correctly', () => {
    renderDropdownList({});

    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
    expect(screen.getByText('Item 3')).toBeInTheDocument();
  });

  it('should apply custom className to the list box', () => {
    const ref = createRef<HTMLDivElement>();

    renderDropdownList({ className: 'my-custom-class', ref });

    expect(ref.current).toHaveClass('my-custom-class');
  });

  it('should render the children inside the scrollable viewport', () => {
    const viewportRef = createRef<HTMLDivElement>();

    renderDropdownList({ viewportRef });

    expect(viewportRef.current).toContainElement(screen.getByText('Item 1'));
  });

  it('should render the footer in the list box outside the scrollable viewport', () => {
    const ref = createRef<HTMLDivElement>();
    const viewportRef = createRef<HTMLDivElement>();

    renderDropdownList({ ref, viewportRef, footer: 'Footer' });

    const footer = screen.getByText('Footer');

    expect(ref.current).toContainElement(footer);
    expect(viewportRef.current).not.toContainElement(footer);
  });

  it('should render the header in the list box above the scrollable viewport', () => {
    const ref = createRef<HTMLDivElement>();
    const viewportRef = createRef<HTMLDivElement>();

    renderDropdownList({
      ref,
      viewportRef,
      header: 'Header',
      footer: 'Footer',
    });

    const zones = Array.from(ref.current?.children ?? []);

    expect(zones).toHaveLength(3);
    expect(zones[0]).toHaveTextContent('Header');
    expect(zones[1]).toContainElement(viewportRef.current);
    expect(zones[2]).toHaveTextContent('Footer');
    expect(viewportRef.current).not.toHaveTextContent('Header');
  });

  it.each([
    ['null', null],
    ['false', false],
    ['true', true],
    ['an empty string', ''],
  ])('should render no header and no footer for %s', (_, content) => {
    const ref = createRef<HTMLDivElement>();

    renderDropdownList({ ref, header: content, footer: content });

    expect(ref.current?.childElementCount).toBe(1);
  });

  it('should render nothing when isOpened is false', () => {
    renderDropdownList({ isOpened: false });

    expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
  });
});
