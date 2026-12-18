import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { Search, SearchTheme, type SearchProps } from '..';

export type SearchTestProps = Partial<SearchProps> & {
  /**
   * Width of the field in pixels.
   */
  width?: number;
  /**
   * Placeholder of the input.
   */
  placeholder?: string;
  /**
   * Flag, the parts get own icons in place of the kit ones.
   */
  hasOwnIcons?: boolean;
};

const OwnIcon = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <circle cx="10" cy="10" r="6" fill="currentColor" />
  </svg>
);

export const SearchPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<SearchTestProps>) => (
  <ComponentPlayground<SearchTestProps> appearance={appearance} props={props}>
    {({ width = 300, placeholder = 'Search', hasOwnIcons, ...p }) => (
      <Search {...p} theme={SearchTheme} style={{ width: `${width}px` }}>
        <Search.Icon>{hasOwnIcons ? <OwnIcon /> : undefined}</Search.Icon>
        <Search.Input placeholder={placeholder} aria-label="Search contacts" />
        <Search.Clear>{hasOwnIcons ? <OwnIcon /> : undefined}</Search.Clear>
      </Search>
    )}
  </ComponentPlayground>
);
