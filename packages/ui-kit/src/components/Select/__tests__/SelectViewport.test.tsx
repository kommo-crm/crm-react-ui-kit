import React, { type ReactNode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import {
  Select,
  SelectRootTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectSearchTheme,
  SelectStatusTheme,
} from '..';
import { type SelectFilter, type SelectItem } from '../Select.types';

const values = [
  { value: 1, option: 'Number' },
  { value: '1', option: 'String' },
  { value: '__proto__', option: 'Prototype' },
];

const InSelect = ({ children }: { children: ReactNode }) => (
  <Select theme={SelectRootTheme} isDefaultOpen>
    {children}
  </Select>
);

const InContent = ({ children }: { children: ReactNode }) => (
  <InSelect>
    <Select.Content theme={SelectListTheme}>{children}</Select.Content>
  </InSelect>
);

interface ExampleProps {
  id?: string;
  value?: SelectItem;
  filter?: SelectFilter;
  onChange?: (item: SelectItem) => void;
  onSearch?: (query: string) => void;
  state?: 'loading' | 'error';
}

const Example = ({
  id,
  value,
  filter,
  onChange,
  onSearch,
  state,
}: ExampleProps) => (
  <Select
    theme={SelectRootTheme}
    isDefaultOpen
    value={value}
    onChange={onChange}
  >
    <Select.Content theme={SelectListTheme}>
      <Select.Search
        theme={SelectSearchTheme}
        filter={filter}
        onSearch={onSearch}
      >
        <Select.SearchInput aria-label="Search" />
      </Select.Search>
      {state === 'loading' && <Select.Loading />}
      {state === 'error' && (
        <Select.Error theme={SelectStatusTheme}>Error</Select.Error>
      )}
      <Select.Viewport id={id}>
        {values.map((item) => (
          <Select.Item key={item.option} item={item} theme={SelectItemTheme} />
        ))}
      </Select.Viewport>
    </Select.Content>
  </Select>
);

describe('Select.Viewport', () => {
  itFollowsComponentContract({
    component: Select.Content,
    displayName: 'Select.Content',
    props: { theme: SelectListTheme, children: null },
    wrapper: InSelect,
  });
  itFollowsComponentContract({
    component: Select.Viewport,
    displayName: 'Select.Viewport',
    props: { children: null },
    wrapper: InContent,
  });

  it.each(values)('should select the typed value of $option', (item) => {
    const onChange = jest.fn();

    render(<Example value={item} onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole('combobox'), {
      key: 'Enter',
      code: 'Enter',
    });
    expect(onChange).toHaveBeenCalledWith(item);
  });

  it('should render an absent selection without highlighting an option', () => {
    render(<Example value={{ value: 'constructor', option: 'Missing' }} />);
    expect(screen.getByRole('combobox')).not.toHaveAttribute(
      'aria-activedescendant'
    );
  });

  it('should preserve a consumer list id and update the field when it changes', () => {
    const { rerender } = render(<Example id="cities" />);

    expect(screen.getByRole('listbox')).toHaveAttribute('id', 'cities');
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-controls',
      'cities'
    );
    rerender(<Example id="regions" />);
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-controls',
      'regions'
    );
  });

  it.each(['loading', 'error'] as const)(
    'should suspend filtering and collapse the combobox during %s',
    async (state) => {
      const predicate = jest.fn(() => true);
      const filter = () => predicate;
      const onSearch = jest.fn();
      const { rerender } = render(
        <Example state={state} filter={filter} onSearch={onSearch} />
      );
      const field = screen.getByRole('combobox');

      expect(field).toHaveAttribute('aria-expanded', 'false');
      fireEvent.change(field, { target: { value: '123' } });
      await waitFor(() => expect(onSearch).toHaveBeenCalledWith('123'));
      expect(predicate).not.toHaveBeenCalled();
      rerender(<Example filter={filter} onSearch={onSearch} />);
      expect(predicate).toHaveBeenCalledTimes(values.length);
      expect(field).toHaveAttribute('aria-expanded', 'true');
    }
  );
});
