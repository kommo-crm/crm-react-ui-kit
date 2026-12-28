type StepperThemeKey =
  | '--crm-ui-kit-stepper-label-color'
  | '--crm-ui-kit-stepper-item-unvisited-label-color'
  | '--crm-ui-kit-stepper-indicator-color'
  | '--crm-ui-kit-stepper-indicator-background-color'
  | '--crm-ui-kit-stepper-check-color'
  | '--crm-ui-kit-stepper-separator-color'
  | '--crm-ui-kit-stepper-font'
  | '--crm-ui-kit-stepper-label-font-size'
  | '--crm-ui-kit-stepper-label-line-height'
  | '--crm-ui-kit-stepper-label-font-weight'
  | '--crm-ui-kit-stepper-indicator-font-size'
  | '--crm-ui-kit-stepper-indicator-line-height'
  | '--crm-ui-kit-stepper-indicator-font-weight'
  | '--crm-ui-kit-stepper-indicator-size'
  | '--crm-ui-kit-stepper-indicator-border-radius'
  | '--crm-ui-kit-stepper-check-size'
  | '--crm-ui-kit-stepper-indicator-spacing'
  | '--crm-ui-kit-stepper-separator-size'
  | '--crm-ui-kit-stepper-separator-spacing'
  | '--crm-ui-kit-stepper-label-focus-visible-outline-color'
  | '--crm-ui-kit-stepper-label-focus-visible-outline-style'
  | '--crm-ui-kit-stepper-label-focus-visible-outline-width'
  | '--crm-ui-kit-stepper-label-focus-visible-outline-offset'
  | '--crm-ui-kit-stepper-label-focus-visible-border-radius';

export type StepperThemeType = Record<StepperThemeKey, string>;

export const StepperPrimaryTheme: StepperThemeType = {
  '--crm-ui-kit-stepper-label-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-stepper-item-unvisited-label-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-stepper-indicator-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-stepper-indicator-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-stepper-check-color':
    'var(--crm-ui-kit-palette-stepper-completed-color)',
  '--crm-ui-kit-stepper-separator-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-stepper-font': 'PT Sans',
  '--crm-ui-kit-stepper-label-font-size': '15px',
  '--crm-ui-kit-stepper-label-line-height': '20px',
  '--crm-ui-kit-stepper-label-font-weight': '400',
  '--crm-ui-kit-stepper-indicator-font-size': '13px',
  '--crm-ui-kit-stepper-indicator-line-height': '15px',
  '--crm-ui-kit-stepper-indicator-font-weight': '700',
  '--crm-ui-kit-stepper-indicator-size': '20px',
  '--crm-ui-kit-stepper-indicator-border-radius': '100px',
  '--crm-ui-kit-stepper-check-size': '16px',
  '--crm-ui-kit-stepper-indicator-spacing': '8px',
  '--crm-ui-kit-stepper-separator-size': '20px',
  '--crm-ui-kit-stepper-separator-spacing': '12px',
  '--crm-ui-kit-stepper-label-focus-visible-outline-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-stepper-label-focus-visible-outline-style':
    'var(--crm-ui-kit-palette-focus-visible-outline-style)',
  '--crm-ui-kit-stepper-label-focus-visible-outline-width':
    'var(--crm-ui-kit-palette-focus-visible-outline-width)',
  '--crm-ui-kit-stepper-label-focus-visible-outline-offset':
    'var(--crm-ui-kit-palette-focus-visible-outline-offset)',
  '--crm-ui-kit-stepper-label-focus-visible-border-radius':
    'var(--crm-ui-kit-palette-focus-visible-border-radius)',
};
