type StagePillThemeKey =
  | '--crm-ui-kit-stage-pill-background-color'
  | '--crm-ui-kit-stage-pill-border-color'
  | '--crm-ui-kit-stage-pill-border-width'
  | '--crm-ui-kit-stage-pill-border-radius'
  | '--crm-ui-kit-stage-pill-height'
  | '--crm-ui-kit-stage-pill-padding'
  | '--crm-ui-kit-stage-pill-spacing';

export type StagePillThemeType = {
  [K in StagePillThemeKey]: string;
};

export const StagePillPrimaryTheme: StagePillThemeType = {
  '--crm-ui-kit-stage-pill-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-stage-pill-border-color':
    'var(--crm-ui-kit-palette-border-primary)',
  '--crm-ui-kit-stage-pill-border-width': '1px',
  '--crm-ui-kit-stage-pill-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-stage-pill-height': '24px',
  '--crm-ui-kit-stage-pill-padding': '0 2px 0 9px',
  '--crm-ui-kit-stage-pill-spacing': '8px',
};
