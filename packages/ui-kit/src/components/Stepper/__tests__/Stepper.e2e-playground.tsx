import React from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { Stepper } from '../Stepper';
import { StepperPrimaryTheme } from '../Stepper.themes';
import { StepperItemTheme } from '../components/Item';

type Example = 'states' | 'long' | 'static' | 'formatted' | 'heavy';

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
 * Background under the stepper. The padding leaves room for the focus outline.
 */
const FIELD_STYLE: React.CSSProperties = {
  padding: 6,
  background: 'var(--crm-ui-kit-palette-background-primary)',
};

/**
 * Shows in the picture where the narrow parent ends.
 */
const NARROW_PARENT_STYLE: React.CSSProperties = {
  outline: '1px dashed var(--crm-ui-kit-palette-border-default)',
};

/**
 * Parents narrower than the row: the labels would wrap or shrink in them if
 * `Stepper` let them.
 */
const PARENT_STYLES: Partial<Record<Example, React.CSSProperties>> = {
  long: { ...NARROW_PARENT_STYLE, width: 240 },
  heavy: { ...NARROW_PARENT_STYLE, width: 120 },
};

interface StepperPlaygroundProps
  extends ComponentPlaygroundProps<{ example: Example }> {
  /**
   * Called with the selected step.
   */
  onNavigate?: (id: string) => void;
}

export const StepperPlaygroundItem = ({
  appearance,
  props,
  onNavigate,
}: StepperPlaygroundProps) => {
  const { example } = props;
  const [step, setStep] = React.useState('1');
  const isLong = example === 'long';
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
    <ComponentPlayground appearance={appearance} props={props}>
      {() => (
        <div style={FIELD_STYLE}>
          <div style={PARENT_STYLES[example]}>
            <Stepper
              value={step}
              visitedValues={isLong ? undefined : visited}
              theme={StepperPrimaryTheme}
              onChange={onChange}
            >
              {titles.map((title, index) => (
                <Stepper.Item
                  key={index}
                  value={String(index)}
                  theme={StepperItemTheme}
                >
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
        </div>
      )}
    </ComponentPlayground>
  );
};
