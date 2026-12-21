import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useArgs } from '@storybook/preview-api';
import { action } from '@storybook/addon-actions';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { Stepper, StepperPrimaryTheme, type StepperProps } from '..';

const steps = [
  { id: 'general', title: i18n.t('General') },
  { id: 'team', title: i18n.t('Team') },
  { id: 'settings', title: i18n.t('Settings') },
  { id: 'automation', title: i18n.t('Automation') },
];
const longSteps = [
  { id: 'general', title: i18n.t('General information') },
  { id: 'team', title: i18n.t('Review team preferences') },
  { id: 'settings', title: i18n.t('Confirm the final details') },
];
const visitedStepIds = new Set(['general', 'team', 'settings']);

const USAGE = `
import { useState } from 'react';
import { Stepper, StepperPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Stepper';

const steps = [
  { id: 'general', title: '${i18n.t('General')}' },
  { id: 'team', title: '${i18n.t('Team')}' },
  { id: 'settings', title: '${i18n.t('Settings')}' },
  { id: 'automation', title: '${i18n.t('Automation')}' },
];
const visitedStepIds = new Set(['general', 'team', 'settings']);

function App() {
  const [step, setStep] = useState('team');
  return (
    <Stepper theme={StepperPrimaryTheme} steps={steps} step={step}
      visitedStepIds={visitedStepIds} onStepChange={(next) => setStep(next.id)} />
  );
}
`;

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  parameters: {
    ...CanvasCentered,
    docs: { source: { code: USAGE, language: 'tsx' } },
  },
  args: {
    theme: StepperPrimaryTheme,
    steps,
    step: 'team',
    visitedStepIds,
    onStepChange: action('onStepChange'),
  },
  argTypes: {
    theme: {
      control: 'select',
      options: ['StepperPrimaryTheme'],
      mapping: { StepperPrimaryTheme },
    },
    step: { control: 'select', options: steps.map(({ id }) => id) },
    visitedStepIds: { control: false },
  },
  render: ({ onStepChange, ...props }: StepperProps) => {
    const [, updateArgs] = useArgs();

    return (
      <Stepper
        {...props}
        onStepChange={
          onStepChange &&
          ((next) => {
            onStepChange(next);
            updateArgs({ step: next.id });
          })
        }
      />
    );
  },
} satisfies Meta<StepperProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReadOnly: Story = {
  name: i18n.t('Read-only progress'),
  args: { onStepChange: undefined },
};

export const LongLabels: Story = {
  name: i18n.t('Long step labels'),
  argTypes: { step: { options: longSteps.map(({ id }) => id) } },
  args: {
    visitedStepIds: undefined,
    steps: longSteps,
  },
};

export const StandardTheme: Story = { tags: ['!dev'] };
