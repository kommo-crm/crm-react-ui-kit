import React from 'react';

import { ConfigProvider } from '@ui-kit/components/ConfigProvider';
import type { Appearance } from '@ui-kit/lib/appearance';

import { Stepper, StepperPrimaryTheme, type StepperStep } from '..';

import '@ui-kit/stylesheets/playwright/index.css';

type Example = 'states' | 'long' | 'full' | 'static' | 'formatted' | 'heavy';

const labels = ['Step', 'Step', 'Step', 'Step'];
const longLabels = [
  'Información de facturación',
  'Confirmação dos dados de pagamento',
  'Review information',
];
const heavyLabels = [
  'Donaudampfschifffahrtsgesellschaft',
  'Line one\nLine two',
];
const visited = new Set(['0', '1', '2']);

export const StepperExample = ({
  appearance,
  example,
  onNavigate,
}: {
  appearance: Appearance;
  example: Example;
  onNavigate?: (id: string) => void;
}) => {
  const [step, setStep] = React.useState('1');
  const isLong = example === 'long' || example === 'full';
  const standardTitles = isLong ? longLabels : labels;
  const titles = example === 'heavy' ? heavyLabels : standardTitles;
  const steps = titles.map((title, index) => ({
    title:
      example === 'formatted' ? (
        <>
          <strong>{title}</strong>
          <span style={{ letterSpacing: 3 }}>!</span>
        </>
      ) : (
        title
      ),
    id: String(index),
  }));

  const onStepChange =
    example === 'static'
      ? undefined
      : (selected: StepperStep) => {
          onNavigate?.(selected.id);
          setStep(selected.id);
        };

  return (
    <ConfigProvider appearance={appearance}>
      <div
        style={{
          display: 'inline-block',
          padding: 6,
          backgroundColor: 'var(--crm-ui-kit-palette-background-primary)',
        }}
      >
        <div style={{ width: example === 'long' ? 240 : undefined }}>
          <Stepper
            steps={steps}
            step={step}
            visitedStepIds={isLong ? undefined : visited}
            theme={StepperPrimaryTheme}
            onStepChange={onStepChange}
          />
        </div>
      </div>
    </ConfigProvider>
  );
};
