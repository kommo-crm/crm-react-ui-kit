type StepperItemThemeKey =
  | '--crm-ui-kit-stepper-item-label-color'
  | '--crm-ui-kit-stepper-item-label-unvisited-color'
  | '--crm-ui-kit-stepper-item-indicator-color'
  | '--crm-ui-kit-stepper-item-indicator-background-color'
  | '--crm-ui-kit-stepper-item-check-color'
  | '--crm-ui-kit-stepper-item-separator-color'
  | '--crm-ui-kit-stepper-item-font'
  | '--crm-ui-kit-stepper-item-label-font-size'
  | '--crm-ui-kit-stepper-item-label-line-height'
  | '--crm-ui-kit-stepper-item-label-font-weight'
  | '--crm-ui-kit-stepper-item-indicator-font-size'
  | '--crm-ui-kit-stepper-item-indicator-line-height'
  | '--crm-ui-kit-stepper-item-indicator-font-weight'
  | '--crm-ui-kit-stepper-item-indicator-size'
  | '--crm-ui-kit-stepper-item-indicator-border-radius'
  | '--crm-ui-kit-stepper-item-check-size'
  | '--crm-ui-kit-stepper-item-indicator-spacing'
  | '--crm-ui-kit-stepper-item-separator-size'
  | '--crm-ui-kit-stepper-item-separator-spacing'
  | '--crm-ui-kit-stepper-item-label-focus-visible-outline-color'
  | '--crm-ui-kit-stepper-item-label-focus-visible-outline-style'
  | '--crm-ui-kit-stepper-item-label-focus-visible-outline-width'
  | '--crm-ui-kit-stepper-item-label-focus-visible-outline-offset'
  | '--crm-ui-kit-stepper-item-label-focus-visible-border-radius';

export type StepperItemThemeType = Record<StepperItemThemeKey, string>;

export const StepperItemTheme: StepperItemThemeType = {
  '--crm-ui-kit-stepper-item-label-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-stepper-item-label-unvisited-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-stepper-item-indicator-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-stepper-item-indicator-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-stepper-item-check-color':
    'var(--crm-ui-kit-palette-stepper-completed-color)',
  '--crm-ui-kit-stepper-item-separator-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-stepper-item-font': 'PT Sans',
  '--crm-ui-kit-stepper-item-label-font-size': '15px',
  '--crm-ui-kit-stepper-item-label-line-height': '20px',
  '--crm-ui-kit-stepper-item-label-font-weight': '400',
  '--crm-ui-kit-stepper-item-indicator-font-size': '13px',
  '--crm-ui-kit-stepper-item-indicator-line-height': '15px',
  '--crm-ui-kit-stepper-item-indicator-font-weight': '700',
  '--crm-ui-kit-stepper-item-indicator-size': '20px',
  '--crm-ui-kit-stepper-item-indicator-border-radius': '100px',
  '--crm-ui-kit-stepper-item-check-size': '16px',
  '--crm-ui-kit-stepper-item-indicator-spacing': '8px',
  '--crm-ui-kit-stepper-item-separator-size': '20px',
  '--crm-ui-kit-stepper-item-separator-spacing': '12px',
  '--crm-ui-kit-stepper-item-label-focus-visible-outline-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-stepper-item-label-focus-visible-outline-style':
    'var(--crm-ui-kit-palette-focus-visible-outline-style)',
  '--crm-ui-kit-stepper-item-label-focus-visible-outline-width':
    'var(--crm-ui-kit-palette-focus-visible-outline-width)',
  '--crm-ui-kit-stepper-item-label-focus-visible-outline-offset':
    'var(--crm-ui-kit-palette-focus-visible-outline-offset)',
  '--crm-ui-kit-stepper-item-label-focus-visible-border-radius':
    'var(--crm-ui-kit-palette-focus-visible-border-radius)',
};
