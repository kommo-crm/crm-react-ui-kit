import '@ui-kit/tests/unit/resizeObserver';

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { InlineInputPrimaryTheme } from '@ui-kit/components/InlineInput';
import { InputLightTheme } from '@ui-kit/components/Input';

import {
  Suggest,
  type SuggestInputProps,
  type SuggestItemProps,
  SuggestPrimaryTheme,
  type SuggestProps,
} from '..';

import '@testing-library/jest-dom';

/**
 * `tsc` checks the types, not Jest: `@ts-expect-error` fails when the line
 * below it becomes valid.
 */
const checkType: <Type>(value?: Type) => void = () => undefined;

const root = { theme: SuggestPrimaryTheme, children: null };
const onSearch = () => undefined;

checkType<SuggestProps>(root);
checkType<SuggestProps>({ ...root, onSearch, filter: null });
checkType<SuggestProps>({ ...root, onSearch, filter: () => () => true });
// @ts-expect-error onSearch needs filter
checkType<SuggestProps>({ ...root, onSearch });

const field = { 'theme': InputLightTheme, 'data-id': 'field' };
const inline = { theme: InlineInputPrimaryTheme };
const option = { 'item': { value: 1, option: 'Nova' }, 'data-id': 'option' };

checkType(
  <>
    {/* @ts-expect-error the field is a combobox */}
    <Suggest.Input {...field} role="searchbox" />
    {/* @ts-expect-error the placeholder is always visible in focus */}
    <Suggest.Input {...field} isPlaceholderVisibleOnFocus={false} />
    {/* @ts-expect-error Suggest owns the text */}
    <Suggest.Input {...field} value="Nova" />
    {/* @ts-expect-error the field is a combobox */}
    <Suggest.InlineInput {...inline} role="searchbox" />
    {/* @ts-expect-error the list sets the id */}
    <Suggest.Item {...option} id="nova" />
    {/* @ts-expect-error the list sets the role */}
    <Suggest.Item {...option} role="menuitem" />
    {/* @ts-expect-error the group has no role of its own */}
    <Suggest.Group title="Clients" role="group">
      {[]}
    </Suggest.Group>
    {/* @ts-expect-error the row is a status */}
    <Suggest.Empty role="note">Nothing found</Suggest.Empty>
    {/* @ts-expect-error the row is an alert */}
    <Suggest.Error role="note">Failed</Suggest.Error>
  </>
);

/**
 * JSX accepts any attribute with a hyphen, so these ones are checked
 * on the types of the props.
 */
// @ts-expect-error Suggest sets the ARIA of the combobox
checkType<SuggestInputProps['aria-expanded']>();
// @ts-expect-error the list sets the selected option
checkType<SuggestItemProps['aria-selected']>();

describe('Suggest types', () => {
  it('should pass the accepted attributes to the input and the option', async () => {
    const inputRef = React.createRef<HTMLInputElement>();
    const optionRef = React.createRef<HTMLLIElement>();

    render(
      <Suggest theme={SuggestPrimaryTheme}>
        <Suggest.Input
          {...field}
          ref={inputRef}
          id="company"
          name="company"
          autoComplete="organization"
          aria-describedby="hint"
          aria-label="Company"
        />
        <Suggest.List>
          <Suggest.Item {...option} ref={optionRef} title="Tooltip" lang="en" />
        </Suggest.List>
      </Suggest>
    );

    const input = screen.getByRole('combobox');

    expect(inputRef.current).toBe(input);
    expect(input).toHaveAttribute('id', 'company');
    expect(input).toHaveAttribute('name', 'company');
    expect(input).toHaveAttribute('autocomplete', 'organization');
    expect(input).toHaveAttribute('aria-describedby', 'hint');
    expect(input).toHaveAttribute('data-id', 'field');

    await userEvent.tab();

    const item = screen.getByRole('option');

    expect(optionRef.current).toBe(item);
    expect(item).toHaveAttribute('title', 'Tooltip');
    expect(item).toHaveAttribute('lang', 'en');
    expect(item).toHaveAttribute('data-id', 'option');
  });
});
