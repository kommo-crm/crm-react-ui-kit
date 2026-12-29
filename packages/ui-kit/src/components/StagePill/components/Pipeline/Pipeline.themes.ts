type StagePillPipelineThemeKey =
  | '--crm-ui-kit-stage-pill-pipeline-color'
  | '--crm-ui-kit-stage-pill-pipeline-font'
  | '--crm-ui-kit-stage-pill-pipeline-font-size'
  | '--crm-ui-kit-stage-pill-pipeline-line-height'
  | '--crm-ui-kit-stage-pill-pipeline-font-weight';

export type StagePillPipelineThemeType = {
  [K in StagePillPipelineThemeKey]: string;
};

export const StagePillPipelineTheme: StagePillPipelineThemeType = {
  '--crm-ui-kit-stage-pill-pipeline-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-stage-pill-pipeline-font': 'PT Sans',
  '--crm-ui-kit-stage-pill-pipeline-font-size': '13px',
  '--crm-ui-kit-stage-pill-pipeline-line-height': '15px',
  '--crm-ui-kit-stage-pill-pipeline-font-weight': '400',
};
