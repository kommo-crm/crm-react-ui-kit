import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered, IconsMap } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Label, LabelTheme } from '@ui-kit/components/Label';
import {
  Text,
  TextErrorTheme,
  TextPrimaryTheme,
} from '@ui-kit/components/Text';
import { type SelectItem } from '@ui-kit/components/Select';
import { Input, InputLightTheme } from '@ui-kit/components/Input';

import {
  CheckboxesDropdown,
  type CheckboxesDropdownProps,
  CheckboxesDropdownArrowTheme,
  CheckboxesDropdownButtonTheme,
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

const CITY_NAMES = [
  'New York',
  'Los Angeles',
  'Chicago',
  'Houston',
  'Phoenix',
  'Philadelphia',
  'San Antonio',
  'San Diego',
  'Dallas',
  'Austin',
];

const getCities = (): SelectItem[] => {
  return CITY_NAMES.map((name) => ({ value: name, option: i18n.t(name) }));
};

const PORTION_SIZE = 6;

const LOAD_DELAY = 1000;

const USAGE = `
import { useState } from 'react';
import {
  CheckboxesDropdown,
  CheckboxesDropdownArrowTheme,
  CheckboxesDropdownButtonTheme,
  CheckboxesDropdownEmptyTheme,
  CheckboxesDropdownItemTheme,
  CheckboxesDropdownListTheme,
  CheckboxesDropdownSearchClearTheme,
  CheckboxesDropdownSearchIconTheme,
  CheckboxesDropdownSearchInputTheme,
  CheckboxesDropdownSearchTheme,
  CheckboxesDropdownSelectAllItemTheme,
  CheckboxesDropdownValueTheme,
} from '@kommo-crm/crm-react-ui-kit/CheckboxesDropdown';
import { CheckboxLightTheme } from '@kommo-crm/crm-react-ui-kit/Checkbox';
import { Label, LabelTheme } from '@kommo-crm/crm-react-ui-kit/Label';
import { Text, TextPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Text';

const cities = [
${CITY_NAMES.map((name) => `  { value: '${name}', option: '${i18n.t(name)}' },`).join('\n')}
];

function App() {
  const [value, setValue] = useState([]);

  return (
    <Label
      theme={LabelTheme}
      text={
        <Text theme={TextPrimaryTheme} size="l">
          ${i18n.t('Cities')}
        </Text>
      }
      textPlacement="top"
      htmlFor="cities"
    >
      <CheckboxesDropdown
        style={{ width: '300px' }}
        value={value}
        onChange={setValue}
      >
        <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
          <CheckboxesDropdown.CheckboxSelectAll
            theme={CheckboxLightTheme}
            aria-label="${i18n.t('Select all')}"
          />
          <CheckboxesDropdown.Value
            theme={CheckboxesDropdownValueTheme}
            id="cities"
            labels={{
              none: '${i18n.t('None selected')}',
              all: '${i18n.t('All')}',
              more: (count) => \`+\${count} ${i18n.t('options')}\`,
            }}
          />
          <CheckboxesDropdown.Arrow theme={CheckboxesDropdownArrowTheme} />
        </CheckboxesDropdown.Button>
        <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
          <CheckboxesDropdown.Search theme={CheckboxesDropdownSearchTheme}>
            <CheckboxesDropdown.SearchIcon
              theme={CheckboxesDropdownSearchIconTheme}
            />
            <CheckboxesDropdown.SearchInput
              theme={CheckboxesDropdownSearchInputTheme}
              aria-label="${i18n.t('Search')}"
              placeholder="${i18n.t('Search')}"
            />
            <CheckboxesDropdown.SearchClear
              theme={CheckboxesDropdownSearchClearTheme}
            />
          </CheckboxesDropdown.Search>
          <CheckboxesDropdown.Options>
            <CheckboxesDropdown.SelectAllItem
              theme={CheckboxesDropdownSelectAllItemTheme}
            >
              <CheckboxesDropdown.CheckboxSelectAll theme={CheckboxLightTheme} />
              <CheckboxesDropdown.SelectAllOption
                labels={{
                  selectAll: '${i18n.t('Select all')}',
                  selectNone: '${i18n.t('Select none')}',
                }}
              />
            </CheckboxesDropdown.SelectAllItem>
            {cities.map((item) => (
              <CheckboxesDropdown.Item
                key={item.value}
                theme={CheckboxesDropdownItemTheme}
                item={item}
              >
                <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
                <CheckboxesDropdown.Option>{item.option}</CheckboxesDropdown.Option>
              </CheckboxesDropdown.Item>
            ))}
          </CheckboxesDropdown.Options>
          <CheckboxesDropdown.Empty theme={CheckboxesDropdownEmptyTheme}>
            ${i18n.t('No options found')}
          </CheckboxesDropdown.Empty>
        </CheckboxesDropdown.List>
      </CheckboxesDropdown>
    </Label>
  );
}
`;

interface RenderOptions {
  /**
   * Options of the list.
   */
  items?: SelectItem[];
  /**
   * Flag, whether the list has a search field.
   */
  hasSearch?: boolean;
  /**
   * Flag, whether the button shows a spinner.
   */
  isLoading?: boolean;
  /**
   * Id of the error text that describes the value.
   */
  errorId?: string;
  /**
   * Icon before the text of each option.
   */
  icon?: React.ReactNode;
  /**
   * Rows after the options.
   */
  after?: React.ReactNode;
  /**
   * Callback on scrolling to the end of the options.
   */
  onLoadMore?: () => void;
  /**
   * Id of the value for an outer label.
   */
  valueId?: string;
}

const renderItems = (items: SelectItem[], icon?: React.ReactNode) => {
  return items.map((item) => (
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
      <CheckboxesDropdown.Option>{item.option}</CheckboxesDropdown.Option>
    </CheckboxesDropdown.Item>
  ));
};

const renderCheckboxesDropdown = (
  props: CheckboxesDropdownProps,
  options: RenderOptions = {}
) => {
  const {
    items = getCities(),
    hasSearch = true,
    isLoading,
    errorId,
    icon,
    after,
    onLoadMore,
    valueId,
  } = options;

  return (
    <CheckboxesDropdown style={{ width: '300px' }} {...props}>
      <CheckboxesDropdown.Button
        theme={CheckboxesDropdownButtonTheme}
        isLoading={isLoading}
      >
        <CheckboxesDropdown.CheckboxSelectAll
          theme={CheckboxLightTheme}
          aria-label={i18n.t('Select all')}
        />
        <CheckboxesDropdown.Value
          theme={CheckboxesDropdownValueTheme}
          id={valueId}
          aria-describedby={errorId}
          labels={{
            none: i18n.t('None selected'),
            all: i18n.t('All'),
            more: (count) => `+${count} ${i18n.t('options')}`,
          }}
        />
        <CheckboxesDropdown.Arrow theme={CheckboxesDropdownArrowTheme} />
      </CheckboxesDropdown.Button>
      <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
        {hasSearch && (
          <CheckboxesDropdown.Search theme={CheckboxesDropdownSearchTheme}>
            <CheckboxesDropdown.SearchIcon
              theme={CheckboxesDropdownSearchIconTheme}
            />
            <CheckboxesDropdown.SearchInput
              theme={CheckboxesDropdownSearchInputTheme}
              aria-label={i18n.t('Search')}
              placeholder={i18n.t('Search')}
            />
            <CheckboxesDropdown.SearchClear
              theme={CheckboxesDropdownSearchClearTheme}
            />
          </CheckboxesDropdown.Search>
        )}
        <CheckboxesDropdown.Options
          onLoadMore={onLoadMore}
          aria-label={hasSearch ? undefined : i18n.t('Cities')}
        >
          <CheckboxesDropdown.SelectAllItem
            theme={CheckboxesDropdownSelectAllItemTheme}
          >
            <CheckboxesDropdown.CheckboxSelectAll theme={CheckboxLightTheme} />
            <CheckboxesDropdown.SelectAllOption
              labels={{
                selectAll: i18n.t('Select all'),
                selectNone: i18n.t('Select none'),
              }}
            />
          </CheckboxesDropdown.SelectAllItem>
          {renderItems(items, icon)}
          {after}
        </CheckboxesDropdown.Options>
        <CheckboxesDropdown.Empty theme={CheckboxesDropdownEmptyTheme}>
          {i18n.t('No options found')}
        </CheckboxesDropdown.Empty>
      </CheckboxesDropdown.List>
    </CheckboxesDropdown>
  );
};

/**
 * Renders the dropdown with an outer label linked to the value by `htmlFor`:
 * without it a click on the label reaches the first checkbox inside.
 */
const renderWithLabel = (
  props: CheckboxesDropdownProps,
  textPlacement: 'left' | 'top',
  valueId: string
) => (
  <Label
    theme={LabelTheme}
    text={
      <Text theme={TextPrimaryTheme} size="l">
        {i18n.t('Cities')}
      </Text>
    }
    textPlacement={textPlacement}
    htmlFor={valueId}
  >
    {renderCheckboxesDropdown(props, { valueId })}
  </Label>
);

const meta = {
  title: 'Components/CheckboxesDropdown',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  decorators: [
    /**
     * Leaves room for the open list on the docs page: without it the example
     * scrolls inside its frame.
     */
    (Story, { viewMode }) => (
      <div style={{ marginBottom: viewMode === 'docs' ? '240px' : undefined }}>
        <Story />
      </div>
    ),
  ],
  component: CheckboxesDropdown,
  argTypes: {
    value: { control: false },
    defaultValue: { control: false },
  },
  args: {
    onChange: action('onChange'),
    onOpenChange: action('onOpenChange'),
    isInvalid: false,
    isDisabled: false,
    children: null,
  },
  render: (props) => {
    const [{ value = [] }, setArgs] = useArgs<CheckboxesDropdownProps>();

    const handleChange = (next: SelectItem[]) => {
      props.onChange?.(next);
      setArgs({ value: next });
    };

    return renderCheckboxesDropdown({
      ...props,
      value,
      onChange: handleChange,
    });
  },
} satisfies Meta<typeof CheckboxesDropdown>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { value: [] },
  render: (props) => {
    const [{ value = [] }, setArgs] = useArgs<CheckboxesDropdownProps>();

    const handleChange = (next: SelectItem[]) => {
      props.onChange?.(next);
      setArgs({ value: next });
    };

    return renderWithLabel(
      { ...props, value, onChange: handleChange },
      'top',
      'cities'
    );
  },
};

export const Uncontrolled: Story = {
  args: { defaultValue: getCities().slice(0, 7) },
  render: (props) => renderCheckboxesDropdown(props),
};

export const WithoutSearch: Story = {
  render: (props) => renderCheckboxesDropdown(props, { hasSearch: false }),
};

export const WithLabel: Story = {
  render: (props) => (
    <div style={{ display: 'grid', gap: '24px' }}>
      {renderWithLabel(props, 'left', 'checkboxes-dropdown-left')}
      {renderWithLabel(props, 'top', 'checkboxes-dropdown-top')}
    </div>
  ),
};

export const Invalid: Story = {
  args: { isInvalid: true },
  render: (props) => (
    <div style={{ display: 'grid', gap: '4px' }}>
      {renderCheckboxesDropdown(props, { errorId: 'cities-error' })}
      <Text id="cities-error" theme={TextErrorTheme} size="s">
        {i18n.t('Select at least one city')}
      </Text>
    </div>
  ),
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (props) => renderCheckboxesDropdown(props),
};

export const Loading: Story = {
  render: (props) => renderCheckboxesDropdown(props, { isLoading: true }),
};

export const WithIcons: Story = {
  render: (props) =>
    renderCheckboxesDropdown(props, { icon: IconsMap.SettingsIcon }),
};

export const LoadMore: Story = {
  render: (props) => {
    const all = getCities();
    const [count, setCount] = useState(PORTION_SIZE);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    const handleLoadMore = () => {
      if (count >= all.length) {
        return;
      }

      setIsLoadingMore(true);
      setTimeout(() => {
        setCount((current) => current + PORTION_SIZE);
        setIsLoadingMore(false);
      }, LOAD_DELAY);
    };

    return renderCheckboxesDropdown(props, {
      items: all.slice(0, count),
      hasSearch: false,
      onLoadMore: handleLoadMore,
      after: isLoadingMore && (
        <CheckboxesDropdown.LoadingMore
          theme={CheckboxesDropdownLoadingMoreTheme}
        />
      ),
    });
  },
};

export const CustomOption: Story = {
  render: (props) => {
    const time: SelectItem = { value: 'time', option: i18n.t('Custom time') };

    return renderCheckboxesDropdown(props, {
      hasSearch: false,
      items: getCities().slice(0, 3),
      after: (
        <CheckboxesDropdown.Item
          key="time"
          theme={CheckboxesDropdownItemTheme}
          item={time}
        >
          <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <Input
              theme={InputLightTheme}
              aria-label={i18n.t('Hours')}
              placeholder={i18n.t('0 h')}
              style={{ width: '73px' }}
            />
            <Input
              theme={InputLightTheme}
              aria-label={i18n.t('Minutes')}
              placeholder={i18n.t('0 m')}
              style={{ width: '77px' }}
            />
          </div>
        </CheckboxesDropdown.Item>
      ),
    });
  },
};
