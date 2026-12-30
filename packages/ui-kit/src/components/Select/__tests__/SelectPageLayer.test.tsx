import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { getLayers } from '@kommo-crm/page-layers/LayerStack';

import '@ui-kit/tests/unit/resizeObserver';

import {
  Select,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchInputTheme,
  SelectSearchTheme,
} from '..';

const OPTION = (
  <Select.Item theme={SelectItemTheme} item={{ value: 1, option: 'One' }} />
);

const LISTS: { name: string; children: ReactNode }[] = [
  { name: 'a list of options', children: OPTION },
  {
    name: 'a list with search',
    children: (
      <>
        <Select.Search theme={SelectSearchTheme}>
          <Select.SearchInput
            theme={SelectSearchInputTheme}
            aria-label="Query"
          />
        </Select.Search>
        <Select.Options>{OPTION}</Select.Options>
      </>
    ),
  },
];

describe('Select in the layers of the page', () => {
  it.each(LISTS)('adds $name only while it is open', async ({ children }) => {
    const user = userEvent.setup();

    render(
      <Select theme={SelectRootTheme}>
        <Select.Button theme={SelectButtonLightTheme}>Open</Select.Button>
        <Select.List theme={SelectListTheme}>{children}</Select.List>
      </Select>
    );

    expect(getLayers()).toEqual([]);

    await user.click(screen.getByRole('button', { name: 'Open' }));

    const [layer, ...rest] = getLayers();

    expect(layer).toContainElement(screen.getByText('One'));
    expect(rest).toEqual([]);

    await user.keyboard('{Escape}');

    expect(getLayers()).toEqual([]);
  });
});
