import React, { useState } from 'react';
import { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';
import {
  SelectButtonDarkTheme,
  SelectButtonLightTheme,
  SelectButtonThemeType,
} from '@ui-kit/components/SelectButton';

import SettingsIcon from '@ui-kit/icons/settings.svg';
import CopyIcon from '@ui-kit/icons/copy.svg';
import DeleteIcon from '@ui-kit/icons/delete.svg';

import { Badge, BadgeSafetyTheme } from '@ui-kit/components/Badge';
import { Input, InputLightTheme } from '@ui-kit/components/Input';

import { Select } from '../Select';
import { SelectItem } from '../Select.types';
import { SelectProps } from '../Select.props';
import { type ContentProps } from '../components/Content';

import {
  SelectArrowTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectIconTheme,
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

const FooterSelect = (props: BaseSelectProps) => {
  const [value, setValue] = useState<SelectProps['value']>(
    DefaultSelectItems[0]
  );
  const [text, setText] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleChange = (item: SelectItem) => {
    props.onChange?.(item);
    setValue(item);
  };

  const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value);
  };

  const handleOpenChange = (open: boolean) => {
    props.onOpenChange?.(open);
    setIsOpen(open);
  };

  const handleApply = () => {
    handleChange({ value: text, option: text });
    setIsOpen(false);
  };

  return (
    <div style={{ width: 240 }}>
      <Select.Root
        {...props}
        value={value}
        onChange={handleChange}
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <Select.Button theme={SelectButtonLightTheme}>
          <Select.Value />
          <Select.Arrow theme={SelectArrowTheme} />
        </Select.Button>

        <Select.Content theme={SelectListTheme}>
          <Select.Viewport>
            {DefaultSelectItems.map((item, index) => (
              <Select.Item
                theme={SelectItemTheme}
                key={item.value}
                item={item}
                index={index}
              />
            ))}
          </Select.Viewport>
          <Select.Footer>
            <div style={{ padding: 8 }}>
              <Input
                theme={InputLightTheme}
                value={text}
                placeholder={i18n.t('Value')}
                onChange={handleTextChange}
              />
              <button
                type="button"
                disabled={!text.trim()}
                onClick={handleApply}
              >
                {i18n.t('Apply')}
              </button>
            </div>
          </Select.Footer>
        </Select.Content>
      </Select.Root>
    </div>
  );
};

export const WithFooter: StoryObj = {
  parameters: {
    layout: 'fullscreen',
  },
  render: (props) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '100vh',
      }}
    >
      {[0, 1].map((key) => (
        <FooterSelect key={key} {...props} theme={SelectRootTheme} />
      ))}
    </div>
  ),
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
