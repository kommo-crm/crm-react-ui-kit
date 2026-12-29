import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { Badge, BadgeNeutralTheme } from '@ui-kit/components/Badge';
import CalendarIcon from '@ui-kit/icons/calendar.svg';
import CopyIcon from '@ui-kit/icons/copy.svg';

import {
  ForkGroup,
  ForkGroupDescriptionTheme,
  ForkGroupIconTheme,
  ForkGroupItemTheme,
  ForkGroupPrimaryTheme,
  ForkGroupTitleTheme,
  type ForkGroupProps,
} from '..';

type StoryArgs = ForkGroupProps & { isDisabled?: boolean };

const USAGE = `
import { Badge, BadgeNeutralTheme } from '@kommo-crm/crm-react-ui-kit/Badge';
import {
  ForkGroup,
  ForkGroupDescriptionTheme,
  ForkGroupIconTheme,
  ForkGroupItemTheme,
  ForkGroupPrimaryTheme,
  ForkGroupTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/ForkGroup';

import CalendarIcon from 'public/icons/calendar.svg';
import CopyIcon from 'public/icons/copy.svg';

function App() {
  const openCalendar = () => console.log('openCalendar');
  const duplicateReminder = () => console.log('duplicateReminder');

  return (
    <div style={{ width: 344, maxWidth: '100%' }}>
      <ForkGroup theme={ForkGroupPrimaryTheme} aria-label="${i18n.t('Create a reminder')}">
        <ForkGroup.Item theme={ForkGroupItemTheme} onClick={openCalendar}>
          <ForkGroup.Icon theme={ForkGroupIconTheme}><CalendarIcon viewBox="0 0 20 20" width={28} height={28} /></ForkGroup.Icon>
          <ForkGroup.Title theme={ForkGroupTitleTheme}>
            <span style={{ marginRight: 8 }}>${i18n.t('Schedule a reminder')}</span>
            <Badge theme={BadgeNeutralTheme}>${i18n.t('Recommended')}</Badge>
          </ForkGroup.Title>
          <ForkGroup.Description theme={ForkGroupDescriptionTheme}>${i18n.t('Choose a date on your calendar.')}</ForkGroup.Description>
        </ForkGroup.Item>
        <ForkGroup.Item theme={ForkGroupItemTheme} onClick={duplicateReminder}>
          <ForkGroup.Icon theme={ForkGroupIconTheme}><CopyIcon width={28} height={28} /></ForkGroup.Icon>
          <ForkGroup.Title theme={ForkGroupTitleTheme}>${i18n.t('Duplicate a reminder')}</ForkGroup.Title>
          <ForkGroup.Description theme={ForkGroupDescriptionTheme}>${i18n.t('Start with an existing reminder.')}</ForkGroup.Description>
        </ForkGroup.Item>
      </ForkGroup>
    </div>
  );
}
`;

const onOpenCalendar = action('openCalendar');
const onDuplicateReminder = action('duplicateReminder');

const renderForkGroup = ({ isDisabled, ...props }: StoryArgs) => (
  <div style={{ width: 344, maxWidth: '100%' }}>
    <ForkGroup aria-label={i18n.t('Create a reminder')} {...props}>
      <ForkGroup.Item theme={ForkGroupItemTheme} onClick={onOpenCalendar}>
        <ForkGroup.Icon theme={ForkGroupIconTheme}>
          <CalendarIcon viewBox="0 0 20 20" width={28} height={28} />
        </ForkGroup.Icon>
        <ForkGroup.Title theme={ForkGroupTitleTheme}>
          <span style={{ marginRight: 8 }}>
            {i18n.t('Schedule a reminder')}
          </span>
          <Badge theme={BadgeNeutralTheme}>{i18n.t('Recommended')}</Badge>
        </ForkGroup.Title>
        <ForkGroup.Description theme={ForkGroupDescriptionTheme}>
          {i18n.t('Choose a date on your calendar.')}
        </ForkGroup.Description>
      </ForkGroup.Item>
      <ForkGroup.Item
        theme={ForkGroupItemTheme}
        isDisabled={isDisabled}
        onClick={onDuplicateReminder}
      >
        <ForkGroup.Icon theme={ForkGroupIconTheme}>
          <CopyIcon width={28} height={28} />
        </ForkGroup.Icon>
        <ForkGroup.Title theme={ForkGroupTitleTheme}>
          {i18n.t('Duplicate a reminder')}
        </ForkGroup.Title>
        <ForkGroup.Description theme={ForkGroupDescriptionTheme}>
          {i18n.t('Start with an existing reminder.')}
        </ForkGroup.Description>
      </ForkGroup.Item>
    </ForkGroup>
  </div>
);

const meta = {
  title: 'Components/ForkGroup',
  component: ForkGroup,
  parameters: {
    ...CanvasCentered,
    docs: { source: { code: USAGE, language: 'jsx' } },
  },
  args: { theme: ForkGroupPrimaryTheme, isDisabled: false },
  argTypes: {
    theme: {
      control: 'select',
      options: ['ForkGroupPrimaryTheme'],
      mapping: { ForkGroupPrimaryTheme },
    },
    isDisabled: { control: 'boolean' },
  },
  render: renderForkGroup,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { isDisabled: true } };
export const Theme: Story = { tags: ['!dev'] };
