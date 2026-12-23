import React from 'react';

import { ConfigProvider } from '@ui-kit/components/ConfigProvider';
import type { Appearance } from '@ui-kit/lib/appearance';

import { Stepper } from '../Stepper';
import { StepperPrimaryTheme } from '../Stepper.themes';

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
const visited = ['0', '1', '2'];
/**
 * Frame widths narrower than the row: the labels would wrap or shrink in them
 * if `Stepper` let them.
 */
const frameWidths: Partial<Record<Example, number>> = { long: 240, heavy: 120 };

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

  const onChange =
    example === 'static'
      ? undefined
      : (selected: string) => {
          onNavigate?.(selected);
          setStep(selected);
        };

  return (
    <ConfigProvider appearance={appearance}>
      <div
        style={{
          display: 'inline-block',
          width: frameWidths[example],
          padding: 6,
          backgroundColor: 'var(--crm-ui-kit-palette-background-primary)',
        }}
      >
        <Stepper
          value={step}
          visitedValues={isLong ? undefined : visited}
          theme={StepperPrimaryTheme}
          onChange={onChange}
        >
          {titles.map((title, index) => (
            <Stepper.Item key={index} value={String(index)}>
              {example === 'formatted' ? (
                <>
                  <strong>{title}</strong>
                  <span style={{ letterSpacing: 3 }}>!</span>
                </>
              ) : (
                title
              )}
            </Stepper.Item>
          ))}
        </Stepper>
      </div>
    </ConfigProvider>
  );
};
