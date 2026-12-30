import React, { useId } from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import SettingsIcon from '@ui-kit/icons/settings.svg';

import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';
import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';
import { Button, ButtonIconSmallGhostTheme } from '@ui-kit/components/Button';
import {
  InlineInput,
  InlineInputPrimaryTheme,
} from '@ui-kit/components/InlineInput';
import { Switcher, SwitcherPrimaryTheme } from '@ui-kit/components/Switcher';
import { Checkbox, CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Badge, BadgeInfoTheme } from '@ui-kit/components/Badge';
import { Label, LabelTheme } from '@ui-kit/components/Label';

import {
  DataList,
  DataListHintTheme,
  DataListItemTheme,
  DataListTermTheme,
  type DataListRootProps,
} from '..';

const USAGE = `
import SettingsIcon from './settings.svg';

import { Text, TextPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Text';
import { Link, LinkPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Link';
import {
  Button,
  ButtonIconSmallGhostTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  InlineInput,
  InlineInputPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/InlineInput';
import {
  Switcher,
  SwitcherPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Switcher';
import {
  Checkbox,
  CheckboxLightTheme,
} from '@kommo-crm/crm-react-ui-kit/Checkbox';
import { Badge, BadgeInfoTheme } from '@kommo-crm/crm-react-ui-kit/Badge';
import { Label, LabelTheme } from '@kommo-crm/crm-react-ui-kit/Label';
import {
  DataList,
  DataListHintTheme,
  DataListItemTheme,
  DataListTermTheme,
} from '@kommo-crm/crm-react-ui-kit/DataList';

function App() {
  return (
    <DataList.Root>
      <DataList.Item theme={DataListItemTheme}>
        <DataList.Term theme={DataListTermTheme}>
          ${i18n.t('User ID')}
        </DataList.Term>
        <DataList.Value>
          <Text size="l" theme={TextPrimaryTheme}>
            12345
          </Text>
        </DataList.Value>
      </DataList.Item>
      <DataList.Item theme={DataListItemTheme}>
        <DataList.Term theme={DataListTermTheme}>
          ${i18n.t('Profile')}
        </DataList.Term>
        <DataList.Value>
          <Link theme={LinkPrimaryTheme} href="#">
            ${i18n.t('Go to Dashboard')}
          </Link>
        </DataList.Value>
      </DataList.Item>
      <DataList.Item theme={DataListItemTheme}>
        <DataList.Term theme={DataListTermTheme}>
          ${i18n.t('Settings')}
        </DataList.Term>
        <DataList.Value>
          <Button
            theme={ButtonIconSmallGhostTheme}
            aria-label="${i18n.t('Settings')}"
          >
            <SettingsIcon width={16} height={16} style={{ display: 'flex' }} />
          </Button>
        </DataList.Value>
      </DataList.Item>
      <DataList.Item theme={DataListItemTheme}>
        <DataList.Term theme={DataListTermTheme}>
          <Label theme={LabelTheme} htmlFor="name">${i18n.t('Name')}</Label>
        </DataList.Term>
        <DataList.Value>
          <InlineInput
            id="name"
            theme={InlineInputPrimaryTheme}
            placeholder="${i18n.t('Plain text')}"
          />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item theme={DataListItemTheme}>
        <DataList.Term theme={DataListTermTheme}>
          <Label theme={LabelTheme} htmlFor="notifications">
            ${i18n.t('Enable notifications')}
          </Label>
        </DataList.Term>
        <DataList.Value>
          <Switcher
            id="notifications"
            aria-describedby="notifications-hint"
            theme={SwitcherPrimaryTheme}
          />
        </DataList.Value>
        <DataList.Hint theme={DataListHintTheme} id="notifications-hint">
          ${i18n.t('Minimize chat apps within a single button')}
        </DataList.Hint>
      </DataList.Item>
      <DataList.Item theme={DataListItemTheme}>
        <DataList.Term theme={DataListTermTheme}>
          <Label theme={LabelTheme} htmlFor="check">${i18n.t('Check')}</Label>
        </DataList.Term>
        <DataList.Value>
          <Checkbox id="check" theme={CheckboxLightTheme} />
        </DataList.Value>
      </DataList.Item>
      <DataList.Item theme={DataListItemTheme}>
        <DataList.Term theme={DataListTermTheme}>
          ${i18n.t('Theme')}
        </DataList.Term>
        <DataList.Value>
          <Badge theme={BadgeInfoTheme}>${i18n.t('Light')}</Badge>
        </DataList.Value>
      </DataList.Item>
    </DataList.Root>
  );
}
`;

const LONG_ADDRESS =
  'Avenida da Liberdade 110, second floor, 1250-096 Lisbon, Portugal';

const LONG_HINT =
  'Printed on invoices and delivery notes. Check the floor and the postal code before you save the address.';

const LONG_EMAIL = 'christopher.montgomery.accounting.department@example.com';

const CONTAINER_MAX_WIDTH = 720;

/**
 * A centered container grows to both sides from the center, so its resize
 * handle moves at half the cursor speed. The fixed frame stays centered
 * instead, and the container grows from its top left corner.
 */
const FRAME_STYLE: React.CSSProperties = {
  width: CONTAINER_MAX_WIDTH,
};

const CONTAINER_STYLE: React.CSSProperties = {
  width: 480,
  minWidth: 120,
  maxWidth: CONTAINER_MAX_WIDTH,
  resize: 'horizontal',
  overflow: 'auto',
  outline: '1px dashed var(--crm-ui-kit-palette-border-default)',
};

interface ListProps {
  /**
   * Root props passed from the story args.
   */
  props: DataListRootProps;
  /**
   * Whether every item is disabled.
   */
  isDisabled?: boolean;
}

const List = (listProps: ListProps) => {
  const { props, isDisabled = false } = listProps;

  const nameId = useId();
  const notificationsId = useId();
  const notificationsHintId = useId();
  const checkId = useId();

  return (
    <div style={FRAME_STYLE}>
      <div style={CONTAINER_STYLE}>
        <DataList {...props}>
          <DataList.Item theme={DataListItemTheme} isDisabled={isDisabled}>
            <DataList.Term theme={DataListTermTheme}>
              {i18n.t('User ID')}
            </DataList.Term>
            <DataList.Value>
              <Text size="l" theme={TextPrimaryTheme}>
                12345
              </Text>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme} isDisabled={isDisabled}>
            <DataList.Term theme={DataListTermTheme}>
              {i18n.t('Profile')}
            </DataList.Term>
            <DataList.Value>
              <Link theme={LinkPrimaryTheme} href="#">
                {i18n.t('Go to Dashboard')}
              </Link>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme} isDisabled={isDisabled}>
            <DataList.Term theme={DataListTermTheme}>
              {i18n.t('Settings')}
            </DataList.Term>
            <DataList.Value>
              <Button
                theme={ButtonIconSmallGhostTheme}
                aria-label={i18n.t('Settings')}
                isDisabled={isDisabled}
              >
                <SettingsIcon
                  width={16}
                  height={16}
                  style={{ display: 'flex' }}
                />
              </Button>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme} isDisabled={isDisabled}>
            <DataList.Term theme={DataListTermTheme}>
              <Label theme={LabelTheme} htmlFor={nameId}>
                {i18n.t('Name')}
              </Label>
            </DataList.Term>
            <DataList.Value>
              <InlineInput
                id={nameId}
                theme={InlineInputPrimaryTheme}
                placeholder={i18n.t('Plain text')}
                isDisabled={isDisabled}
              />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme} isDisabled={isDisabled}>
            <DataList.Term theme={DataListTermTheme}>
              <Label theme={LabelTheme} htmlFor={notificationsId}>
                {i18n.t('Enable notifications')}
              </Label>
            </DataList.Term>
            <DataList.Value>
              <Switcher
                id={notificationsId}
                aria-describedby={notificationsHintId}
                theme={SwitcherPrimaryTheme}
                isDisabled={isDisabled}
              />
            </DataList.Value>
            <DataList.Hint theme={DataListHintTheme} id={notificationsHintId}>
              {i18n.t('Minimize chat apps within a single button')}
            </DataList.Hint>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme} isDisabled={isDisabled}>
            <DataList.Term theme={DataListTermTheme}>
              <Label theme={LabelTheme} htmlFor={checkId}>
                {i18n.t('Check')}
              </Label>
            </DataList.Term>
            <DataList.Value>
              <Checkbox
                id={checkId}
                theme={CheckboxLightTheme}
                isDisabled={isDisabled}
              />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme} isDisabled={isDisabled}>
            <DataList.Term theme={DataListTermTheme}>
              {i18n.t('Theme')}
            </DataList.Term>
            <DataList.Value>
              <Badge theme={BadgeInfoTheme}>{i18n.t('Light')}</Badge>
            </DataList.Value>
          </DataList.Item>
        </DataList>
      </div>
    </div>
  );
};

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
    children: { control: false },
    asChild: { control: false },
  },
  args: {
    children: null,
  },
  render: (props) => <List props={props} />,
} satisfies Meta<typeof DataList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  render: (props) => <List props={props} isDisabled />,
};

export const LongContent: Story = {
  name: 'Long Content',
  render: (props) => (
    <div style={FRAME_STYLE}>
      <div style={CONTAINER_STYLE}>
        <DataList {...props}>
          <DataList.Item theme={DataListItemTheme}>
            <DataList.Term theme={DataListTermTheme}>
              {i18n.t('User ID')}
            </DataList.Term>
            <DataList.Value>
              <Text size="l" theme={TextPrimaryTheme}>
                12345
              </Text>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme}>
            <DataList.Term theme={DataListTermTheme}>
              {i18n.t('Address')}
            </DataList.Term>
            <DataList.Value>
              <Text
                size="l"
                theme={TextPrimaryTheme}
                style={{ padding: '6px 0' }}
              >
                {i18n.t(LONG_ADDRESS)}
              </Text>
            </DataList.Value>
            <DataList.Hint theme={DataListHintTheme}>
              {i18n.t(LONG_HINT)}
            </DataList.Hint>
          </DataList.Item>
          <DataList.Item theme={DataListItemTheme}>
            <DataList.Term theme={DataListTermTheme}>
              {i18n.t('Email')}
            </DataList.Term>
            <DataList.Value>
              <Text
                size="l"
                theme={TextPrimaryTheme}
                style={{
                  padding: '6px 0',
                  maxWidth: '100%',
                  overflowWrap: 'break-word',
                }}
              >
                {LONG_EMAIL}
              </Text>
            </DataList.Value>
          </DataList.Item>
        </DataList>
      </div>
    </div>
  ),
};
