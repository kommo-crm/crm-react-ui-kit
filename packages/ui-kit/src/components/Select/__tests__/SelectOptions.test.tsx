import React, { createRef, type ReactNode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import { type SearchFilterProps } from '@ui-kit/components/Search';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import {
  Select,
  SelectRootTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectSearchTheme,
  SelectSearchInputTheme,
  SelectErrorTheme,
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

const InList = ({ children }: { children: ReactNode }) => (
  <InSelect>
    <Select.List theme={SelectListTheme}>{children}</Select.List>
  </InSelect>
);

/**
 * Returns the search props: with `onSearch` the field needs `filter`.
 */
const getSearchProps = (
  onSearch?: (query: string) => void,
  filter?: SelectFilter
): SearchFilterProps<SelectFilter> => {
  return onSearch ? { onSearch, filter: filter ?? null } : { filter };
};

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
    <Select.List theme={SelectListTheme}>
      <Select.Search
        theme={SelectSearchTheme}
        {...getSearchProps(onSearch, filter)}
      >
        <Select.SearchInput
          theme={SelectSearchInputTheme}
          aria-label="Search"
        />
      </Select.Search>
      <Select.Loading isLoading={state === 'loading'} />
      {state === 'error' && (
        <Select.Error theme={SelectErrorTheme}>Error</Select.Error>
      )}
      <Select.Options id={id}>
        {values.map((item) => (
          <Select.Item key={item.option} item={item} theme={SelectItemTheme} />
        ))}
      </Select.Options>
    </Select.List>
  </Select>
);

describe('Select.Options', () => {
  itFollowsComponentContract({
    component: Select.Options,
    displayName: 'Select.Options',
    props: { children: null },
    wrapper: InList,
  });

  it.each([false, true])(
    'forwards the list ref to the options element (composed: %s)',
    (isComposed) => {
      const listRef = createRef<HTMLUListElement>();
      const item = <Select.Item theme={SelectItemTheme} item={values[0]} />;

      const { unmount } = render(
        <InSelect>
          <Select.List theme={SelectListTheme} ref={listRef}>
            {isComposed ? <Select.Options>{item}</Select.Options> : item}
          </Select.List>
        </InSelect>
      );

      expect(listRef.current).toBe(screen.getByRole('list'));

      unmount();
      expect(listRef.current).toBeNull();
    }
  );

  it('forwards the ref of Select.Options to the same options element', () => {
    const listRef = createRef<HTMLUListElement>();
    const optionsRef = createRef<HTMLUListElement>();

    const { unmount } = render(
      <InSelect>
        <Select.List theme={SelectListTheme} ref={listRef}>
          <Select.Options ref={optionsRef}>
            <Select.Item theme={SelectItemTheme} item={values[0]} />
          </Select.Options>
        </Select.List>
      </InSelect>
    );

    expect(optionsRef.current).toBe(screen.getByRole('list'));
    expect(optionsRef.current).toBe(listRef.current);

    unmount();
    expect(optionsRef.current).toBeNull();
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
