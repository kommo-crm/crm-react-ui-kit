import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import {
  Select,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
} from '..';

const OPTION = (
  <Select.Item theme={SelectItemTheme} item={{ value: 1, option: 'One' }} />
);

const LISTS: { name: string; children: ReactNode }[] = [
  { name: 'a list of options', children: OPTION },
  {
    name: 'a list with parts',
    children: <Select.Options>{OPTION}</Select.Options>,
  },
];

interface PageProps {
  children: ReactNode;
  container?: HTMLElement | null;
  isOpen?: boolean;
  listZIndex?: number;
}

/**
 * The Select in a window with a high `z-index`.
 */
const Page = (props: PageProps) => {
  const { children, container, isOpen = true, listZIndex = 30 } = props;

  return (
    <div style={{ position: 'fixed', zIndex: 5000 }}>
      <style>{`.select-popup { position: absolute; z-index: ${listZIndex}; }`}</style>
      <Select theme={SelectRootTheme} isOpen={isOpen}>
        <Select.Button theme={SelectButtonLightTheme}>Open</Select.Button>
        <Select.List
          theme={SelectListTheme}
          className="select-popup"
          container={container}
        >
          {children}
        </Select.List>
      </Select>
    </div>
  );
};

const getList = () => screen.getByText('One').closest('.select-popup');

describe.each(LISTS)('Layer of $name', ({ children }) => {
  it('rises to the layer of the window with the button', () => {
    render(<Page container={document.body}>{children}</Page>);

    expect(getList()).toHaveStyle({ zIndex: 5000 });
  });

  it('rises on every opening', () => {
    const { rerender } = render(
      <Page container={document.body}>{children}</Page>
    );

    rerender(
      <Page container={document.body} isOpen={false}>
        {children}
      </Page>
    );
    expect(screen.queryByText('One')).not.toBeInTheDocument();

    rerender(<Page container={document.body}>{children}</Page>);
    expect(getList()).toHaveStyle({ zIndex: 5000 });
  });

  it('rises when an open list moves to a container', () => {
    const { rerender } = render(<Page>{children}</Page>);

    expect(getList()).toHaveStyle({ zIndex: 30 });

    rerender(<Page container={document.body}>{children}</Page>);
    expect(getList()).toHaveStyle({ zIndex: 5000 });
  });

  it('keeps `z-index` from its styles when it is higher', () => {
    render(
      <Page container={document.body} listZIndex={6000}>
        {children}
      </Page>
    );

    expect(getList()).toHaveStyle({ zIndex: 6000 });
  });
});
