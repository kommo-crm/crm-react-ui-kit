import React from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { Pill, type PillProps, type PillThemeType } from '..';

import { TEST_ID } from './Pill.e2e-constants';

const LONG_TEXT_ES = 'Esperando la confirmación del cliente';
const LONG_TEXT_PT = 'Solicitação de orçamento em andamento';
const LONG_WORD = 'Otorrinolaringologista';

/**
 * Background of the field under the pill, as in the examples of the design.
 */
const FIELD_STYLE: React.CSSProperties = {
  padding: 8,
  background: 'var(--crm-ui-kit-palette-background-primary-disabled)',
};

const NARROW_FIELD_STYLE: React.CSSProperties = {
  ...FIELD_STYLE,
  width: 120,
};

const ROW_STYLE: React.CSSProperties = {
  display: 'flex',
  gap: 4,
  marginTop: 4,
};

interface PillPlaygroundProps
  extends ComponentPlaygroundProps<Partial<PillProps>> {
  /**
   * Theme of every pill of the item.
   */
  theme: PillThemeType;
}

export const PillPlaygroundItem = ({
  appearance,
  props,
  theme,
}: PillPlaygroundProps) => (
  <ComponentPlayground<Partial<PillProps>>
    appearance={appearance}
    props={props}
  >
    {({ children = 'Value', ...p }) => (
      <div style={FIELD_STYLE}>
        <Pill {...p} theme={theme} data-testid={TEST_ID}>
          {children}
        </Pill>
      </div>
    )}
  </ComponentPlayground>
);

export const PillEllipsisPlaygroundItem = ({
  appearance,
  props,
  theme,
}: PillPlaygroundProps) => (
  <ComponentPlayground<Partial<PillProps>>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={NARROW_FIELD_STYLE}>
        <Pill {...p} theme={theme} data-testid={TEST_ID}>
          {LONG_TEXT_ES}
        </Pill>
        <Pill {...p} theme={theme} data-testid={TEST_ID}>
          {LONG_WORD}
        </Pill>

        <div style={ROW_STYLE}>
          <Pill {...p} theme={theme} data-testid={TEST_ID}>
            {LONG_WORD}
          </Pill>
          <Pill {...p} theme={theme} data-testid={TEST_ID}>
            {LONG_TEXT_PT}
          </Pill>
        </div>
      </div>
    )}
  </ComponentPlayground>
);

export const PillInlinePlaygroundItem = ({
  appearance,
  theme,
}: Omit<PillPlaygroundProps, 'props'>) => (
  <ComponentPlayground<Partial<PillProps>> appearance={appearance} props={{}}>
    {() => (
      <p>
        Text <Pill theme={theme}>Value</Pill>{' '}
        <Pill theme={theme} data-testid={TEST_ID} />
      </p>
    )}
  </ComponentPlayground>
);
