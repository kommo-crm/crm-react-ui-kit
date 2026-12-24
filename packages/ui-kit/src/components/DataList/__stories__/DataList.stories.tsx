import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { Switcher, SwitcherPrimaryTheme } from '@ui-kit/components/Switcher';

import { DataList, DataListPrimaryTheme } from '..';

import {
  CheckboxControl,
  InputControl,
  MultilineValue,
  TermForControl,
} from './DataList.examples';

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
    <DataList theme={DataListPrimaryTheme} as="dl" termWidth={160}>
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
import { useState } from 'react';
import {
  DataList,
  DataListPrimaryTheme,
  useDataListItem,
} from '@kommo-crm/crm-react-ui-kit/DataList';
import { InlineInput } from '@kommo-crm/crm-react-ui-kit/InlineInput';
import { Checkbox } from '@kommo-crm/crm-react-ui-kit/Checkbox';

function TermForControl({ children }) {
  const { id } = useDataListItem();

  return <DataList.Term htmlFor={id}>{children}</DataList.Term>;
}

function InputControl({ value, onChange, invalidDescription }) {
  const { id, isDisabled, isInvalid } = useDataListItem();

  return (
    <InlineInput
      id={id}
      theme={InlineInputTheme}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      invalidDescription={invalidDescription}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function CheckboxControl({ isChecked, onChange }) {
  const { id, isDisabled, isInvalid } = useDataListItem();

  return (
    <Checkbox
      id={id}
      theme={CheckboxLightTheme}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      isChecked={isChecked}
      onChange={(e) => onChange(e.target.checked)}
    />
  );
}

function App() {
  const [email, setEmail] = useState('');
  const [isAccepted, setIsAccepted] = useState(false);

  const isEmailInvalid = email !== '' && !/^\\S+@\\S+\\.\\S+$/.test(email);

  return (
    <DataList theme={DataListPrimaryTheme} termWidth={160}>
      <DataList.Item isInvalid={isEmailInvalid}>
        <TermForControl>
          ${i18n.t('Contact email')}
        </TermForControl>
        <DataList.Value>
          <InputControl
            value={email}
            onChange={setEmail}
            invalidDescription="${i18n.t('Email is invalid')}"
          />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isInvalid={!isAccepted}>
        <TermForControl>${i18n.t('User terms')}</TermForControl>
        <DataList.Value>
          <CheckboxControl isChecked={isAccepted} onChange={setIsAccepted} />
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
    termWidth: { control: 'text' },
    as: {
      control: 'inline-radio',
      options: ['dl', 'div'],
    },
  },
  args: {
    theme: DataListPrimaryTheme,
    as: 'div',
    termWidth: '160',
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

export const Default: Story = { args: { as: 'dl' } };

const EMAIL_REGEXP = /^\S+@\S+\.\S+$/;

/**
 * `useDataListItem` gives the id to link the control with the term
 * (`htmlFor`, a click on the term focuses the control) and the flags of
 * the item.
 * `isInvalid` of `DataList.Item` highlights the term, the control is marked
 * by the consumer: `InlineInput` gets `isInvalid` and shows its own tooltip
 * with `invalidDescription`. The email is invalid until it looks like an email, the
 * terms are invalid until they are accepted.
 */
export const Form: Story = {
  parameters: {
    docs: { source: { code: FORM_USAGE, language: 'jsx' } },
  },
  render: (props) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [isAccepted, setIsAccepted] = useState(false);

    const handleNameChange = (value: string) => setName(value);
    const handleEmailChange = (value: string) => setEmail(value);
    const handleAcceptedChange = (value: boolean) => setIsAccepted(value);

    return (
      <DataList {...props}>
        <DataList.Item>
          <TermForControl>{i18n.t('Customer name')}</TermForControl>
          <DataList.Value>
            <InputControl value={name} onChange={handleNameChange} />
          </DataList.Value>
        </DataList.Item>
        <DataList.Item isInvalid={email !== '' && !EMAIL_REGEXP.test(email)}>
          <TermForControl>{i18n.t('Contact email')}</TermForControl>
          <DataList.Value>
            <InputControl
              value={email}
              onChange={handleEmailChange}
              invalidDescription={i18n.t('Email is invalid')}
            />
          </DataList.Value>
        </DataList.Item>
        <DataList.Item isInvalid={!isAccepted}>
          <TermForControl>{i18n.t('User terms')}</TermForControl>
          <DataList.Value>
            <CheckboxControl
              isChecked={isAccepted}
              onChange={handleAcceptedChange}
            />
          </DataList.Value>
        </DataList.Item>
      </DataList>
    );
  },
};

/**
 * `isDisabled` of `DataList.Item` dims the term, the controls read the flag
 * from `useDataListItem` and are disabled.
 */
export const Disabled: Story = {
  render: (props) => (
    <DataList {...props}>
      <DataList.Item isDisabled>
        <TermForControl>{i18n.t('Customer name')}</TermForControl>
        <DataList.Value>
          <InputControl />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isDisabled>
        <TermForControl>{i18n.t('User terms')}</TermForControl>
        <DataList.Value>
          <CheckboxControl isChecked onChange={() => undefined} />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item isDisabled>
        <DataList.Term>{i18n.t('Mail Chimp')}</DataList.Term>
        <DataList.Value>
          <Switcher theme={SwitcherPrimaryTheme} isDefaultChecked isDisabled />
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
};

/**
 * `align="center"` aligns the term with the center of a tall value,
 * by default it is aligned with the first line.
 */
export const Align: Story = {
  render: (props) => (
    <DataList {...props}>
      <DataList.Item>
        <DataList.Term>{i18n.t('Align start')}</DataList.Term>
        <DataList.Value>
          <MultilineValue>{i18n.t('Multiline value')}</MultilineValue>
        </DataList.Value>
      </DataList.Item>
      <DataList.Item align="center">
        <DataList.Term>{i18n.t('Align center')}</DataList.Term>
        <DataList.Value>
          <MultilineValue>{i18n.t('Multiline value')}</MultilineValue>
        </DataList.Value>
      </DataList.Item>
    </DataList>
  ),
};

/**
 * A term that does not fit is cut with an ellipsis, the full text is in
 * the native `title`.
 */
export const LongTerm: Story = {
  args: { termWidth: '120' },
  render: (props) => (
    <DataList {...props}>
      <DataList.Item>
        <DataList.Term>{i18n.t('Long term title')}</DataList.Term>
        <DataList.Value>example@mail.com</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Term title={i18n.t('Custom title')}>
          {i18n.t('Long term title')}
        </DataList.Term>
        <DataList.Value>example@mail.com</DataList.Value>
      </DataList.Item>
    </DataList>
  ),
};

export const DataListPrimary: Story = {
  tags: ['!dev'],
  args: { theme: DataListPrimaryTheme },
};
