import React, { useState, useRef, useEffect } from 'react';
import { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';
import CloseIcon from '@ui-kit/icons/close.svg';
import {
  Text,
  TextPrimaryTheme,
  TextErrorTheme,
} from '@ui-kit/components/Text';
import {
  SelectButtonDarkTheme,
  SelectButtonLightTheme,
  SelectButtonThemeType,
} from '@ui-kit/components/SelectButton';

import SettingsIcon from '@ui-kit/icons/settings.svg';
import CopyIcon from '@ui-kit/icons/copy.svg';
import DeleteIcon from '@ui-kit/icons/delete.svg';

import { Badge, BadgeSafetyTheme } from '@ui-kit/components/Badge';
import { Input, InputDarkTheme } from '@ui-kit/components/Input';

import { Select } from '../Select';
import { SelectItem } from '../Select.types';
import { SelectProps } from '../Select.props';
import { type ContentProps } from '../components/Content';

import {
  SelectArrowTheme,
  SelectSearchTheme,
  SelectStatusTheme,
  type StringSelectItem,
  SelectItemTheme,
  SelectListTheme,
  SelectIconTheme,
} from '..';
import { SelectRootTheme } from '../Select.theme';

import footerStyles from './WithFooter.module.css';

const getOptionLabel = (index: number) => `${i18n.t('Option')} ${index}`;

const DefaultSelectItems = [
  {
    value: 'Option 1',
    option: getOptionLabel(1),
    icon: <SettingsIcon width={20} height={20} />,
  },
  {
    value: 'Option 2',
    option: getOptionLabel(2),
    icon: <CopyIcon width={20} height={20} />,
  },
  {
    value: 'Option 3',
    option: getOptionLabel(3),
    icon: <DeleteIcon width={20} height={20} />,
  },
  {
    value: 'Option 4',
    option: (
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {getOptionLabel(4)}{' '}
        <Badge theme={BadgeSafetyTheme} style={{ marginLeft: 8 }}>
          Badge
        </Badge>
      </div>
    ),
    title: getOptionLabel(4),
  },
  { value: 'Option 5', option: getOptionLabel(5) },
  { value: 'Option 6', option: getOptionLabel(6) },
  {
    value: 'Option 7',
    option: i18n.t('Really very long option'),
    title: i18n.t('Really very long option'),
  },
  { value: 'Option 8', option: getOptionLabel(8) },
  { value: 'Option 9', option: getOptionLabel(9) },
];

type SelectStoryProps = SelectProps & {
  description: string;
  placeholder?: string;
  isInvalid?: boolean;
  selectButtonTheme?: SelectButtonThemeType;
};

const renderTextDescription = (text: string) => {
  return (
    <Text size="l" theme={TextPrimaryTheme}>
      {i18n.t(text)}
    </Text>
  );
};

const SelectWrapper = (props: SelectStoryProps) => {
  const { description, placeholder, value: valueProp, ...restProps } = props;

  const [value, setValue] = useState<SelectProps['value'] | undefined>(
    valueProp
  );

  const handleChange = (item: SelectItem) => {
    props?.onChange!(item);

    setValue(item);
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      {renderTextDescription(description)}

      <Select.Root {...restProps} value={value} onChange={handleChange}>
        <Select.Button
          theme={props.selectButtonTheme || SelectButtonLightTheme}
        >
          <Select.Value placeholder={placeholder} />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>

        <Select.List theme={SelectListTheme}>
          {DefaultSelectItems.map((item, index) => (
            <Select.Item
              theme={SelectItemTheme}
              key={item.value}
              item={item}
              index={index}
            />
          ))}
        </Select.List>
      </Select.Root>
    </div>
  );
};

const IconsSelect = (props: SelectStoryProps) => {
  const { description, placeholder, value: valueProp, ...restProps } = props;

  const [value, setValue] = useState<SelectProps['value'] | undefined>(
    valueProp
  );
  const selectedIcon = DefaultSelectItems.find(
    (el) => el.value === value?.value
  )?.icon;

  const handleChange = (item: SelectItem) => {
    props.onChange!(item);

    if ('value' in props) {
      setValue(item);
    }
  };

  return (
    <div>
      {renderTextDescription(description)}

      <Select.Root {...restProps} value={value} onChange={handleChange}>
        <Select.Button
          theme={props.selectButtonTheme || SelectButtonLightTheme}
        >
          <Select.Value placeholder={placeholder}>
            <Select.Icon theme={SelectIconTheme}>{selectedIcon}</Select.Icon>

            <Select.Option>{value?.option}</Select.Option>
          </Select.Value>

          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>

        <Select.List theme={SelectListTheme}>
          {DefaultSelectItems.map((item, index) => (
            <Select.Item
              theme={SelectItemTheme}
              key={item.value}
              item={item}
              index={index}
            >
              <Select.Icon theme={SelectIconTheme}>{item.icon}</Select.Icon>

              <Select.Option title={item.title}>{item.option}</Select.Option>
            </Select.Item>
          ))}
        </Select.List>
      </Select.Root>
    </div>
  );
};

type BaseSelectProps = Omit<SelectStoryProps, 'description'> & {
  width?: React.CSSProperties['width'];
  contentProps?: Pick<ContentProps, 'avoidCollisions' | 'collisionBoundary'>;
};

const BaseSelect = (props: BaseSelectProps) => {
  const {
    placeholder,
    value: valueProp,
    width = '100%',
    contentProps,
    ...restProps
  } = props;

  const isControlled = 'value' in props;

  const [value, setValue] = useState<SelectProps['value'] | undefined>(
    valueProp
  );

  const handleChange = (item: SelectItem) => {
    props.onChange?.(item);

    if (isControlled) {
      setValue(item);
    }
  };

  const controlledProps = isControlled ? { value } : {};

  const options = DefaultSelectItems.map((item, index) => (
    <Select.Item
      theme={SelectItemTheme}
      key={item.value}
      item={item}
      index={index}
    />
  ));

  return (
    <div style={{ width }}>
      <Select.Root {...restProps} {...controlledProps} onChange={handleChange}>
        <Select.Button
          theme={props.selectButtonTheme || SelectButtonLightTheme}
        >
          <Select.Value placeholder={placeholder} />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>

        {contentProps ? (
          <Select.Content theme={SelectListTheme} {...contentProps}>
            <Select.Viewport>{options}</Select.Viewport>
          </Select.Content>
        ) : (
          <Select.List theme={SelectListTheme}>{options}</Select.List>
        )}
      </Select.Root>
    </div>
  );
};

const USAGE = `
import { useState } from "react";
import {
  Select,
  SelectArrowTheme,
  SelectButtonLightTheme,
  SelectItem,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
} from "@kommo-crm/crm-react-ui-kit/Select";

const DefaultSelectItems = [
  { value: "Option 1", option: "${i18n.t('Option')} 1" },
  { value: "Option 2", option: "${i18n.t('Option')} 2" },
  { value: "Option 3", option: "${i18n.t('Option')} 3" },
  {
    value: 'Option 4',
    option: (
      <div style={{ display: 'flex', alignItems: 'center' }}>
        ${i18n.t('Option')} 4{' '}
        <Badge
          theme={BadgeSafetyTheme}
          style={{ marginLeft: 8 }}
        >
          Badge
        </Badge>
      </div>
    ),
    title: ${i18n.t('Option')} 4,
  },
  { value: "Option 5", option: "${i18n.t('Option')} 5" },
  { value: "Option 6", option: "${i18n.t('Option')} 6" },
  {
    value: "Option 7",
    option:
      ${i18n.t('Really very long option')},
    title:
      ${i18n.t('Really very long option')},
  },
  { value: "Option 8", option: "${i18n.t('Option')} 8" },
  { value: "Option 9", option: "${i18n.t('Option')} 9" },
];

function App() {
  const [value, setValue] = useState<SelectItem>(DefaultSelectItems[0]);

  const handleChange = (item: SelectItem) => {
    setValue(item);
  };

  return (
    <Select.Root theme={SelectRootTheme} value={value} onChange={handleChange}>
      <Select.Button theme={SelectButtonLightTheme}>
        <Select.Value placeholder="Placeholder" />
        <Select.Arrow theme={SelectArrowTheme} />
      </Select.Button>

      <Select.List theme={SelectListTheme}>
        {DefaultSelectItems.map((item, index) => (
          <Select.Item
            theme={SelectItemTheme}
            key={item.value}
            item={item}
            index={index}
          />
        ))}
      </Select.List>
    </Select.Root>
  );
}
`;

const meta = {
  title: 'Components/Select',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: {
        code: USAGE,
        language: 'jsx',
      },
    },
  },
  decorators: [
    (Story, context) =>
      /**
       * A fullscreen story fills the canvas itself,
       * the space below would only add a page scroll.
       */
      context.parameters.layout === 'fullscreen' ? (
        <Story />
      ) : (
        <div style={{ width: '100%', marginBottom: '200px' }}>
          <Story />
        </div>
      ),
  ],
  args: {
    onChange: action('onChange'),
    isDisabled: false,
    children: null,
    isInvalid: false,
    theme: SelectRootTheme,
  },
  component: Select,
  render: (props: Omit<SelectStoryProps, 'description'>) => (
    <BaseSelect {...props} />
  ),
} satisfies Meta<typeof Select>;

export default meta;

type SelectStory = StoryObj<Omit<SelectStoryProps, 'description'>>;

export const Default: SelectStory = {
  args: {
    value: DefaultSelectItems[0],
  },
};

export const Uncontrolled: SelectStory = {
  args: {
    defaultValue: DefaultSelectItems[0],
  },
};

export const States: StoryObj = {
  render: (props) => {
    return (
      <div style={{ width: '100%' }}>
        <SelectWrapper
          {...props}
          theme={SelectRootTheme}
          description="Disabled"
          isDisabled={true}
          value={DefaultSelectItems[0]}
        />

        <SelectWrapper
          {...props}
          theme={SelectRootTheme}
          description="With preselected item"
          placeholder="Select with Initial Value"
          value={DefaultSelectItems[2]}
        />

        <SelectWrapper
          {...props}
          theme={SelectRootTheme}
          description="With Placeholder"
          placeholder="Placeholder"
        />

        <SelectWrapper
          {...props}
          theme={SelectRootTheme}
          description="Invalid"
          isInvalid={true}
          value={DefaultSelectItems[0]}
        />
      </div>
    );
  },
};

export const WithIcons: StoryObj = {
  render: (props) => {
    return (
      <div style={{ width: '100%' }}>
        <IconsSelect
          {...props}
          theme={SelectRootTheme}
          description={i18n.t('Custom items with icons')}
          value={DefaultSelectItems[0]}
        />
      </div>
    );
  },
};

export const SelectButtonLight: StoryObj = {
  tags: ['!dev'],
  args: {
    selectButtonTheme: SelectButtonLightTheme,
    placeholder: i18n.t('Value'),
  },
};

export const SelectButtonDark: StoryObj = {
  tags: ['!dev'],
  args: {
    selectButtonTheme: SelectButtonDarkTheme,
    placeholder: i18n.t('Value'),
  },
};

export const Directions: StoryObj = {
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    avoidCollisions: true,
  },
  argTypes: {
    avoidCollisions: {
      control: 'boolean',
    },
  },
  render: ({
    avoidCollisions,
    ...props
  }: Pick<ContentProps, 'avoidCollisions'>) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '100vh',
      }}
    >
      {[0, 1, 2].map((key) => (
        <BaseSelect
          key={key}
          {...props}
          width={240}
          theme={SelectRootTheme}
          value={DefaultSelectItems[0]}
          contentProps={{ avoidCollisions }}
        />
      ))}
    </div>
  ),
};

const autoClosePresets = [
  { value: 'never', option: i18n.t('Never auto-close') },
  { value: 'hour', option: i18n.t('1 hour') },
  { value: 'day', option: i18n.t('1 day') },
  { value: 'three-days', option: i18n.t('3 days') },
  { value: 'week', option: i18n.t('1 week') },
];

const durationInputTheme = {
  ...InputDarkTheme,
  '--crm-ui-kit-input-after-min-width': '0px',
  '--crm-ui-kit-input-border-radius': '3px',
  '--crm-ui-kit-input-padding-left': '7px',
};

const footerListTheme = {
  ...SelectListTheme,
  '--crm-ui-kit-list-left': '0px',
  '--crm-ui-kit-list-width': 'calc(100% - 2px)',
  '--crm-ui-kit-list-padding-right': '0px',
  '--crm-ui-kit-list-margin-right': '0px',
  '--crm-ui-kit-list-max-height': 'min(220px, calc(100dvh - 80px))',
};

const FooterSelect = (props: SelectProps) => {
  const [value, setValue] = useState<SelectItem>(autoClosePresets[0]);
  const [isOpen, setIsOpen] = useState(true);
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('0');

  const handleChange = (item: SelectItem) => {
    setValue(item);
    props.onChange?.(item);
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      const total = typeof value.value === 'number' ? value.value : 0;

      setHours(String(Math.floor(total / 60)));
      setMinutes(String(total % 60));
    }

    setIsOpen(open);
    props.onOpenChange?.(open);
  };

  /**
   * The example uses the design frame for the fields and presets. Enter or
   * the Option row confirms the draft. Zero restores Never auto-close.
   */
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const total = Number(hours) * 60 + Number(minutes);

    if (!Number.isSafeInteger(total)) {
      return;
    }

    handleChange(
      total === 0
        ? autoClosePresets[0]
        : {
            value: total,
            option: `${Number(hours)} ${i18n.t('h')} ${Number(minutes)} ${i18n.t('m')}`,
          }
    );
    handleOpenChange(false);
  };

  return (
    <div className={footerStyles.example}>
      <Select.Root
        {...props}
        className={footerStyles.select}
        value={value}
        onChange={handleChange}
        isOpen={isOpen && !props.isDisabled}
        onOpenChange={handleOpenChange}
      >
        <Select.Button theme={SelectButtonLightTheme}>
          <Select.Value />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>
        <Select.Content theme={footerListTheme}>
          <Select.Viewport>
            {autoClosePresets.map((item, index) => (
              <Select.Item
                key={item.value}
                item={item}
                index={index}
                theme={SelectItemTheme}
              />
            ))}
          </Select.Viewport>
          <Select.Footer>
            <form
              className={footerStyles.duration}
              data-selected={typeof value.value === 'number' || undefined}
              onSubmit={handleSubmit}
            >
              <button type="submit" className={footerStyles.option}>
                {i18n.t('Option')}
              </button>
              <div className={footerStyles.hours}>
                <Input
                  theme={durationInputTheme}
                  aria-label={i18n.t('Hours')}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={hours}
                  onChange={(event) => setHours(event.target.value)}
                  after={
                    <span className={footerStyles.unit}>{i18n.t('h')}</span>
                  }
                />
              </div>
              <div className={footerStyles.minutes}>
                <Input
                  theme={durationInputTheme}
                  aria-label={i18n.t('Minutes')}
                  inputMode="numeric"
                  pattern="[0-5]?[0-9]"
                  value={minutes}
                  onChange={(event) => setMinutes(event.target.value)}
                  after={
                    <span className={footerStyles.unit}>{i18n.t('m')}</span>
                  }
                />
              </div>
            </form>
          </Select.Footer>
        </Select.Content>
      </Select.Root>
    </div>
  );
};

export const WithFooter: StoryObj<typeof meta> = {
  parameters: {
    layout: 'fullscreen',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/acKdu6iKcHmxEWzUi0eNJq/?node-id=7871-115727',
    },
  },
  render: (props) => <FooterSelect {...props} />,
};

const CollisionBoundarySelect = (props: Partial<BaseSelectProps>) => {
  const [boundary, setBoundary] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setBoundary}
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        width: 280,
        height: 320,
        padding: 16,
        boxSizing: 'border-box',
        border: '1px dashed currentColor',
      }}
    >
      <BaseSelect
        {...props}
        theme={SelectRootTheme}
        value={DefaultSelectItems[0]}
        contentProps={{ collisionBoundary: boundary }}
      />
    </div>
  );
};

export const CollisionBoundary: StoryObj = {
  render: (props) => <CollisionBoundarySelect {...props} />,
};

const currencies =
  'USD EUR AED AFN ALL AMD ANG ARS AUD CAD BGN BOB BRL CHF CNY COP CZK DKK GBP JPY'.split(
    ' '
  );

const getCurrencies = (codes: string[]) => {
  const names = new Intl.DisplayNames(i18n.language.replace('_', '-'), {
    type: 'currency',
  });

  return codes.map((value) => ({ value, option: names.of(value) ?? value }));
};

type SearchState =
  | 'Default'
  | 'Typing'
  | 'Loading'
  | 'Empty'
  | 'Error'
  | 'Loading more'
  | 'Custom icons';

interface ExampleProps
  extends Pick<SelectProps, 'onChange' | 'isDisabled' | 'isInvalid'> {
  items?: StringSelectItem[];
  state?: SearchState;
  initialQuery?: string;
  hasEmptyValue?: boolean;
  width?: number;
  language?: string;
  onSearch?: (query: string) => void;
  onLoadMore?: () => void;
  onRetry?: () => void;
}

const SearchExample = ({
  items = getCurrencies(currencies),
  state = 'Default',
  initialQuery = '',
  hasEmptyValue,
  width = 300,
  language,
  onSearch,
  onLoadMore,
  onRetry,
  ...rootProps
}: ExampleProps) => {
  const [query, setQuery] = useState(initialQuery);
  const filter = onSearch ? null : undefined;
  const t = (key: string) => i18n.t(key, { lng: language });
  const label = t(hasEmptyValue ? 'Bot' : 'Currency');

  return (
    <div style={{ width }}>
      <Select.Root {...rootProps} theme={SelectRootTheme} isDefaultOpen>
        <Select.Button theme={SelectButtonLightTheme}>
          <Select.Value placeholder={label} />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>
        <Select.Content theme={SelectListTheme}>
          <Select.Search
            theme={SelectSearchTheme}
            value={query}
            onChange={(next) => setQuery(next)}
            onSearch={onSearch}
            filter={filter}
          >
            <Select.SearchIcon>
              {state === 'Custom icons' ? <SettingsIcon /> : undefined}
            </Select.SearchIcon>
            <Select.SearchInput
              aria-label={t('Search')}
              placeholder={t('Search')}
            />
            <Select.SearchClear>
              {state === 'Custom icons' ? <CloseIcon /> : undefined}
            </Select.SearchClear>
          </Select.Search>
          {state === 'Loading' && <Select.Loading />}
          {state === 'Error' && (
            <Select.Error theme={SelectStatusTheme}>
              <Text theme={TextErrorTheme} size="l" isEllipsis>
                {t("Couldn't load data.")}
              </Text>
              {onRetry && (
                <Link
                  href="#retry"
                  theme={LinkPrimaryTheme}
                  onClick={(event) => {
                    event.preventDefault();
                    onRetry();
                  }}
                >
                  {t('Try again')}
                </Link>
              )}
            </Select.Error>
          )}
          <Select.Viewport onLoadMore={onLoadMore}>
            {hasEmptyValue && (
              <Select.EmptyValueItem
                theme={SelectItemTheme}
                item={{ value: 0, option: t('No bot selected') }}
              />
            )}
            {items.map((item) => (
              <Select.Item
                key={item.value}
                item={item}
                theme={SelectItemTheme}
              />
            ))}
            {state === 'Loading more' && (
              <Select.LoadingMore theme={SelectStatusTheme} />
            )}
          </Select.Viewport>
          <Select.Empty theme={SelectStatusTheme}>
            <Text theme={TextPrimaryTheme} size="l" isEllipsis>
              {t('No options found')}
            </Text>
          </Select.Empty>
        </Select.Content>
      </Select.Root>
    </div>
  );
};

const pageSize = 50;

const ServerSearchExample = (
  props: Pick<SelectProps, 'onChange' | 'isDisabled' | 'isInvalid'>
) => {
  const all = getCurrencies(Intl.supportedValuesOf('currency'));
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const [state, setState] = useState<SearchState>('Default');
  const requestCount = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleSearch = (next: string) => {
    clearTimeout(timer.current);
    setQuery(next);
    setLimit(pageSize);
    requestCount.current += 1;
    setState('Loading');
    timer.current = setTimeout(() => {
      setState(requestCount.current % 3 === 0 ? 'Error' : 'Default');
    }, 400);
  };

  const found = all.filter(({ option, value }) =>
    (option + ' ' + value).toLowerCase().includes(query.toLowerCase())
  );

  const handleLoadMore = () => {
    setState('Loading more');
    timer.current = setTimeout(() => {
      setLimit((current) => current + pageSize);
      setState('Default');
    }, 400);
  };

  const onLoadMore =
    limit < found.length && state === 'Default' ? handleLoadMore : undefined;

  return (
    <SearchExample
      {...props}
      state={state}
      items={found.slice(0, limit)}
      onSearch={handleSearch}
      onLoadMore={onLoadMore}
      onRetry={() => handleSearch(query)}
    />
  );
};

export const Search: SelectStory = {
  render: (props) => <SearchExample {...props} />,
};

const stateQueries: Partial<Record<SearchState, string>> = {
  'Empty': 'XYZ',
  'Typing': 'a',
  'Custom icons': 'a',
};

export const SearchStates: StoryObj<{ state: SearchState }> = {
  args: { state: 'Default' },
  argTypes: {
    state: {
      control: 'select',
      options: [
        'Default',
        'Typing',
        'Loading',
        'Empty',
        'Error',
        'Loading more',
        'Custom icons',
      ],
    },
  },
  render: ({ state, ...props }) => (
    <SearchExample
      key={state}
      {...props}
      state={state}
      initialQuery={stateQueries[state]}
      items={
        state === 'Loading more' ? [{ value: 'EUR', option: 'EUR' }] : undefined
      }
    />
  ),
};

export const ServerSearch: SelectStory = {
  render: (props) => <ServerSearchExample {...props} />,
};

export const EmptyValueOption: SelectStory = {
  render: (props) => (
    <SearchExample
      {...props}
      hasEmptyValue
      items={[
        { value: 1, option: 'Salesbot 1' },
        { value: 2, option: 'Salesbot 2' },
      ]}
    />
  ),
};

export const LongTexts: StoryObj<{
  state: 'Empty' | 'Error';
  language: 'es_ES' | 'pt_PT';
}> = {
  args: { state: 'Empty', language: 'es_ES' },
  argTypes: {
    state: { control: 'select', options: ['Empty', 'Error'] },
    language: { control: 'select', options: ['es_ES', 'pt_PT'] },
  },
  render: ({ state, language, ...props }) => (
    <SearchExample
      {...props}
      key={language}
      state={state}
      language={language}
      width={150}
      initialQuery={i18n.t('Long currency query', { lng: language })}
    />
  ),
};
