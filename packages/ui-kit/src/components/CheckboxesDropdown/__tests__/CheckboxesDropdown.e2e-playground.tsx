import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Input, InputLightTheme } from '@ui-kit/components/Input';
import { type SelectItem } from '@ui-kit/components/Select';

import SettingsIcon from '@ui-kit/icons/settings.svg';

import {
  CheckboxesDropdown,
  CheckboxesDropdownArrowTheme,
  CheckboxesDropdownButtonTheme,
  type CheckboxesDropdownButtonThemeType,
  CheckboxesDropdownEmptyTheme,
  CheckboxesDropdownIconTheme,
  CheckboxesDropdownItemTheme,
  CheckboxesDropdownListTheme,
  CheckboxesDropdownLoadingMoreTheme,
  CheckboxesDropdownSearchClearTheme,
  CheckboxesDropdownSearchIconTheme,
  CheckboxesDropdownSearchInputTheme,
  CheckboxesDropdownSearchTheme,
  CheckboxesDropdownSelectAllItemTheme,
  CheckboxesDropdownValueTheme,
} from '..';

import {
  DROPDOWN_CLASS_NAME,
  LIST_CLASS_NAME,
  type CheckboxesDropdownScenario,
  type CheckboxesDropdownTestProps,
} from './CheckboxesDropdown.e2e-constants';

const CITIES: SelectItem[] = [
  'New York',
  'Los Angeles',
  'Chicago',
  'Houston',
  'Phoenix',
  'Philadelphia',
  'San Antonio',
].map((name) => ({ value: name, option: name }));

const LONG_ITEMS: SelectItem[] = [
  {
    value: 'es',
    option: 'Fecha límite personalizada para la respuesta del agente',
  },
  {
    value: 'pt',
    option: 'Prazo personalizado para a resposta do agente de inteligência',
  },
];

const VALUE_LABELS = {
  none: 'None selected',
  all: 'All',
  more: (count: number) => `+${count} options`,
};

const SELECT_ALL_LABELS = {
  selectAll: 'Select all',
  selectNone: 'Select none',
};

/**
 * Theme with a border of another width and radius.
 */
const customBorderTheme = {
  ...CheckboxesDropdownButtonTheme,
  '--crm-ui-kit-checkboxes-dropdown-button-border-width': '3px',
  '--crm-ui-kit-checkboxes-dropdown-button-border-radius': '18px',
};

/**
 * Theme without a border, with a focus border of its own.
 */
const customFocusBorderTheme = {
  ...CheckboxesDropdownButtonTheme,
  '--crm-ui-kit-checkboxes-dropdown-button-border-width': '0px',
  '--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-width': '2px',
  '--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-radius': '10px',
};

interface TestDropdownProps {
  /**
   * Theme of the border.
   */
  buttonTheme?: CheckboxesDropdownButtonThemeType;
  /**
   * Options of the list.
   */
  items?: SelectItem[];
  /**
   * Initially selected options.
   */
  defaultValue?: SelectItem[];
  /**
   * Flag, whether the panel is open.
   */
  isOpen?: boolean;
  /**
   * Flag, whether the list has a search field.
   */
  hasSearch?: boolean;
  /**
   * Query of the search field.
   */
  query?: string;
  /**
   * Most rows of the value column.
   */
  maxVisibleValues?: number;
  /**
   * Icon before the text of each option.
   */
  icon?: React.ReactNode;
  /**
   * Rows after the options.
   */
  after?: React.ReactNode;
  /**
   * State rows before the options, such as `CheckboxesDropdown.Loading`.
   */
  states?: React.ReactNode;
  /**
   * Width of the dropdown.
   */
  width?: number;
  /**
   * Flag, whether the border has the error colour.
   */
  isInvalid?: boolean;
  /**
   * Flag, whether the dropdown is disabled.
   */
  isDisabled?: boolean;
  /**
   * Flag, whether the dropdown shows the spinner.
   */
  isLoading?: boolean;
}

const TestDropdown = (props: TestDropdownProps) => {
  const {
    buttonTheme = CheckboxesDropdownButtonTheme,
    items = CITIES,
    defaultValue = [],
    isOpen = false,
    hasSearch = true,
    query,
    maxVisibleValues,
    icon,
    after,
    states,
    width = 300,
    isInvalid,
    isDisabled,
    isLoading,
  } = props;

  return (
    <div
      style={{
        width,
        minHeight: isOpen ? 340 : undefined,
        margin: '8px 24px',
      }}
    >
      <CheckboxesDropdown
        className={DROPDOWN_CLASS_NAME}
        defaultValue={defaultValue}
        isDefaultOpen={isOpen}
        isInvalid={isInvalid}
        isDisabled={isDisabled}
      >
        <CheckboxesDropdown.Button theme={buttonTheme} isLoading={isLoading}>
          <CheckboxesDropdown.CheckboxSelectAll
            theme={CheckboxLightTheme}
            aria-label="Select all"
          />
          <CheckboxesDropdown.Value
            theme={CheckboxesDropdownValueTheme}
            labels={VALUE_LABELS}
            maxVisibleValues={maxVisibleValues}
          />
          <CheckboxesDropdown.Arrow theme={CheckboxesDropdownArrowTheme} />
        </CheckboxesDropdown.Button>
        <CheckboxesDropdown.List
          theme={CheckboxesDropdownListTheme}
          className={LIST_CLASS_NAME}
        >
          {hasSearch && (
            <CheckboxesDropdown.Search
              theme={CheckboxesDropdownSearchTheme}
              {...(query === undefined ? {} : { value: query })}
            >
              <CheckboxesDropdown.SearchIcon
                theme={CheckboxesDropdownSearchIconTheme}
              />
              <CheckboxesDropdown.SearchInput
                theme={CheckboxesDropdownSearchInputTheme}
                aria-label="Search"
                placeholder="Search"
              />
              <CheckboxesDropdown.SearchClear
                theme={CheckboxesDropdownSearchClearTheme}
              />
            </CheckboxesDropdown.Search>
          )}
          {states}
          <CheckboxesDropdown.Options
            aria-label={hasSearch ? undefined : 'Cities'}
          >
            <CheckboxesDropdown.SelectAllItem
              theme={CheckboxesDropdownSelectAllItemTheme}
            >
              <CheckboxesDropdown.CheckboxSelectAll
                theme={CheckboxLightTheme}
              />
              <CheckboxesDropdown.SelectAllOption labels={SELECT_ALL_LABELS} />
            </CheckboxesDropdown.SelectAllItem>
            {items.map((item) => (
              <CheckboxesDropdown.Item
                key={item.value}
                theme={CheckboxesDropdownItemTheme}
                item={item}
              >
                <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
                {icon && (
                  <CheckboxesDropdown.Icon theme={CheckboxesDropdownIconTheme}>
                    {icon}
                  </CheckboxesDropdown.Icon>
                )}
                <CheckboxesDropdown.Option>
                  {item.option}
                </CheckboxesDropdown.Option>
              </CheckboxesDropdown.Item>
            ))}
            {after}
          </CheckboxesDropdown.Options>
          <CheckboxesDropdown.Empty theme={CheckboxesDropdownEmptyTheme}>
            No options found
          </CheckboxesDropdown.Empty>
        </CheckboxesDropdown.List>
      </CheckboxesDropdown>
    </div>
  );
};

const TIME: SelectItem = { value: 'time', option: 'Custom time' };

const renderScenario = (scenario: CheckboxesDropdownScenario) => {
  switch (scenario) {
    case 'none':
      return <TestDropdown />;
    case 'one':
      return <TestDropdown defaultValue={CITIES.slice(0, 1)} />;
    case 'some':
      return <TestDropdown defaultValue={CITIES.slice(0, 3)} />;
    case 'six':
      return <TestDropdown defaultValue={CITIES.slice(0, 6)} />;
    case 'all':
      return <TestDropdown defaultValue={CITIES} />;
    case 'twoVisible':
      return (
        <TestDropdown maxVisibleValues={2} defaultValue={CITIES.slice(0, 3)} />
      );
    case 'invalid':
      return <TestDropdown isInvalid />;
    case 'disabled':
      return <TestDropdown isDisabled defaultValue={CITIES.slice(0, 1)} />;
    case 'loading':
      return <TestDropdown isLoading />;
    case 'narrow':
      return <TestDropdown width={150} defaultValue={CITIES.slice(5, 6)} />;
    case 'longText':
      return (
        <TestDropdown
          items={LONG_ITEMS}
          defaultValue={LONG_ITEMS.slice(0, 1)}
          isOpen
        />
      );
    case 'opened':
      return <TestDropdown isOpen />;
    case 'openedSome':
      return <TestDropdown isOpen defaultValue={CITIES.slice(0, 2)} />;
    case 'openedAll':
      return <TestDropdown isOpen defaultValue={CITIES} />;
    case 'openedNoSearch':
      return (
        <TestDropdown
          isOpen
          hasSearch={false}
          defaultValue={CITIES.slice(1, 2)}
        />
      );
    case 'query':
      return (
        <TestDropdown isOpen query="San" defaultValue={CITIES.slice(0, 1)} />
      );
    case 'nothingFound':
      return <TestDropdown isOpen query="Boston" />;
    case 'icons':
      return (
        <TestDropdown
          isOpen
          hasSearch={false}
          items={CITIES.slice(0, 3)}
          defaultValue={CITIES.slice(0, 1)}
          icon={<SettingsIcon />}
        />
      );
    case 'customOption':
      return (
        <TestDropdown
          isOpen
          hasSearch={false}
          items={CITIES.slice(0, 2)}
          defaultValue={[TIME]}
          after={
            <CheckboxesDropdown.Item
              theme={CheckboxesDropdownItemTheme}
              item={TIME}
            >
              <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
              <div style={{ display: 'flex', gap: 8 }}>
                <Input
                  theme={InputLightTheme}
                  aria-label="Hours"
                  placeholder="0 h"
                  style={{ width: 73 }}
                />
                <Input
                  theme={InputLightTheme}
                  aria-label="Minutes"
                  placeholder="0 m"
                  style={{ width: 77 }}
                />
              </div>
            </CheckboxesDropdown.Item>
          }
        />
      );
    case 'loadingMore':
      return (
        <TestDropdown
          isOpen
          hasSearch={false}
          items={CITIES.slice(0, 3)}
          after={
            <CheckboxesDropdown.LoadingMore
              theme={CheckboxesDropdownLoadingMoreTheme}
            />
          }
        />
      );
    case 'narrowOpened':
      return (
        <TestDropdown
          isOpen
          width={150}
          items={LONG_ITEMS}
          defaultValue={LONG_ITEMS.slice(1)}
        />
      );
    case 'openedLoading':
      return (
        <TestDropdown
          isOpen
          items={[]}
          states={<CheckboxesDropdown.Loading isLoading />}
        />
      );
    case 'customBorder':
      return <TestDropdown buttonTheme={customBorderTheme} />;
    case 'customFocusBorder':
      return <TestDropdown buttonTheme={customFocusBorderTheme} />;
    default:
      scenario satisfies never;

      return null;
  }
};

export const CheckboxesDropdownPlaygroundItem = (
  props: ComponentPlaygroundProps<CheckboxesDropdownTestProps>
) => {
  const { appearance, props: itemProps } = props;

  return (
    <ComponentPlayground<CheckboxesDropdownTestProps>
      appearance={appearance}
      props={itemProps}
    >
      {({ scenario }) => renderScenario(scenario)}
    </ComponentPlayground>
  );
};
