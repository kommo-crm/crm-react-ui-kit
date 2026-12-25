import React from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { type SearchFilterProps } from '@ui-kit/components/Search';
import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { noop } from '@ui-kit/utils';

import {
  Select,
  SelectArrowTheme,
  SelectEmptyValueItemTheme,
  type SelectFilter,
  SelectGroupTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchTheme,
  SelectStatusTheme,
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
  ...SelectGroupTheme,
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
    titles,
    width = 300,
    theme,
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
              <Select.SearchIcon />
              <Select.SearchInput placeholder="Search" aria-label="Search" />
              <Select.SearchClear />
            </Select.Search>
          )}
          <Select.Loading isLoading={state === 'loading'} />
          {state === 'error' && (
            <Select.Error theme={SelectStatusTheme}>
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
                theme={theme === 'own' ? OWN_THEME : SelectGroupTheme}
                title={
                  titles === 'long' ? (LONG_TITLES[index] ?? title) : title
                }
              >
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
          <Select.Empty theme={SelectStatusTheme}>
            No options found
          </Select.Empty>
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
