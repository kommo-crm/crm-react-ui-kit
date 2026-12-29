import '@ui-kit/tests/unit/resizeObserver';

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { InlineInputPrimaryTheme } from '@ui-kit/components/InlineInput';
import { InputLightTheme } from '@ui-kit/components/Input';
import { TextareaLightTheme } from '@ui-kit/components/TextArea';

import {
  Suggest,
  SuggestEmptyTheme,
  SuggestErrorTheme,
  type SuggestFieldProps,
  SuggestFieldTheme,
  SuggestGroupTitleTheme,
  type SuggestInputProps,
  type SuggestItemProps,
  SuggestItemTheme,
  SuggestListTheme,
  type SuggestProps,
} from '..';

import '@testing-library/jest-dom';

/**
 * `tsc` checks the types, not Jest: `@ts-expect-error` fails when the line
 * below it becomes valid.
 */
const checkType: <Type>(value?: Type) => void = () => undefined;

const root = { children: null };
const onSearch = () => undefined;

checkType<SuggestProps>(root);
// @ts-expect-error the text belongs to Suggest.Field
checkType<SuggestProps>({ ...root, inputValue: 'Nova' });
// @ts-expect-error the search belongs to Suggest.Field
checkType<SuggestProps>({ ...root, filter: null });
// @ts-expect-error the root draws nothing
checkType<SuggestProps>({ ...root, theme: SuggestListTheme });

const search = { theme: SuggestFieldTheme, children: <input /> };

checkType<SuggestFieldProps>(search);
checkType<SuggestFieldProps>({ ...search, onSearch, filter: null });
checkType<SuggestFieldProps>({ ...search, onSearch, filter: () => () => true });
// @ts-expect-error onSearch needs filter
checkType<SuggestFieldProps>({ ...search, onSearch });
// @ts-expect-error the field is one element
checkType<SuggestFieldProps>({ ...search, children: 'Company' });
// @ts-expect-error the completion needs a theme
checkType<SuggestFieldProps>({ children: <input /> });

const field = { 'theme': InputLightTheme, 'data-id': 'field' };
const inline = { theme: InlineInputPrimaryTheme };
const area = { theme: TextareaLightTheme };
const option = { 'item': { value: 1, option: 'Nova' }, 'data-id': 'option' };

checkType(
  <>
    {/* @ts-expect-error the field is a combobox */}
    <Suggest.Input {...field} role="searchbox" />
    <Suggest.Input {...field} isPlaceholderVisibleOnFocus={false} />
    {/* @ts-expect-error the text belongs to Suggest.Field */}
    <Suggest.Input {...field} value="Nova" />
    {/* @ts-expect-error the field is a combobox */}
    <Suggest.InlineInput {...inline} role="searchbox" />
    {/* @ts-expect-error the search belongs to Suggest.Field */}
    <Suggest.InlineInput {...inline} filter={null} />
    <Suggest.TextArea {...area} isReadOnly rows={3} />
    {/* @ts-expect-error the text belongs to Suggest.Field */}
    <Suggest.TextArea {...area} onChange={onSearch} />
    {/* @ts-expect-error the panel needs a theme */}
    <Suggest.List>{[]}</Suggest.List>
    {/* @ts-expect-error the group draws nothing */}
    <Suggest.Group theme={SuggestListTheme}>{[]}</Suggest.Group>
    {/* @ts-expect-error the list sets the id */}
    <Suggest.Item theme={SuggestItemTheme} {...option} id="nova" />
    {/* @ts-expect-error the list sets the role */}
    <Suggest.Item theme={SuggestItemTheme} {...option} role="menuitem" />
    {/* @ts-expect-error the group has no role of its own */}
    <Suggest.Group role="group">{[]}</Suggest.Group>
    {/* @ts-expect-error the title has no role of its own */}
    <Suggest.GroupTitle theme={SuggestGroupTitleTheme} role="heading">
      Clients
    </Suggest.GroupTitle>
    {/* @ts-expect-error the row is a status */}
    <Suggest.Empty theme={SuggestEmptyTheme} role="note">
      Nothing found
    </Suggest.Empty>
    {/* @ts-expect-error the row is an alert */}
    <Suggest.Error theme={SuggestErrorTheme} role="note">
      Failed
    </Suggest.Error>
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
      <Suggest>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.Input
            {...field}
            ref={inputRef}
            id="company"
            name="company"
            autoComplete="organization"
            aria-describedby="hint"
            aria-label="Company"
          />
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme}>
          <Suggest.Item
            {...option}
            ref={optionRef}
            theme={SuggestItemTheme}
            title="Tooltip"
            lang="en"
          />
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
