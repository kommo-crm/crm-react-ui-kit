import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered, IconsMap } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Label, LabelTheme } from '@ui-kit/components/Label';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';
import { type SelectItem } from '@ui-kit/components/Select';
import { Input, InputLightTheme } from '@ui-kit/components/Input';

import {
  CheckboxesDropdown,
  type CheckboxesDropdownProps,
  CheckboxesDropdownPrimaryTheme,
} from '..';

const themeMap = {
  CheckboxesDropdownPrimaryTheme,
};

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
  CheckboxesDropdownPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/CheckboxesDropdown';
import { CheckboxLightTheme } from '@kommo-crm/crm-react-ui-kit/Checkbox';

const cities = [
  { value: 'New York', option: '${i18n.t('New York')}' },
  { value: 'Los Angeles', option: '${i18n.t('Los Angeles')}' },
  { value: 'Chicago', option: '${i18n.t('Chicago')}' },
];

function App() {
  const [value, setValue] = useState([]);

  return (
    <CheckboxesDropdown
      theme={CheckboxesDropdownPrimaryTheme}
      value={value}
      onChange={setValue}
    >
      <CheckboxesDropdown.Control>
        <CheckboxesDropdown.CheckboxSelectAll
          theme={CheckboxLightTheme}
          aria-label="${i18n.t('Select all')}"
        />
        <CheckboxesDropdown.Button>
          <CheckboxesDropdown.Value>
            {({ selection }) => {
              if (selection === 'none') {
                return '${i18n.t('None selected')}';
              }

              if (selection === 'all') {
                return '${i18n.t('All')}';
              }

              return (
                <CheckboxesDropdown.ValueList
                  getMoreLabel={(count) => \`+\${count} ${i18n.t('options')}\`}
                />
              );
            }}
          </CheckboxesDropdown.Value>
          <CheckboxesDropdown.Arrow />
        </CheckboxesDropdown.Button>
      </CheckboxesDropdown.Control>
      <CheckboxesDropdown.List>
        <CheckboxesDropdown.Search>
          <CheckboxesDropdown.SearchIcon />
          <CheckboxesDropdown.SearchInput
            aria-label="${i18n.t('Search')}"
            placeholder="${i18n.t('Search')}"
          />
          <CheckboxesDropdown.SearchClear />
        </CheckboxesDropdown.Search>
        <CheckboxesDropdown.Options>
          <CheckboxesDropdown.SelectAll>
            {({ selection }) => (
              <>
                <CheckboxesDropdown.CheckboxSelectAll theme={CheckboxLightTheme} />
                <CheckboxesDropdown.Option>
                  {selection === 'none' ? '${i18n.t('Select all')}' : '${i18n.t('Select none')}'}
                </CheckboxesDropdown.Option>
              </>
            )}
          </CheckboxesDropdown.SelectAll>
          {cities.map((item) => (
            <CheckboxesDropdown.Item key={item.value} item={item}>
              <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
              <CheckboxesDropdown.Option>{item.option}</CheckboxesDropdown.Option>
            </CheckboxesDropdown.Item>
          ))}
        </CheckboxesDropdown.Options>
        <CheckboxesDropdown.Empty>${i18n.t('No options found')}</CheckboxesDropdown.Empty>
      </CheckboxesDropdown.List>
    </CheckboxesDropdown>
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
   * Text before the value inside the button.
   */
  label?: string;
  /**
   * Error text under the control.
   */
  error?: string;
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
   * Id of the button for an outer label.
   */
  buttonId?: string;
}

const renderItems = (items: SelectItem[], icon?: React.ReactNode) => {
  return items.map((item) => (
    <CheckboxesDropdown.Item key={item.value} item={item}>
      <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
      {icon && <CheckboxesDropdown.Icon>{icon}</CheckboxesDropdown.Icon>}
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
    label,
    error,
    icon,
    after,
    onLoadMore,
    buttonId,
  } = options;

  return (
    <CheckboxesDropdown style={{ width: '300px' }} {...props}>
      <CheckboxesDropdown.Control>
        <CheckboxesDropdown.CheckboxSelectAll
          theme={CheckboxLightTheme}
          aria-label={i18n.t('Select all')}
        />
        <CheckboxesDropdown.Button id={buttonId}>
          <CheckboxesDropdown.Value label={label}>
            {({ selection }) => {
              if (selection === 'none') {
                return i18n.t('None selected');
              }

              if (selection === 'all') {
                return i18n.t('All');
              }

              return (
                <CheckboxesDropdown.ValueList
                  getMoreLabel={(count) => `+${count} ${i18n.t('options')}`}
                />
              );
            }}
          </CheckboxesDropdown.Value>
          <CheckboxesDropdown.Arrow />
        </CheckboxesDropdown.Button>
      </CheckboxesDropdown.Control>
      {error && (
        <CheckboxesDropdown.ErrorMessage>
          {error}
        </CheckboxesDropdown.ErrorMessage>
      )}
      <CheckboxesDropdown.List>
        {hasSearch && (
          <CheckboxesDropdown.Search>
            <CheckboxesDropdown.SearchIcon />
            <CheckboxesDropdown.SearchInput
              aria-label={i18n.t('Search')}
              placeholder={i18n.t('Search')}
            />
            <CheckboxesDropdown.SearchClear />
          </CheckboxesDropdown.Search>
        )}
        <CheckboxesDropdown.Options
          onLoadMore={onLoadMore}
          aria-label={hasSearch ? undefined : i18n.t('Cities')}
        >
          <CheckboxesDropdown.SelectAll>
            {({ selection }) => (
              <>
                <CheckboxesDropdown.CheckboxSelectAll
                  theme={CheckboxLightTheme}
                />
                <CheckboxesDropdown.Option>
                  {selection === 'none'
                    ? i18n.t('Select all')
                    : i18n.t('Select none')}
                </CheckboxesDropdown.Option>
              </>
            )}
          </CheckboxesDropdown.SelectAll>
          {renderItems(items, icon)}
          {after}
        </CheckboxesDropdown.Options>
        <CheckboxesDropdown.Empty>
          {i18n.t('No options found')}
        </CheckboxesDropdown.Empty>
      </CheckboxesDropdown.List>
    </CheckboxesDropdown>
  );
};

const meta = {
  title: 'Components/CheckboxesDropdown',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: CheckboxesDropdown,
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    value: { control: false },
    defaultValue: { control: false },
  },
  args: {
    theme: CheckboxesDropdownPrimaryTheme,
    onChange: action('onChange'),
    onOpenChange: action('onOpenChange'),
    isInvalid: false,
    isDisabled: false,
    isLoading: false,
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
      {renderCheckboxesDropdown(
        { ...props, defaultValue: getCities().slice(0, 3) },
        { label: i18n.t('Cities:') }
      )}
      <Label
        theme={LabelTheme}
        text={
          <Text theme={TextPrimaryTheme} size="l">
            {i18n.t('Cities')}
          </Text>
        }
        textPlacement="left"
        htmlFor="checkboxes-dropdown-left"
      >
        {renderCheckboxesDropdown(props, {
          buttonId: 'checkboxes-dropdown-left',
        })}
      </Label>
      <Label
        theme={LabelTheme}
        text={
          <Text theme={TextPrimaryTheme} size="l">
            {i18n.t('Cities')}
          </Text>
        }
        textPlacement="top"
        htmlFor="checkboxes-dropdown-top"
      >
        {renderCheckboxesDropdown(props, {
          buttonId: 'checkboxes-dropdown-top',
        })}
      </Label>
    </div>
  ),
};

export const Invalid: Story = {
  args: { isInvalid: true },
  render: (props) =>
    renderCheckboxesDropdown(props, {
      error: i18n.t('Select at least one city'),
    }),
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (props) => renderCheckboxesDropdown(props),
};

export const Loading: Story = {
  args: { isLoading: true },
  render: (props) => renderCheckboxesDropdown(props),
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
      after: isLoadingMore && <CheckboxesDropdown.LoadingMore />,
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
        <CheckboxesDropdown.Item key="time" item={time}>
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

export const CheckboxesDropdownPrimary: Story = {
  tags: ['!dev'],
  args: { theme: CheckboxesDropdownPrimaryTheme },
  render: (props) => renderCheckboxesDropdown(props),
};
