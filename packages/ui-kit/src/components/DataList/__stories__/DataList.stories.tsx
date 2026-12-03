import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import {
  InlineInput,
  InlineInputPrimaryTheme,
  type InlineInputTheme,
} from '@ui-kit/components/InlineInput';
import { Checkbox, CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Switcher, SwitcherPrimaryTheme } from '@ui-kit/components/Switcher';

import { DataList, DataListPrimaryTheme, useDataListItem } from '..';

/**
 * The height of the control is equal to the height of the term row.
 */
const InlineInputDataListTheme: InlineInputTheme = {
  ...InlineInputPrimaryTheme,
  '--crm-ui-kit-inline-input-height': '32px',
  '--crm-ui-kit-inline-input-line-height': '32px',
};

const themeMap = {
  DataListPrimaryTheme,
};

const USAGE = `
import {
  DataList,
  DataListPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/DataList';
import {
  Switcher,
  SwitcherPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Switcher';

function App() {
  return (
    <DataList theme={DataListPrimaryTheme} termWidth={160}>
      <DataList.Item>
        <DataList.Term>${i18n.t('Work email')}</DataList.Term>
        <DataList.Value>example@mail.com</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Term>${i18n.t('Mail Chimp')}</DataList.Term>
        <DataList.Value>
          <Switcher theme={SwitcherPrimaryTheme} isDefaultChecked />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isDisabled>
        <DataList.Term>${i18n.t('User terms')}</DataList.Term>
        <DataList.Value>
          <Switcher theme={SwitcherPrimaryTheme} isDisabled />
        </DataList.Value>
      </DataList.Item>
    </DataList>
  );
}
`;

const FORM_USAGE = `
import {
  DataList,
  DataListPrimaryTheme,
  useDataListItem,
} from '@kommo-crm/crm-react-ui-kit/DataList';
import { InlineInput } from '@kommo-crm/crm-react-ui-kit/InlineInput';
import { Checkbox } from '@kommo-crm/crm-react-ui-kit/Checkbox';

function DataListTermForControl({ children }) {
  const { id } = useDataListItem();

  return <DataList.Term htmlFor={id}>{children}</DataList.Term>;
}

function InputControl() {
  const { id } = useDataListItem();

  return <InlineInput id={id} theme={InlineInputTheme} placeholder="Anna" />;
}

function CheckboxControl() {
  const { id, isInvalid } = useDataListItem();

  return <Checkbox id={id} theme={CheckboxLightTheme} isInvalid={isInvalid} />;
}

function App() {
  return (
    <DataList theme={DataListPrimaryTheme} as="div" termWidth={160}>
      <DataList.Item>
        <DataListTermForControl>${i18n.t('Customer name')}</DataListTermForControl>
        <DataList.Value>
          <InputControl />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isInvalid>
        <DataListTermForControl>${i18n.t('User terms')}</DataListTermForControl>
        <DataList.Value>
          <CheckboxControl />
        </DataList.Value>
      </DataList.Item>
    </DataList>
  );
}
`;

const meta = {
  title: 'Components/DataList',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: DataList,
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    as: {
      control: 'inline-radio',
      options: ['dl', 'div'],
    },
  },
  args: {
    theme: DataListPrimaryTheme,
    as: 'dl',
    termWidth: 160,
    style: { width: 480 },
  },
  render: (props) => (
    <DataList {...props}>
      <DataList.Item>
        <DataList.Term>{i18n.t('Work email')}</DataList.Term>
        <DataList.Value>example@mail.com</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Term>{i18n.t('Mail Chimp')}</DataList.Term>
        <DataList.Value>
          <Switcher theme={SwitcherPrimaryTheme} isDefaultChecked />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isDisabled>
        <DataList.Term>{i18n.t('User terms')}</DataList.Term>
        <DataList.Value>
          <Switcher theme={SwitcherPrimaryTheme} isDisabled />
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
} satisfies Meta<typeof DataList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

function DataListTermForControl({ children }: { children: string }) {
  const { id } = useDataListItem();

  return <DataList.Term htmlFor={id}>{children}</DataList.Term>;
}

const InputControl = () => {
  const { id } = useDataListItem();

  return (
    <InlineInput id={id} theme={InlineInputDataListTheme} placeholder="Anna" />
  );
};

const CheckboxControl = () => {
  const { id, isInvalid } = useDataListItem();

  return <Checkbox id={id} theme={CheckboxLightTheme} isInvalid={isInvalid} />;
};

/**
 * `useDataListItem` gives the id to link the control with the term
 * (`htmlFor`) and the `isInvalid` flag of the item.
 * `isInvalid` of `DataList.Item` highlights the term, the control is marked
 * by the consumer.
 */
export const Form: Story = {
  parameters: {
    docs: { source: { code: FORM_USAGE, language: 'jsx' } },
  },
  render: (props) => (
    <DataList {...props} as="div">
      <DataList.Item>
        <DataListTermForControl>
          {i18n.t('Customer name')}
        </DataListTermForControl>
        <DataList.Value>
          <InputControl />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isInvalid>
        <DataListTermForControl>{i18n.t('User terms')}</DataListTermForControl>
        <DataList.Value>
          <CheckboxControl />
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
};

export const DataListPrimary: Story = {
  tags: ['!dev'],
  args: { theme: DataListPrimaryTheme },
};
