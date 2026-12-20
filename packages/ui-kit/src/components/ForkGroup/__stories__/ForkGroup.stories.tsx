import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { Badge, BadgeNeutralTheme } from '@ui-kit/components/Badge';
import CalendarIcon from '@ui-kit/icons/calendar.svg';
import CopyIcon from '@ui-kit/icons/copy.svg';

import { ForkGroup, ForkGroupPrimaryTheme, type ForkGroupProps } from '..';

type StoryArgs = ForkGroupProps & { isDisabled?: boolean };

const recommendedBadgeTheme = {
  ...BadgeNeutralTheme,
  '--crm-ui-kit-badge-color': 'var(--crm-ui-kit-palette-text-primary)',
};

const USAGE = `
import { Badge, BadgeNeutralTheme } from '@kommo-crm/crm-react-ui-kit/Badge';
import { ForkGroup, ForkGroupPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/ForkGroup';

const recommendedBadgeTheme = {
  ...BadgeNeutralTheme,
  '--crm-ui-kit-badge-color': 'var(--crm-ui-kit-palette-text-primary)',
};

<ForkGroup theme={ForkGroupPrimaryTheme} aria-label="${i18n.t('Create a reminder')}" style={{ width: 344, maxWidth: '100%' }}>
  <ForkGroup.Item onClick={openCalendar}>
    <ForkGroup.Icon><CalendarIcon viewBox="0 0 20 20" width={28} height={28} /></ForkGroup.Icon>
    <ForkGroup.Title>
      ${i18n.t('Schedule a reminder')}
      <Badge theme={recommendedBadgeTheme}>${i18n.t('Recommended')}</Badge>
    </ForkGroup.Title>
    <ForkGroup.Description>${i18n.t('Choose a date on your calendar.')}</ForkGroup.Description>
  </ForkGroup.Item>
  <ForkGroup.Item onClick={duplicateReminder}>
    <ForkGroup.Icon><CopyIcon width={28} height={28} /></ForkGroup.Icon>
    <ForkGroup.Title>${i18n.t('Duplicate a reminder')}</ForkGroup.Title>
    <ForkGroup.Description>${i18n.t('Start with an existing reminder.')}</ForkGroup.Description>
  </ForkGroup.Item>
</ForkGroup>`;

const onOpenCalendar = action('openCalendar');
const onDuplicateReminder = action('duplicateReminder');

const renderForkGroup = ({ isDisabled, ...props }: StoryArgs) => (
  <ForkGroup
    aria-label={i18n.t('Create a reminder')}
    style={{ width: 344, maxWidth: '100%' }}
    {...props}
  >
    <ForkGroup.Item onClick={onOpenCalendar}>
      <ForkGroup.Icon>
        <CalendarIcon viewBox="0 0 20 20" width={28} height={28} />
      </ForkGroup.Icon>
      <ForkGroup.Title>
        {i18n.t('Schedule a reminder')}
        <Badge theme={recommendedBadgeTheme}>{i18n.t('Recommended')}</Badge>
      </ForkGroup.Title>
      <ForkGroup.Description>
        {i18n.t('Choose a date on your calendar.')}
      </ForkGroup.Description>
    </ForkGroup.Item>
    <ForkGroup.Item isDisabled={isDisabled} onClick={onDuplicateReminder}>
      <ForkGroup.Icon>
        <CopyIcon width={28} height={28} />
      </ForkGroup.Icon>
      <ForkGroup.Title>{i18n.t('Duplicate a reminder')}</ForkGroup.Title>
      <ForkGroup.Description>
        {i18n.t('Start with an existing reminder.')}
      </ForkGroup.Description>
    </ForkGroup.Item>
  </ForkGroup>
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
