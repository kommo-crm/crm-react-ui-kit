import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import {
  StagePill,
  StagePillPipelineTheme,
  StagePillPrimaryTheme,
  StagePillStageTheme,
  type StagePillProps,
} from '..';

interface StoryArgs extends StagePillProps {
  /**
   * Content of `StagePill.Pipeline`.
   */
  pipeline: string;
  /**
   * Content of `StagePill.Stage`.
   */
  stage: string;
  /**
   * Color of `StagePill.Stage`.
   */
  stageColor: string;
}

const CONTRACT_STAGE_COLOR = '#ffce5a';

/**
 * Known stage colors: presets of the control, any other color works too.
 */
const STAGE_COLORS = [
  '#c1c1c1',
  '#fffeb2',
  '#fffd7f',
  '#fff000',
  '#ffeab2',
  '#ffdc7f',
  '#ffce5a',
  '#ffdbdb',
  '#ffc8c8',
  '#ff8f92',
  '#d6eaff',
  '#c1e0ff',
  '#98cbff',
  '#ebffb1',
  '#deff81',
  '#87f2c0',
  '#f9deff',
  '#f3beff',
  '#ccc8f9',
  '#eb93ff',
  '#f2f3f4',
  '#e6e8ea',
  /**
   * Closed stages: won and lost.
   */
  '#ccff66',
  '#d5d8db',
  /**
   * Stages that a new pipeline starts with.
   */
  '#99ccff',
  '#ffff99',
  '#ffcc66',
];

const LONG_PIPELINE = 'Customer onboarding and support';
const LONG_STAGE = 'Waiting for the contract to be signed';

const themeMap = {
  StagePillPrimaryTheme,
};

const USAGE = `
import {
  StagePill,
  StagePillPipelineTheme,
  StagePillPrimaryTheme,
  StagePillStageTheme,
} from '@kommo-crm/crm-react-ui-kit/StagePill';

function App() {
  return (
    <StagePill theme={StagePillPrimaryTheme}>
      <StagePill.Pipeline theme={StagePillPipelineTheme}>
        ${i18n.t('Sales')}
      </StagePill.Pipeline>
      <StagePill.Stage theme={StagePillStageTheme} backgroundColor="${CONTRACT_STAGE_COLOR}">
        ${i18n.t('Contract discussion')}
      </StagePill.Stage>
    </StagePill>
  );
}
`;

const COLORS_STYLE: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, max-content)',
  gap: '10px 24px',
};

const COLUMN_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

const NARROW_PARENT_STYLE: React.CSSProperties = {
  boxSizing: 'content-box',
  width: 240,
  padding: 6,
  border: '1px dashed var(--crm-ui-kit-palette-border-default)',
};

const renderStagePill = ({
  pipeline,
  stage,
  stageColor,
  ...props
}: StoryArgs) => (
  <StagePill {...props}>
    <StagePill.Pipeline theme={StagePillPipelineTheme}>
      {pipeline}
    </StagePill.Pipeline>
    <StagePill.Stage theme={StagePillStageTheme} backgroundColor={stageColor}>
      {stage}
    </StagePill.Stage>
  </StagePill>
);

const meta = {
  title: 'Components/StagePill',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: StagePill,
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    children: { control: false },
    pipeline: { control: 'text' },
    stage: { control: 'text' },
    stageColor: { control: { type: 'color', presetColors: STAGE_COLORS } },
  },
  args: {
    theme: StagePillPrimaryTheme,
    pipeline: i18n.t('Sales'),
    stage: i18n.t('Contract discussion'),
    stageColor: CONTRACT_STAGE_COLOR,
  },
  render: renderStagePill,
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const StageColors: Story = {
  parameters: { controls: { exclude: /^(stage|stageColor|children)$/ } },
  render: (args) => (
    <div style={COLORS_STYLE}>
      {STAGE_COLORS.map((color) => (
        <div key={color}>
          {renderStagePill({ ...args, stage: color, stageColor: color })}
        </div>
      ))}
    </div>
  ),
};

export const Ellipsis: Story = {
  parameters: {
    controls: { exclude: /^(pipeline|stage|stageColor|children)$/ },
  },
  render: (args) => (
    <div style={COLUMN_STYLE}>
      {(
        [
          [LONG_PIPELINE, LONG_STAGE, '#98cbff'],
          ['Sales', LONG_STAGE, CONTRACT_STAGE_COLOR],
          [LONG_PIPELINE, 'New', '#87f2c0'],
        ] as const
      ).map(([pipeline, stage, stageColor]) => (
        <div key={stageColor} style={NARROW_PARENT_STYLE}>
          {renderStagePill({
            ...args,
            pipeline: i18n.t(pipeline),
            stage: i18n.t(stage),
            stageColor,
          })}
        </div>
      ))}
    </div>
  ),
};

export const StagePillPrimaryThemeStory: Story = {
  tags: ['!dev'],
};
