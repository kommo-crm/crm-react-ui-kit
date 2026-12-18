import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { noop } from '@ui-kit/utils';

import {
  DropdownList,
  DropdownListFooter,
  DropdownListHeader,
  DropdownListProps,
  DropdownListTheme,
  DropdownListViewport,
  isRendered,
} from '..';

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
      {props.children ?? (
        <ul>
          <li>Item 1</li>
          <li>Item 2</li>
          <li>Item 3</li>
        </ul>
      )}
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

  it('should render nothing when isOpened is false', () => {
    renderDropdownList({ isOpened: false });

    expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
  });

  it('should render the parts in the order they are given', () => {
    const ref = createRef<HTMLDivElement>();
    const viewportRef = createRef<HTMLDivElement>();

    renderDropdownList({
      ref,
      children: (
        <>
          <DropdownListHeader>Header</DropdownListHeader>
          <DropdownListViewport ref={viewportRef}>
            <ul>
              <li>Item 1</li>
            </ul>
          </DropdownListViewport>
          <DropdownListFooter>Footer</DropdownListFooter>
        </>
      ),
    });

    const parts = Array.from(ref.current?.children ?? []);

    expect(parts).toHaveLength(3);
    expect(parts[0]).toHaveTextContent('Header');
    expect(parts[1]).toContainElement(viewportRef.current);
    expect(parts[2]).toHaveTextContent('Footer');
    expect(viewportRef.current).toContainElement(screen.getByText('Item 1'));
    expect(viewportRef.current).not.toHaveTextContent('Header');
    expect(viewportRef.current).not.toHaveTextContent('Footer');
  });

  it('should pass ref, className and the rest props to a section', () => {
    const headerRef = createRef<HTMLDivElement>();
    const footerRef = createRef<HTMLDivElement>();

    renderDropdownList({
      children: (
        <>
          <DropdownListHeader
            ref={headerRef}
            className="header-class"
            data-testid="header"
          >
            Header
          </DropdownListHeader>
          <DropdownListFooter
            ref={footerRef}
            className="footer-class"
            data-testid="footer"
          >
            Footer
          </DropdownListFooter>
        </>
      ),
    });

    expect(headerRef.current).toBe(screen.getByTestId('header'));
    expect(headerRef.current).toHaveClass('header-class');
    expect(footerRef.current).toBe(screen.getByTestId('footer'));
    expect(footerRef.current).toHaveClass('footer-class');
  });
});

describe('isRendered', () => {
  it.each([
    ['null', null],
    ['undefined', undefined],
    ['false', false],
    ['true', true],
    ['an empty string', ''],
  ])('should return false for %s', (_, node) => {
    expect(isRendered(node)).toBe(false);
  });

  it.each([
    ['zero', 0],
    ['a string', 'Footer'],
    ['an element', <span key="span" />],
  ])('should return true for %s', (_, node) => {
    expect(isRendered(node)).toBe(true);
  });
});
