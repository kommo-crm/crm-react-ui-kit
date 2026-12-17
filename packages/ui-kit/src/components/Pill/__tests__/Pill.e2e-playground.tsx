import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { Pill, PillPrimaryTheme, type PillProps } from '..';

const LONG_TEXT_ES = 'Esperando la confirmación del cliente';
const LONG_TEXT_PT = 'Solicitação de orçamento em andamento';
const LONG_WORD = 'Otorrinolaringologista';
/** Has marks above and below the line. */
const TALL_TEXT = 'ที่นี่ปู่ผู้ใหญ่';

/** Differs from the pill, so a background that shows through is visible. */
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

export const PillPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<Partial<PillProps>>) => (
  <ComponentPlayground<Partial<PillProps>>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={FIELD_STYLE}>
        <Pill {...p} theme={PillPrimaryTheme}>
          Value
        </Pill>
      </div>
    )}
  </ComponentPlayground>
);

export const PillEmptyPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<Partial<PillProps>>) => (
  <ComponentPlayground<Partial<PillProps>>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={FIELD_STYLE}>
        <Pill {...p} theme={PillPrimaryTheme} />
      </div>
    )}
  </ComponentPlayground>
);

export const PillOverflowPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<Partial<PillProps>>) => (
  <ComponentPlayground<Partial<PillProps>>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={NARROW_FIELD_STYLE}>
        <Pill {...p} theme={PillPrimaryTheme}>
          {LONG_TEXT_ES}
        </Pill>
        <Pill {...p} theme={PillPrimaryTheme}>
          {LONG_WORD}
        </Pill>

        <div style={ROW_STYLE}>
          <Pill {...p} theme={PillPrimaryTheme}>
            {LONG_WORD}
          </Pill>
          <Pill {...p} theme={PillPrimaryTheme}>
            {LONG_TEXT_PT}
          </Pill>
        </div>
      </div>
    )}
  </ComponentPlayground>
);

export const PillTallTextPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<Partial<PillProps>>) => (
  <ComponentPlayground<Partial<PillProps>>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={FIELD_STYLE}>
        <Pill {...p} theme={PillPrimaryTheme}>
          {TALL_TEXT}
        </Pill>
      </div>
    )}
  </ComponentPlayground>
);
