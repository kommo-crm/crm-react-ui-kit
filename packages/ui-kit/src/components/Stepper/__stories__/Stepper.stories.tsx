import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useArgs } from '@storybook/preview-api';
import { action } from '@storybook/addon-actions';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { Stepper } from '../Stepper';
import { StepperPrimaryTheme } from '../Stepper.themes';
import { StepperItemTheme } from '../components/Item';
import type { ControlledStepperProps } from '../Stepper.props';

const themeMap = { StepperPrimaryTheme };

const steps = [
  { value: 'general', label: i18n.t('General') },
  { value: 'team', label: i18n.t('Team') },
  { value: 'settings', label: i18n.t('Settings') },
  { value: 'automation', label: i18n.t('Automation') },
];
const longSteps = [
  { value: 'general', label: i18n.t('General information') },
  { value: 'team', label: i18n.t('Review team preferences') },
  { value: 'settings', label: i18n.t('Confirm the final details') },
];
const visitedValues = ['general', 'team', 'settings'];

const USAGE = `
import { useState } from 'react';
import { Stepper, StepperItemTheme, StepperPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Stepper';

const visitedValues = ['general', 'team', 'settings'];

function App() {
  const [step, setStep] = useState('team');
  return (
    <Stepper aria-label="${i18n.t('Setup steps')}"
      theme={StepperPrimaryTheme} value={step}
      visitedValues={visitedValues} onChange={setStep}>
      <Stepper.Item value="general" theme={StepperItemTheme}>
        ${i18n.t('General')}
      </Stepper.Item>
      <Stepper.Item value="team" theme={StepperItemTheme}>
        ${i18n.t('Team')}
      </Stepper.Item>
      <Stepper.Item value="settings" theme={StepperItemTheme}>
        ${i18n.t('Settings')}
      </Stepper.Item>
      <Stepper.Item value="automation" theme={StepperItemTheme}>
        ${i18n.t('Automation')}
      </Stepper.Item>
    </Stepper>
  );
}
`;

type StoryArgs = ControlledStepperProps & { steps: typeof steps };

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  parameters: {
    ...CanvasCentered,
    docs: { source: { code: USAGE, language: 'tsx' } },
  },
  args: {
    'aria-label': i18n.t('Setup steps'),
    'theme': StepperPrimaryTheme,
    steps,
    'value': 'team',
    visitedValues,
    'onChange': action('onChange'),
    'children': null,
  },
  argTypes: {
    'aria-label': { table: { disable: true } },
    'theme': {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    'value': { control: 'select', options: steps.map(({ value }) => value) },
    'visitedValues': { control: false },
    'children': { control: false },
    'steps': { table: { disable: true } },
    'defaultValue': { control: false },
    'defaultVisitedValues': { control: false },
  },
  render: ({ steps: items, onChange, ...props }: StoryArgs) => {
    const [, updateArgs] = useArgs();

    return (
      <Stepper
        {...props}
        onChange={
          onChange &&
          ((next) => {
            onChange(next);
            updateArgs({ value: next });
          })
        }
      >
        {items.map(({ value, label }) => (
          <Stepper.Item key={value} value={value} theme={StepperItemTheme}>
            {label}
          </Stepper.Item>
        ))}
      </Stepper>
    );
  },
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ReadOnly: Story = {
  name: 'Read-only progress',
  args: { onChange: undefined },
};

export const LongLabels: Story = {
  name: 'Long step labels',
  argTypes: { value: { options: longSteps.map(({ value }) => value) } },
  args: {
    visitedValues: undefined,
    steps: longSteps,
  },
};

export const StepperPrimary: Story = { tags: ['!dev'] };
