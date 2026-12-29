import React from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { Badge, BadgeInfoTheme } from '@ui-kit/components/Badge';
import { type SearchFilterProps } from '@ui-kit/components/Search';
import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import SettingsIcon from '@ui-kit/icons/settings.svg';

import { noop } from '@ui-kit/utils';

import {
  Select,
  SelectArrowTheme,
  SelectEmptyValueItemTheme,
  type SelectFilter,
  SelectGroupTitleTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchTheme,
  SelectSearchIconTheme,
  SelectSearchInputTheme,
  SelectSearchClearTheme,
  SelectEmptyTheme,
  SelectErrorTheme,
} from '..';

import {
  GROUP_LIST_CLASS_NAME,
  GROUP_SELECT_CLASS_NAME,
  OWN_THEME_FONT,
  type SelectGroupTestProps,
} from './SelectGroup.e2e-constants';

const GROUPS = [
  {
    title: 'Leads',
    options: ['Date', 'Stages', 'Reason for close-lost leads', 'Lead source'],
  },
  {
    title: 'Conversations',
    options: ['Channel', 'Last message', 'Reply time', 'Assigned chat'],
  },
  { title: 'Contact', options: ['Contact name', 'Phone', 'Email', 'Position'] },
  {
    title: 'Company',
    options: ['Company name', 'Website', 'Address', 'Industry'],
  },
  { title: 'Products', options: ['Product name', 'Price', 'Quantity'] },
  { title: 'Customers', options: ['Next purchase', 'Loyalty level'] },
];

const LONG_TITLES = [
  'Propiedades del contacto vinculado al cliente potencial',
  'Propriedades da empresa vinculada ao cliente potencial',
];

const OWN_THEME = {
  ...SelectGroupTitleTheme,
  '--crm-ui-kit-select-group-title-font': OWN_THEME_FONT,
  '--crm-ui-kit-select-group-title-height': '48px',
};

/**
 * After the groups of the example come numbered ones.
 */
const getGroup = (index: number) =>
  GROUPS[index] ?? {
    title: `Group ${index + 1}`,
    options: [1, 2, 3].map((option) => `Option ${index + 1}.${option}`),
  };

const getOptions = (options: string[], count = options.length) =>
  Array.from(
    { length: count },
    (_, index) => options[index] ?? `Option ${index + 1}`
  );

/**
 * Returns the title of the group; null – the group has none.
 */
const renderTitle = (
  title: string,
  index: number,
  { titles, theme }: SelectGroupTestProps
) => {
  const titleTheme = theme === 'own' ? OWN_THEME : SelectGroupTitleTheme;

  if (titles === 'untitled' && index % 2 === 0) {
    return null;
  }

  if (titles === 'badge' && index < 2) {
    const text = index === 0 ? title : LONG_TITLES[index];

    return (
      <Select.GroupTitle theme={titleTheme} title={text}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SettingsIcon width={20} height={20} style={{ flexShrink: 0 }} />
          <span
            style={{
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {text}
          </span>
          <Badge theme={BadgeInfoTheme} style={{ flexShrink: 0 }}>
            New
          </Badge>
        </span>
      </Select.GroupTitle>
    );
  }

  return (
    <Select.GroupTitle theme={titleTheme}>
      {titles === 'long' ? (LONG_TITLES[index] ?? title) : title}
    </Select.GroupTitle>
  );
};

const createItem = (option: string) => ({ value: option, option });

const GroupedSelect = (props: SelectGroupTestProps) => {
  const {
    stickyTitles = 'stack',
    groupsCount = 6,
    optionsCount,
    isClosed = false,
    hasSearch = true,
    hasOptionBefore = false,
    value,
    query,
    isServer = false,
    state,
    width = 300,
  } = props;

  const groups = Array.from({ length: groupsCount }, (_, index) =>
    getGroup(index)
  );

  const searchProps: SearchFilterProps<SelectFilter> = isServer
    ? { onSearch: noop, filter: null, searchDelay: 60_000 }
    : {};

  return (
    <div style={{ width, height: 304, margin: '0 24px' }}>
      <Select
        theme={SelectRootTheme}
        className={GROUP_SELECT_CLASS_NAME}
        isDefaultOpen={!isClosed}
        defaultValue={value === undefined ? undefined : createItem(value)}
      >
        <Select.Button theme={SelectButtonLightTheme}>
          <Select.Value placeholder="Field" />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>
        <Select.List theme={SelectListTheme} className={GROUP_LIST_CLASS_NAME}>
          {hasSearch && (
            <Select.Search
              theme={SelectSearchTheme}
              {...(query === undefined ? {} : { value: query })}
              {...searchProps}
            >
              <Select.SearchIcon theme={SelectSearchIconTheme} />
              <Select.SearchInput
                theme={SelectSearchInputTheme}
                placeholder="Search"
                aria-label="Search"
              />
              <Select.SearchClear theme={SelectSearchClearTheme} />
            </Select.Search>
          )}
          <Select.Loading isLoading={state === 'loading'} />
          {state === 'error' && (
            <Select.Error theme={SelectErrorTheme}>
              Couldn&apos;t load data.
            </Select.Error>
          )}
          <Select.Options stickyTitles={stickyTitles}>
            {hasOptionBefore && (
              <Select.EmptyValueItem
                theme={SelectEmptyValueItemTheme}
                item={{ value: '', option: 'No field selected' }}
              />
            )}
            {groups.map(({ title, options }, index) => (
              <Select.Group
                key={title}
                aria-label={
                  props.titles === 'untitled' && index % 2 === 0
                    ? title
                    : undefined
                }
              >
                {renderTitle(title, index, props)}
                {getOptions(options, optionsCount).map((option) => (
                  <Select.Item
                    key={option}
                    theme={SelectItemTheme}
                    item={createItem(option)}
                  />
                ))}
              </Select.Group>
            ))}
          </Select.Options>
          <Select.Empty theme={SelectEmptyTheme}>No options found</Select.Empty>
        </Select.List>
      </Select>
    </div>
  );
};

export const SelectGroupPlaygroundItem = ({
  appearance,
  props: itemProps,
}: ComponentPlaygroundProps<SelectGroupTestProps>) => (
  <ComponentPlayground<SelectGroupTestProps>
    appearance={appearance}
    props={itemProps}
  >
    {(selectProps) => <GroupedSelect {...selectProps} />}
  </ComponentPlayground>
);
