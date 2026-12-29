type KeyType<T extends string> = {
  [K in T]: string;
};

type BaseModalThemeKey =
  | '--crm-ui-kit-base-modal-z-index'
  | '--crm-ui-kit-base-modal-overlay-left'
  | '--crm-ui-kit-base-modal-overlay-padding'
  | '--crm-ui-kit-base-modal-overlay-background-color'
  | '--crm-ui-kit-base-modal-width'
  | '--crm-ui-kit-base-modal-padding'
  | '--crm-ui-kit-base-modal-background-color'
  | '--crm-ui-kit-base-modal-border-width'
  | '--crm-ui-kit-base-modal-border-color'
  | '--crm-ui-kit-base-modal-border-radius'
  | '--crm-ui-kit-base-modal-box-shadow'
  | '--crm-ui-kit-base-modal-color'
  | '--crm-ui-kit-base-modal-close-button-size'
  | '--crm-ui-kit-base-modal-close-button-icon-size'
  | '--crm-ui-kit-base-modal-close-button-offset'
  | '--crm-ui-kit-base-modal-close-button-color'
  | '--crm-ui-kit-base-modal-close-button-focus-visible-outline-color'
  | '--crm-ui-kit-base-modal-close-button-focus-visible-outline-style'
  | '--crm-ui-kit-base-modal-close-button-focus-visible-outline-width'
  | '--crm-ui-kit-base-modal-close-button-focus-visible-outline-offset';

export type BaseModalThemeType = KeyType<BaseModalThemeKey>;

export const BaseModalTheme: BaseModalThemeType = {
  '--crm-ui-kit-base-modal-z-index': '1000',
  '--crm-ui-kit-base-modal-overlay-left': '0px',
  '--crm-ui-kit-base-modal-overlay-padding': '65px 16px',
  '--crm-ui-kit-base-modal-overlay-background-color':
    'var(--crm-ui-kit-palette-modal-overlay-background-color)',
  '--crm-ui-kit-base-modal-width': '500px',
  '--crm-ui-kit-base-modal-padding': '32px',
  '--crm-ui-kit-base-modal-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-base-modal-border-width': '1px',
  '--crm-ui-kit-base-modal-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-base-modal-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-base-modal-box-shadow':
    'var(--crm-ui-kit-palette-modal-box-shadow)',
  '--crm-ui-kit-base-modal-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-base-modal-close-button-size': '24px',
  '--crm-ui-kit-base-modal-close-button-icon-size': '20px',
  '--crm-ui-kit-base-modal-close-button-offset': '18px',
  '--crm-ui-kit-base-modal-close-button-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-base-modal-close-button-focus-visible-outline-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-base-modal-close-button-focus-visible-outline-style':
    'var(--crm-ui-kit-palette-focus-visible-outline-style)',
  '--crm-ui-kit-base-modal-close-button-focus-visible-outline-width':
    'var(--crm-ui-kit-palette-focus-visible-outline-width)',
  '--crm-ui-kit-base-modal-close-button-focus-visible-outline-offset':
    'var(--crm-ui-kit-palette-focus-visible-outline-offset)',
};
