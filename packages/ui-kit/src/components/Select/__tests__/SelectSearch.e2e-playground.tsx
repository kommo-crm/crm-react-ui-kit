import React, { type ReactNode, useEffect, useState } from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { Portal } from '@ui-kit/components/Portal';

import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';

import {
  Text,
  TextInheritColorTheme,
  TextPrimaryTheme,
} from '@ui-kit/components/Text';

import SettingsIcon from '@ui-kit/icons/settings.svg';
import CloseIcon from '@ui-kit/icons/close.svg';

import { type SearchFilterProps } from '@ui-kit/components/Search';

import { noop } from '@ui-kit/utils';

import {
  Select,
  SelectArrowTheme,
  SelectEmptyValueItemTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchTheme,
  SelectSearchIconTheme,
  SelectSearchInputTheme,
  SelectSearchClearTheme,
  SelectEmptyTheme,
  SelectErrorTheme,
  SelectLoadingMoreTheme,
} from '..';
import { type SelectFilter, type SelectItem } from '../Select.types';

import {
  LOADS_ATTRIBUTE,
  SEARCH_LIST_CLASS_NAME,
  SEARCH_SELECT_CLASS_NAME,
  type SelectSearchScenario,
  type SelectSearchTestProps,
} from './SelectSearch.e2e-constants';

/**
 * The first seven options and the queries of the cases repeat the design.
 */
const CURRENCIES: SelectItem[] = [
  { value: 'usd', option: 'US Dollar' },
  { value: 'eur', option: 'Euro' },
  { value: 'aed', option: 'United Arab Emirates Dirham' },
  { value: 'afn', option: 'Afghan Afghani' },
  { value: 'all', option: 'Albanian Lek' },
  { value: 'amd', option: 'Armenian Dram' },
  { value: 'ang', option: 'Netherlands Antillean Guilder' },
  { value: 'ars', option: 'Argentine Peso' },
  { value: 'aud', option: 'Australian Dollar' },
  { value: 'cad', option: 'Canadian Dollar' },
];

const createItems = (count: number): SelectItem[] =>
  Array.from({ length: count }, (_, index) => ({
    value: `option${index + 1}`,
    option: `Option ${index + 1}`,
  }));

const LONG_QUERY =
  'Fecha límite personalizada para la respuesta del agente de inteligencia';

interface TestSelectProps {
  query?: string;
  isServer?: boolean;
  /**
   * Pause before the query is sent; without it nothing is sent.
   */
  searchDelay?: number;
  /**
   * Selected item; the first one by default.
   */
  selected?: SelectItem;
  field?: ReactNode;
  states?: ReactNode;
  items?: SelectItem[];
  more?: ReactNode;
  empty?: ReactNode;
  afterSelect?: ReactNode;
  width?: number;
  /**
   * Height of the page part under the list: 304 fits a list of the max height.
   */
  height?: number;
  isOpenedByDefault?: boolean;
  onLoadMore?: () => void;
  /**
   * Theme of the list.
   */
  listTheme?: typeof SelectListTheme;
  /**
   * Item of Select.EmptyValueItem before the options; it is selected.
   */
  emptyValue?: SelectItem;
}

const FIELD = [
  <Select.SearchIcon theme={SelectSearchIconTheme} key="icon" />,
  <Select.SearchInput
    theme={SelectSearchInputTheme}
    key="input"
    placeholder="Search"
    aria-label="Search"
  />,
  <Select.SearchClear theme={SelectSearchClearTheme} key="clear" />,
];

const EMPTY = (
  <Select.Empty theme={SelectEmptyTheme}>
    <Text theme={TextPrimaryTheme} size="l" isEllipsis>
      No options found
    </Text>
  </Select.Empty>
);

const TestSelect = (props: TestSelectProps) => {
  const {
    query,
    isServer,
    searchDelay,
    selected,
    field = FIELD,
    states,
    items = CURRENCIES,
    more,
    empty = EMPTY,
    afterSelect,
    width = 300,
    height = 280,
    isOpenedByDefault = true,
    onLoadMore,
    listTheme = SelectListTheme,
    emptyValue,
  } = props;

  const searchProps: SearchFilterProps<SelectFilter> =
    searchDelay === undefined
      ? { filter: isServer ? null : undefined }
      : { filter: null, onSearch: noop, searchDelay };

  return (
    <div style={{ width, height, margin: '0 24px' }}>
      <Select
        theme={SelectRootTheme}
        className={SEARCH_SELECT_CLASS_NAME}
        defaultValue={selected ?? emptyValue ?? items[0]}
        isDefaultOpen={isOpenedByDefault}
      >
        <Select.Button theme={SelectButtonLightTheme}>
          <Select.Value placeholder="Currency" />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>
        <Select.List theme={listTheme} className={SEARCH_LIST_CLASS_NAME}>
          <Select.Search
            theme={SelectSearchTheme}
            {...(query === undefined ? {} : { value: query })}
            {...searchProps}
          >
            {field}
          </Select.Search>
          {states}
          <Select.Options onLoadMore={onLoadMore}>
            {emptyValue && (
              <Select.EmptyValueItem
                theme={SelectEmptyValueItemTheme}
                item={emptyValue}
              />
            )}
            {items.map((item) => (
              <Select.Item
                theme={SelectItemTheme}
                key={item.value}
                item={item}
              />
            ))}
            {more}
          </Select.Options>
          {empty}
        </Select.List>
      </Select>
      {afterSelect}
    </div>
  );
};

/**
 * Adds a portion of ten options on each call and counts the calls
 * in an attribute of the body for the test.
 */
const LoadMoreSelect = () => {
  const [items, setItems] = useState(() => createItems(10));

  useEffect(() => {
    document.body.setAttribute(LOADS_ATTRIBUTE, '0');
  }, []);

  const handleLoadMore = () => {
    const loads = Number(document.body.getAttribute(LOADS_ATTRIBUTE)) + 1;

    document.body.setAttribute(LOADS_ATTRIBUTE, String(loads));
    setItems((current) => [
      ...current,
      ...createItems(current.length + 10).slice(current.length),
    ]);
  };

  const onLoadMore = items.length < 30 ? handleLoadMore : undefined;

  return (
    <TestSelect
      items={items}
      isServer
      onLoadMore={onLoadMore}
      afterSelect={<button type="button">Add currency</button>}
    />
  );
};

const errorRow = (text: string, link: string) => (
  <Select.Error theme={SelectErrorTheme}>
    <Text theme={TextInheritColorTheme} size="l" isEllipsis>
      {text}
    </Text>
    <Link
      theme={LinkPrimaryTheme}
      href="#retry"
      style={{ marginLeft: '0.25em' }}
    >
      {link}
    </Link>
  </Select.Error>
);

/**
 * A Select whose panel holds a field rendered into the body through a portal.
 */
const PortalledFieldSelect = () => (
  <Select
    theme={SelectRootTheme}
    className={SEARCH_SELECT_CLASS_NAME}
    isDefaultOpen
  >
    <Select.Button theme={SelectButtonLightTheme}>Outer</Select.Button>
    <Select.List theme={SelectListTheme}>
      <Select.Search theme={SelectSearchTheme}>
        <Select.SearchInput
          theme={SelectSearchInputTheme}
          aria-label="Outer query"
        />
      </Select.Search>
      <Portal>
        <input
          aria-label="Portalled field"
          style={{ position: 'fixed', right: 16, bottom: 16 }}
        />
      </Portal>
      <Select.Options>
        {CURRENCIES.slice(0, 3).map((item) => (
          <Select.Item key={item.value} theme={SelectItemTheme} item={item} />
        ))}
      </Select.Options>
    </Select.List>
  </Select>
);

/**
 * A Select with the search inside the open panel of another one. The outer
 * Select gets a new `onOpenChange` on each render, and typing into the nested
 * controlled field renders it again.
 */
const NestedSelect = () => {
  const [query, setQuery] = useState('');

  const handleQueryChange = (value: string) => setQuery(value);

  return (
    <Select
      theme={SelectRootTheme}
      className={SEARCH_SELECT_CLASS_NAME}
      isDefaultOpen
      onOpenChange={() => undefined}
    >
      <Select.Button theme={SelectButtonLightTheme}>Outer</Select.Button>
      <Select.List theme={SelectListTheme}>
        <Select.Search theme={SelectSearchTheme}>
          <Select.SearchIcon
            theme={SelectSearchIconTheme}
            data-testid="outer-icon"
          />
          <Select.SearchInput
            theme={SelectSearchInputTheme}
            aria-label="Outer query"
          />
        </Select.Search>
        <Select theme={SelectRootTheme}>
          <Select.Button theme={SelectButtonLightTheme}>Inner</Select.Button>
          <Select.List theme={SelectListTheme}>
            <Select.Search
              theme={SelectSearchTheme}
              value={query}
              onChange={handleQueryChange}
            >
              <Select.SearchInput
                theme={SelectSearchInputTheme}
                aria-label="Inner query"
              />
            </Select.Search>
            <Select.Options>
              {CURRENCIES.slice(0, 3).map((item) => (
                <Select.Item
                  key={item.value}
                  theme={SelectItemTheme}
                  item={item}
                />
              ))}
            </Select.Options>
          </Select.List>
        </Select>
        <Select.Options>
          {CURRENCIES.slice(3, 5).map((item) => (
            <Select.Item key={item.value} theme={SelectItemTheme} item={item} />
          ))}
        </Select.Options>
      </Select.List>
    </Select>
  );
};

const renderScenario = (scenario: SelectSearchScenario) => {
  switch (scenario) {
    case 'opened':
      return <TestSelect height={304} />;
    case 'query':
      return <TestSelect query="Eur" />;
    case 'longQuery':
      return <TestSelect height={304} query={LONG_QUERY} isServer />;
    case 'ownIcons':
      return (
        <TestSelect
          query="Dollar"
          field={[
            <Select.SearchIcon theme={SelectSearchIconTheme} key="icon">
              <SettingsIcon />
            </Select.SearchIcon>,
            <Select.SearchInput
              theme={SelectSearchInputTheme}
              key="input"
              aria-label="Search"
            />,
            <Select.SearchClear theme={SelectSearchClearTheme} key="clear">
              <CloseIcon />
            </Select.SearchClear>,
          ]}
        />
      );
    case 'narrow':
      return <TestSelect width={150} query="Peso" />;
    case 'nothingFound':
      return <TestSelect query="Dogecoin" />;
    case 'loading':
      return (
        <TestSelect
          height={304}
          query="Eur"
          isServer
          states={<Select.Loading isLoading data-testid="loading" />}
        />
      );
    case 'pause':
      return (
        <TestSelect
          items={createItems(20)}
          selected={{ value: 'option15', option: 'Option 15' }}
          searchDelay={60_000}
          states={<Select.Loading isLoading={false} data-testid="loading" />}
        />
      );
    case 'error':
      return (
        <TestSelect
          query="Dogecoin"
          isServer
          states={errorRow("Couldn't load data.", 'Try again')}
        />
      );
    case 'loadingMore':
      return (
        <TestSelect
          items={CURRENCIES.slice(0, 3)}
          more={<Select.LoadingMore theme={SelectLoadingMoreTheme} />}
        />
      );
    case 'longEmpty':
      return (
        <TestSelect
          width={150}
          query="Yen"
          empty={
            <Select.Empty theme={SelectEmptyTheme}>
              <Text theme={TextPrimaryTheme} size="l" isEllipsis>
                No se encontraron opciones
              </Text>
            </Select.Empty>
          }
        />
      );
    case 'longError':
      return (
        <TestSelect
          width={150}
          query="Dol"
          isServer
          states={errorRow(
            'Não foi possível carregar os dados.',
            'Tentar novamente'
          )}
        />
      );
    case 'closed':
      return <TestSelect isOpenedByDefault={false} />;
    case 'emptyValue':
      return <TestSelect emptyValue={{ value: 0, option: 'No currency' }} />;
    case 'closedThemeTop':
      return (
        <TestSelect
          isOpenedByDefault={false}
          listTheme={{
            ...SelectListTheme,
            '--crm-ui-kit-list-top': '40px',
          }}
        />
      );
    case 'retry':
      return (
        <TestSelect
          states={errorRow("Couldn't load data.", 'Try again')}
          isServer
          afterSelect={<button type="button">Add currency</button>}
        />
      );
    case 'loadMore':
      return <LoadMoreSelect />;
    case 'nested':
      return <NestedSelect />;
    case 'portalled':
      return <PortalledFieldSelect />;
    default:
      scenario satisfies never;

      return null;
  }
};

export const SelectSearchPlaygroundItem = (
  props: ComponentPlaygroundProps<SelectSearchTestProps>
) => {
  const { appearance, props: itemProps } = props;

  return (
    <ComponentPlayground<SelectSearchTestProps>
      appearance={appearance}
      props={itemProps}
    >
      {({ scenario }) => renderScenario(scenario)}
    </ComponentPlayground>
  );
};

/**
 * Open search panel inside a container that is hidden on mount, near
 * the bottom of the window.
 */
export const SelectSearchHiddenPlayground = (
  props: Pick<ComponentPlaygroundProps<SelectSearchTestProps>, 'appearance'>
) => {
  const { appearance } = props;

  return (
    <div data-testid="bounds" style={{ display: 'none', paddingTop: 310 }}>
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'opened' }}
      />
    </div>
  );
};
