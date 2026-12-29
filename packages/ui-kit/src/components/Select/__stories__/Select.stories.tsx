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
  TextInheritColorTheme,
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
import { type SearchFilterProps } from '@ui-kit/components/Search';

import { Select } from '../Select';
import { SelectItem } from '../Select.types';
import { SelectProps } from '../Select.props';

import {
  SelectArrowTheme,
  SelectGroupTitleTheme,
  SelectSearchTheme,
  SelectSearchIconTheme,
  SelectSearchInputTheme,
  SelectSearchClearTheme,
  SelectEmptyTheme,
  SelectErrorTheme,
  SelectLoadingMoreTheme,
  type StringSelectItem,
  SelectEmptyValueItemTheme,
  type SelectFilter,
  SelectItemTheme,
  SelectListTheme,
  SelectIconTheme,
  type SelectStickyTitles,
} from '..';
import { SelectRootTheme } from '../Select.theme';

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

      <Select {...restProps} value={value} onChange={handleChange}>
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
      </Select>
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

      <Select {...restProps} value={value} onChange={handleChange}>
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
      </Select>
    </div>
  );
};

const USAGE = `
import React, { useState } from "react";
import {
  Select,
  SelectArrowTheme,
  SelectButtonLightTheme,
  type SelectItem,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
} from "@kommo-crm/crm-react-ui-kit/Select";
import { Badge, BadgeSafetyTheme } from "@kommo-crm/crm-react-ui-kit/Badge";

const DefaultSelectItems = [
  { value: "Option 1", option: "${i18n.t('Option')} 1" },
  { value: "Option 2", option: "${i18n.t('Option')} 2" },
  { value: "Option 3", option: "${i18n.t('Option')} 3" },
  {
    value: "Option 4",
    option: (
      <div style={{ display: "flex", alignItems: "center" }}>
        ${i18n.t('Option')} 4{" "}
        <Badge theme={BadgeSafetyTheme} style={{ marginLeft: 8 }}>
          Badge
        </Badge>
      </div>
    ),
    title: "${i18n.t('Option')} 4",
  },
  { value: "Option 5", option: "${i18n.t('Option')} 5" },
  { value: "Option 6", option: "${i18n.t('Option')} 6" },
  {
    value: "Option 7",
    option: "${i18n.t('Really very long option')}",
    title: "${i18n.t('Really very long option')}",
  },
  { value: "Option 8", option: "${i18n.t('Option')} 8" },
  { value: "Option 9", option: "${i18n.t('Option')} 9" },
];

function App() {
  const [value, setValue] = useState<SelectItem>(DefaultSelectItems[0]);

  return (
    <Select theme={SelectRootTheme} value={value} onChange={setValue}>
      <Select.Button theme={SelectButtonLightTheme}>
        <Select.Value placeholder="${i18n.t('Select an option')}" />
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
    </Select>
  );
}
`;

const SEARCH_USAGE = `
import React, { useState } from "react";
import {
  Select,
  SelectArrowTheme,
  SelectButtonLightTheme,
  SelectEmptyTheme,
  SelectEmptyValueItemTheme,
  type SelectItem,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchClearTheme,
  SelectSearchIconTheme,
  SelectSearchInputTheme,
  SelectSearchTheme,
} from "@kommo-crm/crm-react-ui-kit/Select";

const bots = [
  { value: 1, option: "Sales bot" },
  { value: 2, option: "Support bot" },
];

function App() {
  const [value, setValue] = useState<SelectItem>(bots[0]);

  return (
    <Select theme={SelectRootTheme} value={value} onChange={setValue}>
      <Select.Button theme={SelectButtonLightTheme}>
        <Select.Value placeholder="${i18n.t('Bot')}" />
        <Select.Arrow theme={SelectArrowTheme} />
      </Select.Button>

      <Select.List theme={SelectListTheme}>
        <Select.Search theme={SelectSearchTheme}>
          <Select.SearchIcon theme={SelectSearchIconTheme} />
          <Select.SearchInput
            theme={SelectSearchInputTheme}
            aria-label="${i18n.t('Search')}"
            placeholder="${i18n.t('Search')}"
          />
          <Select.SearchClear theme={SelectSearchClearTheme} />
        </Select.Search>
        <Select.Options>
          <Select.EmptyValueItem
            item={{ value: 0, option: "${i18n.t('No bot selected')}" }}
            theme={SelectEmptyValueItemTheme}
          />
          {bots.map((item) => (
            <Select.Item key={item.value} item={item} theme={SelectItemTheme} />
          ))}
        </Select.Options>
        <Select.Empty theme={SelectEmptyTheme}>${i18n.t('No options found')}</Select.Empty>
      </Select.List>
    </Select>
  );
}
`;

const GROUPS_USAGE = `
import React, { useState } from "react";
import {
  Select,
  SelectArrowTheme,
  SelectButtonLightTheme,
  SelectEmptyTheme,
  SelectGroupTitleTheme,
  type SelectItem,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchClearTheme,
  SelectSearchIconTheme,
  SelectSearchInputTheme,
  SelectSearchTheme,
} from "@kommo-crm/crm-react-ui-kit/Select";

const groups = [
  {
    title: "${i18n.t('Leads')}",
    items: [
      { value: "lead_date", option: "${i18n.t('Date')}" },
      { value: "lead_stage", option: "${i18n.t('Stage')}" },
      { value: "lead_source", option: "${i18n.t('Source')}" },
    ],
  },
  {
    title: "${i18n.t('Contact')}",
    items: [
      { value: "contact_name", option: "${i18n.t('Contact name')}" },
      { value: "contact_phone", option: "${i18n.t('Phone')}" },
      { value: "contact_email", option: "${i18n.t('Email')}" },
    ],
  },
];

function App() {
  const [value, setValue] = useState<SelectItem>();

  return (
    <Select theme={SelectRootTheme} value={value} onChange={setValue}>
      <Select.Button theme={SelectButtonLightTheme}>
        <Select.Value placeholder="${i18n.t('Field')}" />
        <Select.Arrow theme={SelectArrowTheme} />
      </Select.Button>

      <Select.List theme={SelectListTheme}>
        <Select.Search theme={SelectSearchTheme}>
          <Select.SearchIcon theme={SelectSearchIconTheme} />
          <Select.SearchInput
            theme={SelectSearchInputTheme}
            aria-label="${i18n.t('Search')}"
            placeholder="${i18n.t('Search')}"
          />
          <Select.SearchClear theme={SelectSearchClearTheme} />
        </Select.Search>
        <Select.Options>
          {groups.map(({ title, items }) => (
            <Select.Group key={title}>
              <Select.GroupTitle theme={SelectGroupTitleTheme}>
                {title}
              </Select.GroupTitle>
              {items.map((item) => (
                <Select.Item
                  key={item.value}
                  item={item}
                  theme={SelectItemTheme}
                />
              ))}
            </Select.Group>
          ))}
        </Select.Options>
        <Select.Empty theme={SelectEmptyTheme}>${i18n.t('No options found')}</Select.Empty>
      </Select.List>
    </Select>
  );
}
`;

type Prop = [
  name: string,
  type: string,
  description: string,
  defaultValue?: string,
];

const formatCode = (text: string) => `\`${text}\``;

const propsTable = (part: string, props: Prop[]) => {
  const rows = props.map(([name, type, description, defaultValue]) => {
    const isRequired = defaultValue === 'required';
    const propName = isRequired
      ? `${formatCode(name)} **Required**`
      : formatCode(name);
    const initialValue =
      defaultValue && !isRequired ? formatCode(defaultValue) : '—';
    const propType = type.split(' | ').map(formatCode).join(' \\| ');

    return `| ${propName} | ${propType} | ${initialValue} | ${description} |`;
  });

  return [
    `### ${part}`,
    '',
    '| Prop | Type | Default | Description |',
    '| --- | --- | --- | --- |',
    ...rows,
  ].join('\n');
};

const className: Prop = [
  'className',
  'string',
  'CSS class applied to the rendered element.',
];
const optionProps: Prop[] = [
  [
    'theme',
    'SelectItemThemeType',
    'Theme for the item. Use `SelectItemTheme`.',
    'required',
  ],
  [
    'index',
    'number',
    'Item position for a plain list. `Select.Options` calculates its own visible indices.',
  ],
  [
    'children',
    'ReactNode',
    'Custom content for the option row.',
    'item.option',
  ],
  [
    'title',
    'string',
    "Native tooltip. With the default content, it uses the item's title or text.",
  ],
  className,
];

export const getSelectPropsDocs = () =>
  [
    '## Select part props',
    propsTable('`Select` / `Select.Root`', [
      [
        'theme',
        'SelectRootThemeType',
        'Theme for the Select wrapper. Use `SelectRootTheme`.',
        'required',
      ],
      ['children', 'ReactNode', 'The button and dropdown parts.'],
      ['value', 'SelectItem', 'Selected item in controlled mode.'],
      [
        'defaultValue',
        'SelectItem',
        'Initially selected item in uncontrolled mode.',
      ],
      [
        'onChange',
        '(item: SelectItem) => void',
        'Called with the selected item.',
      ],
      [
        'isOpen',
        'boolean',
        'Whether the dropdown is open, in controlled mode. `onOpenChange` tells when to change it.',
      ],
      [
        'isDefaultOpen',
        'boolean',
        'Opens the dropdown on mount in uncontrolled mode.',
        'false',
      ],
      [
        'onOpenChange',
        '(open: boolean) => void',
        'Called when the dropdown asks to open or to close: a click on the button, a selection, the keys, a click outside, the focus leaving a list with a search field or other parts. With `isOpen` the dropdown changes only when the parent passes a new value.',
      ],
      ['isDisabled', 'boolean', 'Disables the Select.', 'false'],
      [
        'isInvalid',
        'boolean',
        'Applies the invalid appearance to the trigger.',
        'false',
      ],
      className,
      ['ref', 'Ref<HTMLDivElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.Button`', [
      [
        'theme',
        'SelectButtonThemeType',
        'Trigger theme. Use `SelectButtonLightTheme` or `SelectButtonDarkTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Button content, such as `Select.Value` and `Select.Arrow`.',
      ],
      [
        'title',
        'string',
        "Native tooltip. Defaults to the selected item's title or text.",
      ],
      [
        'isDisabled',
        'boolean',
        'Overrides the disabled state inherited from Select.',
        'Select.isDisabled',
      ],
      [
        'isInvalid',
        'boolean',
        'Overrides the invalid state inherited from Select.',
        'Select.isInvalid',
      ],
      [
        'onToggle',
        '() => void',
        'Custom action for button activation. Replaces the built-in dropdown toggle.',
      ],
      className,
    ]),
    propsTable('`Select.Value`', [
      ['placeholder', 'string', 'Text shown before an item is selected.', "''"],
      [
        'children',
        'ReactNode',
        'Custom content in place of the selected label or placeholder.',
      ],
      [
        'name',
        'string',
        'Name of the hidden form input that holds the selected value.',
      ],
      className,
    ]),
    propsTable('`Select.Arrow`', [
      [
        'theme',
        'SelectArrowThemeType',
        'Theme for the arrow wrapper. Use `SelectArrowTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Custom arrow icon. The kit arrow is rendered by default.',
      ],
      className,
    ]),
    propsTable('`Select.Icon`', [
      [
        'theme',
        'SelectIconThemeType',
        'Theme for the icon wrapper. Use `SelectIconTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Icon or other content inside the wrapper.',
        'required',
      ],
    ]),
    propsTable('`Select.List`', [
      [
        'theme',
        'SelectListThemeType',
        'Theme for the dropdown. Use `SelectListTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Direct `Select.Item` children, or `Select.Search` followed by `Select.Options` for a searchable list.',
        'required',
      ],
      [
        'container',
        'Element | DocumentFragment | null',
        'Portal destination. By default the dropdown renders inside Select.',
      ],
      [
        'className',
        'string',
        'CSS class on the dropdown. With `Select.Options`, it styles the outer panel.',
      ],
      [
        'ref',
        'Ref<HTMLUListElement>',
        "Ref to the list's `<ul>`. In a composed list this is the element rendered by `Select.Options`.",
      ],
    ]),
    propsTable('`Select.Options`', [
      [
        'children',
        'ReactNode',
        'Items or `Select.Group` parts in the scrollable list. Place any `Select.LoadingMore` row after them.',
        'required',
      ],
      [
        'id',
        'string',
        'ID of the options list. The search input uses it in `aria-controls`.',
      ],
      [
        'onLoadMore',
        '() => void',
        'Called at the end of the scrollable list to request the next page.',
      ],
      [
        'stickyTitles',
        "'single' | 'stack'",
        'Titles of the groups that stay in view while the list scrolls. `single` pins only the title of the current group, at the top. `stack` pins all titles: the passed ones collect at the top, the next ones wait at the bottom. Use `single` for a list with many groups.',
        "'single'",
      ],
      className,
      ['ref', 'Ref<HTMLUListElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.Group`', [
      [
        'children',
        'ReactNode',
        'An optional `Select.GroupTitle` and the options of the group. A group without a shown option is not rendered.',
        'required',
      ],
      [
        'aria-label',
        'string',
        'Name of the group for a screen reader. Pass it when the group has no title.',
        'text of `Select.GroupTitle`',
      ],
      className,
      ['ref', 'Ref<HTMLLIElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.GroupTitle`', [
      [
        'theme',
        'SelectGroupTitleThemeType',
        'Theme for the group title. Use `SelectGroupTitleTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Name of the group, with an icon, a counter or a badge if needed. A click on it scrolls the list to the group. A long text ends with an ellipsis.',
        'required',
      ],
      [
        'title',
        'string',
        'Native tooltip. With elements in `children`, pass the full text.',
        '`children` when they are a string',
      ],
      className,
      ['ref', 'Ref<HTMLDivElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.Item`', [
      [
        'item',
        'SelectItem',
        "The option's `value`, display content in `option`, and optional `title`. A React element in `option` requires `title`.",
        'required',
      ],
      ...optionProps,
    ]),
    propsTable('`Select.EmptyValueItem`', [
      [
        'item',
        'SelectItem',
        'Selectable empty value with grey text. Place it inside `Select.Options`. It is shown while the search query is empty.',
        'required',
      ],
      [
        'theme',
        'SelectEmptyValueItemThemeType',
        'Theme for the item. Use `SelectEmptyValueItemTheme`.',
        'required',
      ],
      ...optionProps.filter(([name]) => name !== 'theme'),
      ['ref', 'Ref<HTMLLIElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.Option`', [
      [
        'children',
        'ReactNode',
        'Option label. Long text is truncated with an ellipsis.',
        'required',
      ],
      ['title', 'string', 'Text for the native tooltip.'],
      className,
    ]),
    propsTable('`Select.Search`', [
      [
        'theme',
        'SelectSearchThemeType',
        'Theme for the search field. Use `SelectSearchTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Search input, icon and clear button.',
        'required',
      ],
      [
        'value',
        'string',
        'Search query in controlled mode. The uncontrolled field opens empty.',
      ],
      [
        'onChange',
        '(query: string) => void',
        'Called when the query changes, including when it is cleared.',
      ],
      [
        'filter',
        'SelectFilter | null',
        'Receives the trimmed query on each change and returns an item predicate. A new function checks the query again: keep it with `useCallback`. The default matches words in the option label. Use `null` for server filtering. Required with `onSearch`.',
      ],
      [
        'onSearch',
        '(query: string) => void',
        'Called with the trimmed query on each change, or `searchDelay` after the last change. Use it to fetch server results.',
      ],
      [
        'searchDelay',
        'number',
        'Pause before `onSearch` in milliseconds. It does not delay `filter`. Pass it for server search, e.g. `300`.',
      ],
      className,
      ['ref', 'Ref<HTMLDivElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.SearchInput`', [
      [
        'theme',
        'SelectSearchInputThemeType',
        'Theme for the search input. Use `SelectSearchInputTheme`.',
        'required',
      ],
      [
        'aria-label',
        'string',
        'Accessible name for the search input when it has no visible label.',
      ],
      ['placeholder', 'string', 'Hint shown while the search input is empty.'],
      ['autoComplete', 'string', 'Native autocomplete setting.', "'off'"],
      className,
      ['ref', 'Ref<HTMLInputElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.SearchIcon`', [
      [
        'theme',
        'SelectSearchIconThemeType',
        'Theme for the icon. Use `SelectSearchIconTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Custom icon in place of the default magnifier.',
      ],
      className,
      ['ref', 'Ref<HTMLSpanElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.SearchClear`', [
      [
        'theme',
        'SelectSearchClearThemeType',
        'Theme for the clear button. Use `SelectSearchClearTheme`.',
        'required',
      ],
      ['children', 'ReactNode', 'Custom icon in place of the default cross.'],
      [
        'onClick',
        'MouseEventHandler<HTMLButtonElement>',
        'Called before the query is cleared. Call `preventDefault()` to keep the query.',
      ],
      className,
      ['ref', 'Ref<HTMLButtonElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.Loading`', [
      [
        'isLoading',
        'boolean',
        'Whether the results are loading. Keep the part in `Select.List` and change the flag: with `filter={null}` it also shows itself while the query waits for `searchDelay`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Content shown while the initial results load. Defaults to the kit spinner.',
      ],
      className,
      ['ref', 'Ref<HTMLDivElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.Error`', [
      [
        'theme',
        'SelectErrorThemeType',
        'Theme for the error row. Use `SelectErrorTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Content shown when loading fails. It can include a retry action. The first child shrinks: put a long text into `Text` with `isEllipsis`. The row puts no space between the children: set it on them.',
        'required',
      ],
      className,
      ['ref', 'Ref<HTMLDivElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.Empty`', [
      [
        'theme',
        'SelectEmptyThemeType',
        'Theme for the row. Use `SelectEmptyTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Message shown when there are no visible options.',
        'required',
      ],
      className,
      ['ref', 'Ref<HTMLDivElement>', 'Ref to the rendered DOM element.'],
    ]),
    propsTable('`Select.LoadingMore`', [
      [
        'theme',
        'SelectLoadingMoreThemeType',
        'Theme for the row. Use `SelectLoadingMoreTheme`.',
        'required',
      ],
      [
        'children',
        'ReactNode',
        'Content shown after the options while loading the next page. Defaults to the kit spinner.',
      ],
      className,
      ['ref', 'Ref<HTMLDivElement>', 'Ref to the rendered DOM element.'],
    ]),
    'Native HTML attributes are available on the button, options list, items, option labels, search field and its parts, and status rows.',
  ].join('\n\n');

const meta = {
  title: 'Components/Select',
  excludeStories: ['getSelectPropsDocs'],
  parameters: {
    ...CanvasCentered,
    docs: {
      source: {
        code: USAGE,
        language: 'tsx',
      },
    },
  },
  decorators: [
    (Story, context) =>
      context.parameters.layout === 'fullscreen' ? (
        <Story />
      ) : (
        <div style={{ width: '100%', marginBottom: '240px' }}>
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
  render: (props: Omit<SelectStoryProps, 'description'>) => {
    const { placeholder, value: valueProp, ...restProps } = props;

    const isControlled = 'value' in props;

    const [value, setValue] = useState<SelectProps['value'] | undefined>(
      valueProp
    );

    const handleChange = (item: SelectItem) => {
      props.onChange!(item);

      if (isControlled) {
        setValue(item);
      }
    };

    const controlledProps = isControlled ? { value } : {};

    return (
      <div style={{ width: '100%' }}>
        <Select {...restProps} {...controlledProps} onChange={handleChange}>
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
        </Select>
      </div>
    );
  },
} satisfies Meta<typeof Select>;

export default meta;

type SelectStory = StoryObj<Omit<SelectStoryProps, 'description'>>;

export const Default: SelectStory = {
  args: {
    value: DefaultSelectItems[0],
  },
};

export const Directions: SelectStory = {
  ...Default,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: 'min(240px, 90%)',
          height: '100dvh',
          margin: 'auto',
        }}
      >
        <Story />
        <Story />
      </div>
    ),
  ],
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
  },
};

export const SelectButtonDark: StoryObj = {
  tags: ['!dev'],
  args: {
    selectButtonTheme: SelectButtonDarkTheme,
  },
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

/**
 * On the docs page the lists stay closed: an open one takes the focus and
 * scrolls the page to itself.
 */
const isOpenOnMount = (viewMode: string) => viewMode !== 'docs';

type SearchState =
  | 'Default'
  | 'Typing'
  | 'Loading'
  | 'Empty'
  | 'Error'
  | 'Loading more'
  | 'Custom icons';

interface ExampleProps
  extends Pick<
    SelectProps,
    'onChange' | 'isDisabled' | 'isInvalid' | 'isDefaultOpen'
  > {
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
  isDefaultOpen = true,
  onSearch,
  onLoadMore,
  onRetry,
  ...rootProps
}: ExampleProps) => {
  const [query, setQuery] = useState(initialQuery);
  const t = (key: string) => i18n.t(key, { lng: language });
  const label = t(hasEmptyValue ? 'Bot' : 'Currency');
  const searchProps: SearchFilterProps<SelectFilter> = onSearch
    ? { onSearch, filter: null, searchDelay: 300 }
    : {};

  return (
    <div style={{ width }}>
      <Select
        {...rootProps}
        theme={SelectRootTheme}
        isDefaultOpen={isDefaultOpen}
      >
        <Select.Button theme={SelectButtonLightTheme}>
          <Select.Value placeholder={label} />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>
        <Select.List theme={SelectListTheme}>
          <Select.Search
            theme={SelectSearchTheme}
            value={query}
            onChange={(next) => setQuery(next)}
            {...searchProps}
          >
            <Select.SearchIcon theme={SelectSearchIconTheme}>
              {state === 'Custom icons' ? <SettingsIcon /> : undefined}
            </Select.SearchIcon>
            <Select.SearchInput
              theme={SelectSearchInputTheme}
              aria-label={t('Search')}
              placeholder={t('Search')}
            />
            <Select.SearchClear theme={SelectSearchClearTheme}>
              {state === 'Custom icons' ? <CloseIcon /> : undefined}
            </Select.SearchClear>
          </Select.Search>
          <Select.Loading isLoading={state === 'Loading'} />
          {state === 'Error' && (
            <Select.Error theme={SelectErrorTheme}>
              <Text theme={TextInheritColorTheme} size="l" isEllipsis>
                {t("Couldn't load data.")}
              </Text>
              {onRetry && (
                <Link
                  href="#retry"
                  theme={LinkPrimaryTheme}
                  style={{ marginLeft: '0.25em' }}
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
          <Select.Options onLoadMore={onLoadMore}>
            {hasEmptyValue && (
              <Select.EmptyValueItem
                theme={SelectEmptyValueItemTheme}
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
              <Select.LoadingMore theme={SelectLoadingMoreTheme} />
            )}
          </Select.Options>
          <Select.Empty theme={SelectEmptyTheme}>
            <Text theme={TextPrimaryTheme} size="l" isEllipsis>
              {t('No options found')}
            </Text>
          </Select.Empty>
        </Select.List>
      </Select>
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
  parameters: {
    docs: {
      source: { code: SEARCH_USAGE, language: 'tsx' },
    },
  },
  render: (props, { viewMode }) => (
    <SearchExample {...props} isDefaultOpen={isOpenOnMount(viewMode)} />
  ),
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
      initialQuery={i18n.t('Currency used for international transfers', {
        lng: language,
      })}
    />
  ),
};

const getFieldGroups = (t: (key: string) => string) =>
  [
    { title: 'Leads', options: ['Date', 'Stage', 'Source'] },
    { title: 'Contact', options: ['Contact name', 'Phone', 'Email'] },
    { title: 'Company', options: ['Company name', 'Website', 'Address'] },
    { title: 'Products', options: ['Product name', 'Price', 'Quantity'] },
    { title: 'Customers', options: ['Next purchase', 'Purchase amount'] },
  ].map(({ title, options }) => ({
    title: t(title),
    items: options.map((value) => ({ value, option: t(value) })),
  }));

interface GroupsExampleProps
  extends Pick<
    SelectProps,
    'onChange' | 'isDisabled' | 'isInvalid' | 'isDefaultOpen'
  > {
  /**
   * Titles that stay in view.
   */
  stickyTitles?: SelectStickyTitles;
  /**
   * Number of the groups; undefined – all of them.
   */
  groupsCount?: number;
  /**
   * Flag, the list has a search field.
   */
  hasSearch?: boolean;
  /**
   * Flag, Select.EmptyValueItem stands before the groups.
   */
  hasOptionBefore?: boolean;
  /**
   * Replaces the title of the first group.
   */
  firstTitle?: string;
  /**
   * Flag, the titles have an icon and the number of the options.
   */
  hasTitleBadges?: boolean;
  /**
   * Width of the button in px.
   */
  width?: number;
  /**
   * Language of the labels; undefined – the one of the Storybook.
   */
  language?: string;
}

const GroupsExample = ({
  stickyTitles,
  groupsCount,
  hasSearch = true,
  hasOptionBefore = false,
  firstTitle,
  hasTitleBadges = false,
  width = 300,
  language,
  isDefaultOpen = true,
  ...rootProps
}: GroupsExampleProps) => {
  const t = (key: string) => i18n.t(key, { lng: language });
  const groups = getFieldGroups(t).slice(0, groupsCount);

  return (
    <div style={{ width }}>
      <Select
        {...rootProps}
        theme={SelectRootTheme}
        isDefaultOpen={isDefaultOpen}
      >
        <Select.Button theme={SelectButtonLightTheme}>
          <Select.Value placeholder={t('Field')} />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>
        <Select.List theme={SelectListTheme}>
          {hasSearch && (
            <Select.Search theme={SelectSearchTheme}>
              <Select.SearchIcon theme={SelectSearchIconTheme} />
              <Select.SearchInput
                theme={SelectSearchInputTheme}
                aria-label={t('Search')}
                placeholder={t('Search')}
              />
              <Select.SearchClear theme={SelectSearchClearTheme} />
            </Select.Search>
          )}
          <Select.Options stickyTitles={stickyTitles}>
            {hasOptionBefore && (
              <Select.EmptyValueItem
                theme={SelectEmptyValueItemTheme}
                item={{ value: '', option: t('No field selected') }}
              />
            )}
            {groups.map(({ title, items }, index) => (
              <Select.Group key={title}>
                {hasTitleBadges ? (
                  <Select.GroupTitle
                    theme={SelectGroupTitleTheme}
                    title={title}
                  >
                    <span
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <SettingsIcon width={20} height={20} />
                      {title}
                      <Badge theme={BadgeSafetyTheme}>{items.length}</Badge>
                    </span>
                  </Select.GroupTitle>
                ) : (
                  <Select.GroupTitle theme={SelectGroupTitleTheme}>
                    {index === 0 && firstTitle ? firstTitle : title}
                  </Select.GroupTitle>
                )}
                {items.map((item) => (
                  <Select.Item
                    key={item.value}
                    item={item}
                    theme={SelectItemTheme}
                  />
                ))}
              </Select.Group>
            ))}
          </Select.Options>
          <Select.Empty theme={SelectEmptyTheme}>
            <Text theme={TextPrimaryTheme} size="l" isEllipsis>
              {t('No options found')}
            </Text>
          </Select.Empty>
        </Select.List>
      </Select>
    </div>
  );
};

export const Groups: SelectStory = {
  parameters: {
    docs: {
      source: { code: GROUPS_USAGE, language: 'tsx' },
    },
  },
  render: (props, { viewMode }) => (
    <GroupsExample
      {...props}
      groupsCount={2}
      isDefaultOpen={isOpenOnMount(viewMode)}
    />
  ),
};

export const StickyGroupTitles: SelectStory = {
  render: (props) => <GroupsExample {...props} />,
};

export const StackedGroupTitles: SelectStory = {
  render: (props) => <GroupsExample {...props} stickyTitles="stack" />,
};

export const GroupsWithoutSearch: SelectStory = {
  render: (props) => <GroupsExample {...props} hasSearch={false} />,
};

export const OptionBeforeGroups: SelectStory = {
  render: (props) => <GroupsExample {...props} hasOptionBefore />,
};

export const GroupTitlesWithBadges: SelectStory = {
  render: (props) => <GroupsExample {...props} hasTitleBadges />,
};

export const LongGroupTitles: StoryObj<{ language: 'es_ES' | 'pt_PT' }> = {
  args: { language: 'es_ES' },
  argTypes: {
    language: { control: 'select', options: ['es_ES', 'pt_PT'] },
  },
  render: ({ language, ...props }) => (
    <GroupsExample
      {...props}
      key={language}
      language={language}
      width={150}
      firstTitle={i18n.t('Fields of the contact linked to the lead', {
        lng: language,
      })}
    />
  ),
};
