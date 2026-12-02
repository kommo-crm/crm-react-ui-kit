import React, { useMemo, useState } from 'react';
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
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import {
  DataList,
  DataListPrimaryTheme,
  useDataListItem,
  type DataListEntry,
} from '..';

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

const WITH_HINT_USAGE = `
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

function InlineInputWithHint() {
  const { id, hintId, errorId, isInvalid } = useDataListItem();

  return (
    <>
      <InlineInput
        id={id}
        aria-describedby={hintId}
        aria-errormessage={isInvalid ? errorId : undefined}
        theme={InlineInputTheme}
        placeholder="Anna"
      />
      <DataList.Hint>
        ${i18n.t('Provide full name of the customer')}
      </DataList.Hint>
    </>
  );
}

function CheckboxControl() {
  const { id, errorId, isInvalid } = useDataListItem();

  return (
    <Checkbox
      id={id}
      aria-errormessage={isInvalid ? errorId : undefined}
      theme={CheckboxLightTheme}
      isInvalid={isInvalid}
    />
  );
}

function App() {
  return (
    <DataList
      theme={DataListPrimaryTheme}
      as="div"
      termWidth={160}
      shouldShowErrorTooltip
    >
      <DataList.Item>
        <DataListTermForControl>
          ${i18n.t('Customer name')}
        </DataListTermForControl>
        <DataList.Value>
          <InlineInputWithHint />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isInvalid invalidDescription="${i18n.t('Email is invalid')}">
        <DataListTermForControl>
          ${i18n.t('Customer name')}
        </DataListTermForControl>
        <DataList.Value>
          <InlineInputWithHint />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item
        isInvalid
        invalidDescription="${i18n.t('Accept the terms to continue')}"
      >
        <DataListTermForControl>${i18n.t('User terms')}</DataListTermForControl>
        <DataList.Value>
          <CheckboxControl />
        </DataList.Value>
      </DataList.Item>
    </DataList>
  );
}
`;

const RENDER_FUNCTIONS_USAGE = `
import { useState } from 'react';
import {
  DataList,
  DataListPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/DataList';
import { InlineInput } from '@kommo-crm/crm-react-ui-kit/InlineInput';
import { Checkbox } from '@kommo-crm/crm-react-ui-kit/Checkbox';

const FIELDS = [
  { name: 'name', label: '${i18n.t('Customer name')}' },
  { name: 'email', label: '${i18n.t('Contact email')}' },
  { name: 'phone', label: '${i18n.t('Phone number')}' },
];

const EMAIL_REGEXP = /^\\S+@\\S+\\.\\S+$/;

function App() {
  const [values, setValues] = useState({ name: '', email: '', phone: '' });
  const [isAccepted, setIsAccepted] = useState(false);

  const errors = {
    email:
      values.email && !EMAIL_REGEXP.test(values.email)
        ? '${i18n.t('Email is invalid')}'
        : undefined,
  };

  const data = FIELDS.map(({ name, label }) => ({
    key: name,
    isField: true,
    isInvalid: Boolean(errors[name]),
    invalidDescription: errors[name],
    deps: [values[name], errors[name]],
    renderTerm: () => label,
    renderValue: ({ id, hintId, errorId, isInvalid }) => (
      <InlineInput
        id={id}
        aria-describedby={hintId}
        aria-errormessage={isInvalid ? errorId : undefined}
        theme={InlineInputTheme}
        value={values[name]}
        placeholder="..."
        onChange={(e) =>
          setValues((prev) => ({ ...prev, [name]: e.target.value }))
        }
      />
    ),
    renderHint:
      name === 'name'
        ? () => '${i18n.t('Provide full name of the customer')}'
        : undefined,
  }));

  data.push({
    key: 'terms',
    isField: true,
    isInvalid: !isAccepted,
    invalidDescription: '${i18n.t('Accept the terms to continue')}',
    deps: [isAccepted],
    renderTerm: () => '${i18n.t('User terms')}',
    renderValue: ({ id, errorId, isInvalid }) => (
      <Checkbox
        id={id}
        aria-errormessage={isInvalid ? errorId : undefined}
        theme={CheckboxLightTheme}
        isInvalid={isInvalid}
        checked={isAccepted}
        onChange={(e) => setIsAccepted(e.target.checked)}
      />
    ),
  });

  return (
    <DataList
      theme={DataListPrimaryTheme}
      as="div"
      termWidth={160}
      shouldShowErrorTooltip
      data={data}
    />
  );
}
`;

const VALUES_USAGE = `
import { useMemo } from 'react';
import {
  DataList,
  DataListPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/DataList';
import { Switcher, SwitcherPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Switcher';
import { Text, TextPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Text';

function App() {
  const data = useMemo(
    () => [
      {
        key: 'email',
        renderTerm: () => '${i18n.t('Work email')}',
        renderValue: () => (
          <Text theme={TextPrimaryTheme} size="ms">
            example@mail.com
          </Text>
        ),
      },
      {
        key: 'terms',
        isDisabled: true,
        renderTerm: () => '${i18n.t('User terms')}',
        renderValue: () => <Switcher theme={SwitcherPrimaryTheme} isDisabled />,
      },
    ],
    []
  );

  return <DataList theme={DataListPrimaryTheme} termWidth={160} data={data} />;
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
    data: { control: false },
  },
  args: {
    theme: DataListPrimaryTheme,
    as: 'dl',
    shouldShowErrorTooltip: true,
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

/**
 * The error is not rendered by the control: `DataList.Item` shows
 * `invalidDescription` in the tooltip when `isInvalid` is set.
 * The hint keeps the helper text.
 */
const InlineInputWithHint = () => {
  const { id, hintId, errorId, isInvalid } = useDataListItem();

  return (
    <>
      <InlineInput
        id={id}
        aria-describedby={hintId}
        aria-errormessage={isInvalid ? errorId : undefined}
        theme={InlineInputDataListTheme}
        placeholder="Anna"
      />
      <DataList.Hint>
        {i18n.t('Provide full name of the customer')}
      </DataList.Hint>
    </>
  );
};

const CheckboxControl = () => {
  const { id, errorId, isInvalid } = useDataListItem();

  return (
    <Checkbox
      id={id}
      aria-errormessage={isInvalid ? errorId : undefined}
      theme={CheckboxLightTheme}
      isInvalid={isInvalid}
    />
  );
};

/**
 * `invalidDescription` of `DataList.Item` is shown in the tooltip next to
 * the control when `isInvalid` is set.
 * `DataList.Hint` is rendered inside `DataList.Value`.
 * `useDataListItem` gives the ids to link the control with the term,
 * the hint and the error.
 */
export const WithHint: Story = {
  parameters: {
    docs: { source: { code: WITH_HINT_USAGE, language: 'jsx' } },
  },
  render: (props) => (
    <DataList {...props} as="div">
      <DataList.Item>
        <DataListTermForControl>
          {i18n.t('Customer name')}
        </DataListTermForControl>
        <DataList.Value>
          <InlineInputWithHint />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isInvalid invalidDescription={i18n.t('Email is invalid')}>
        <DataListTermForControl>
          {i18n.t('Customer name')}
        </DataListTermForControl>
        <DataList.Value>
          <InlineInputWithHint />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item
        isInvalid
        invalidDescription={i18n.t('Accept the terms to continue')}
      >
        <DataListTermForControl>{i18n.t('User terms')}</DataListTermForControl>
        <DataList.Value>
          <CheckboxControl />
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
};

const FIELDS = [
  { name: 'name', label: 'Customer name' },
  { name: 'email', label: 'Contact email' },
  { name: 'phone', label: 'Phone number' },
] as const;

type FieldName = (typeof FIELDS)[number]['name'];

const EMAIL_REGEXP = /^\S+@\S+\.\S+$/;

/**
 * Entries are described by the render functions.
 *
 * `deps` keeps the rows that did not change from re-rendering:
 * typing in one field does not re-render the others.
 */
export const RenderFunctions: Story = {
  parameters: {
    docs: { source: { code: RENDER_FUNCTIONS_USAGE, language: 'jsx' } },
  },
  render: (props) => {
    const [values, setValues] = useState<Record<FieldName, string>>({
      name: '',
      email: '',
      phone: '',
    });
    const [isAccepted, setIsAccepted] = useState(false);

    const errors: Partial<Record<FieldName, string>> = {
      email:
        values.email && !EMAIL_REGEXP.test(values.email)
          ? i18n.t('Email is invalid')
          : undefined,
    };

    const data: DataListEntry[] = FIELDS.map(({ name, label }) => ({
      key: name,
      isField: true,
      isInvalid: Boolean(errors[name]),
      invalidDescription: errors[name],
      deps: [values[name], errors[name]],
      renderTerm: () => i18n.t(label),
      renderValue: ({ id, hintId, errorId, isInvalid }) => (
        <InlineInput
          id={id}
          aria-describedby={hintId}
          aria-errormessage={isInvalid ? errorId : undefined}
          theme={InlineInputDataListTheme}
          value={values[name]}
          placeholder="..."
          onChange={(e) =>
            setValues((prev) => ({ ...prev, [name]: e.target.value }))
          }
        />
      ),
      renderHint:
        name === 'name'
          ? () => i18n.t('Provide full name of the customer')
          : undefined,
    }));

    data.push({
      key: 'terms',
      isField: true,
      isInvalid: !isAccepted,
      invalidDescription: i18n.t('Accept the terms to continue'),
      deps: [isAccepted],
      renderTerm: () => i18n.t('User terms'),
      renderValue: ({ id, errorId, isInvalid }) => (
        <Checkbox
          id={id}
          aria-errormessage={isInvalid ? errorId : undefined}
          theme={CheckboxLightTheme}
          isInvalid={isInvalid}
          checked={isAccepted}
          onChange={(e) => setIsAccepted(e.target.checked)}
        />
      ),
    });

    return <DataList {...props} as="div" data={data} />;
  },
};

export const Values: Story = {
  parameters: {
    docs: { source: { code: VALUES_USAGE, language: 'jsx' } },
  },
  render: (props) => {
    const data = useMemo<DataListEntry[]>(
      () => [
        {
          key: 'email',
          renderTerm: () => i18n.t('Work email'),
          renderValue: () => (
            <Text theme={TextPrimaryTheme} size="ms">
              example@mail.com
            </Text>
          ),
        },
        {
          key: 'terms',
          isDisabled: true,
          renderTerm: () => i18n.t('User terms'),
          renderValue: () => (
            <Switcher theme={SwitcherPrimaryTheme} isDisabled />
          ),
        },
      ],
      []
    );

    return <DataList {...props} data={data} />;
  },
};

export const DataListPrimary: Story = {
  tags: ['!dev'],
  args: { theme: DataListPrimaryTheme },
};
