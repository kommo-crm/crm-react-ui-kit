import React from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import {
  StagePill,
  StagePillPipelineTheme,
  StagePillPrimaryTheme,
  StagePillStageTheme,
  type StagePillProps,
} from '..';

export interface StagePillPlaygroundProps
  extends Partial<Omit<StagePillProps, 'theme' | 'children'>> {
  /**
   * Name of the pipeline.
   */
  pipeline?: string;
  /**
   * Style of `StagePill.Pipeline`.
   */
  pipelineStyle?: React.CSSProperties;
  /**
   * Name of the stage.
   */
  stage?: string;
  /**
   * Color of the stage.
   */
  stageColor?: string;
}

interface StagePillParentPlaygroundProps
  extends ComponentPlaygroundProps<StagePillPlaygroundProps> {
  /**
   * Style of the frame around the parent of the pill.
   */
  fieldStyle?: React.CSSProperties;
  /**
   * Style of the element around the pill.
   */
  parentStyle?: React.CSSProperties;
  /**
   * Width of the element after the pill; there is no element without it.
   */
  siblingWidth?: number;
  /**
   * Text next to the parent of the pill; there is no element without it.
   */
  neighborText?: string;
}

/**
 * Background of the stage: a light one and a dark one.
 */
const STAGE_COLORS = ['#ffce5a', '#ce3942'];

const LONG_PIPELINE_ES = 'Incorporación y atención de clientes';
const LONG_STAGE_PT = 'A aguardar a assinatura do contrato';
const LONG_WORD = 'Otorrinolaringologista';

/**
 * Background of the frame under the pill, as in the examples of the design.
 */
const FIELD_STYLE: React.CSSProperties = {
  padding: 8,
  background: 'var(--crm-ui-kit-palette-background-primary-disabled)',
};

const COLORS_STYLE: React.CSSProperties = {
  ...FIELD_STYLE,
  display: 'grid',
  justifyItems: 'start',
  gap: 8,
};

const COLUMN_STYLE: React.CSSProperties = {
  ...FIELD_STYLE,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 4,
  width: 240,
};

const OVERFLOW_CASES: StagePillPlaygroundProps[] = [
  { pipeline: LONG_PIPELINE_ES, stage: LONG_STAGE_PT },
  { pipeline: 'Ventas', stage: LONG_STAGE_PT, stageColor: '#ffce5a' },
  { pipeline: LONG_PIPELINE_ES, stage: 'Nuevo', stageColor: '#87f2c0' },
  {
    pipeline: LONG_WORD,
    stage: LONG_WORD,
    stageColor: '#f3beff',
    style: { width: 60 },
  },
];

const renderStagePill = ({
  pipeline = 'Pipeline name',
  pipelineStyle,
  stage = 'Stage name',
  stageColor = '#98cbff',
  ...props
}: StagePillPlaygroundProps) => (
  <StagePill {...props} theme={StagePillPrimaryTheme} data-testid="stage-pill">
    <StagePill.Pipeline theme={StagePillPipelineTheme} style={pipelineStyle}>
      {pipeline}
    </StagePill.Pipeline>
    <StagePill.Stage theme={StagePillStageTheme} backgroundColor={stageColor}>
      {stage}
    </StagePill.Stage>
  </StagePill>
);

export const StagePillPlaygroundItem = ({
  appearance,
  props,
  fieldStyle,
  parentStyle,
  siblingWidth,
  neighborText,
}: StagePillParentPlaygroundProps) => (
  <ComponentPlayground<StagePillPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={{ ...FIELD_STYLE, ...fieldStyle }}>
        <div style={parentStyle}>
          {renderStagePill(p)}
          {siblingWidth !== undefined && (
            <div style={{ flex: 'none', width: siblingWidth }} />
          )}
        </div>
        {neighborText !== undefined && (
          <div style={{ display: 'table-cell' }}>{neighborText}</div>
        )}
      </div>
    )}
  </ComponentPlayground>
);

export const StagePillColorsPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<StagePillPlaygroundProps>) => (
  <ComponentPlayground<StagePillPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={COLORS_STYLE}>
        {STAGE_COLORS.map((stageColor) => (
          <div key={stageColor}>{renderStagePill({ ...p, stageColor })}</div>
        ))}
      </div>
    )}
  </ComponentPlayground>
);

export const StagePillEllipsisPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<StagePillPlaygroundProps>) => (
  <ComponentPlayground<StagePillPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={COLUMN_STYLE}>
        {OVERFLOW_CASES.map((overflowProps, index) => (
          <div key={index}>{renderStagePill({ ...p, ...overflowProps })}</div>
        ))}
      </div>
    )}
  </ComponentPlayground>
);

export const StagePillInlinePlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<StagePillPlaygroundProps>) => (
  <ComponentPlayground<StagePillPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <p>
        Text {renderStagePill(p)} {renderStagePill({ ...p, pipeline: '' })}
      </p>
    )}
  </ComponentPlayground>
);

export const StagePillButtonPlaygroundItem = ({
  appearance,
  props,
  onClick,
}: ComponentPlaygroundProps<StagePillPlaygroundProps> & {
  /**
   * Handler of the button around the pill.
   */
  onClick: () => void;
}) => (
  <ComponentPlayground<StagePillPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <button type="button" onClick={onClick}>
        {renderStagePill(p)}
      </button>
    )}
  </ComponentPlayground>
);

export const StagePillLinkPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<StagePillPlaygroundProps>) => (
  <ComponentPlayground<StagePillPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {(p) => <a href="#stage">{renderStagePill(p)}</a>}
  </ComponentPlayground>
);
