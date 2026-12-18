import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { Search, SearchTheme, type SearchProps } from '..';

const themeMap = {
  SearchTheme,
};

const USAGE = `
import { useState } from 'react';
import { Search, SearchTheme } from '@kommo-crm/crm-react-ui-kit/Search';

function ContactsSearch() {
  const [query, setQuery] = useState('');

  return (
    <Search theme={SearchTheme} value={query} onChange={setQuery}>
      <Search.Icon />
      <Search.Input
        placeholder="${i18n.t('Search')}"
        aria-label="${i18n.t('Search contacts')}"
      />
      <Search.Clear />
    </Search>
  );
}
`;

const renderSearch = (props: SearchProps, width = 300) => (
  <Search style={{ width: `${width}px` }} {...props}>
    <Search.Icon />
    <Search.Input
      placeholder={i18n.t('Search')}
      aria-label={i18n.t('Search contacts')}
    />
    <Search.Clear />
  </Search>
);

const meta = {
  title: 'Components/Search',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: Search,
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    value: { control: 'text' },
    defaultValue: { control: 'text' },
  },
  args: {
    theme: SearchTheme,
    onChange: action('onChange'),
    children: <></>,
  },
  render: (props) => {
    const [, setArgs] = useArgs();

    const handleChange = (value: string) => {
      props.onChange?.(value);
      setArgs({ value });
    };

    return renderSearch({ ...props, onChange: handleChange });
  },
} satisfies Meta<typeof Search>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { value: '' },
};

export const Uncontrolled: Story = {
  args: { defaultValue: '' },
  render: (props) => renderSearch(props),
};

export const States: Story = {
  args: { defaultValue: '' },
  render: (props) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {renderSearch(props)}
      {renderSearch({ ...props, defaultValue: i18n.t('Search typed query') })}
    </div>
  ),
};

export const LongTexts: Story = {
  args: { defaultValue: '' },
  render: (props) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {renderSearch({
        ...props,
        defaultValue: i18n.t('Search long query'),
      })}
      {renderSearch(props, 150)}
    </div>
  ),
};

export const SearchDefault: Story = {
  tags: ['!dev'],
  args: { theme: SearchTheme, defaultValue: i18n.t('Search typed query') },
  render: (props) => renderSearch(props),
};
