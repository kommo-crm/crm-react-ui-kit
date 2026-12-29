type BaseModalCloseCrossButtonThemeKey =
  | '--crm-ui-kit-base-modal-close-cross-button-size'
  | '--crm-ui-kit-base-modal-close-cross-button-icon-size'
  | '--crm-ui-kit-base-modal-close-cross-button-offset'
  | '--crm-ui-kit-base-modal-close-cross-button-position'
  | '--crm-ui-kit-base-modal-close-cross-button-z-index'
  | '--crm-ui-kit-base-modal-close-cross-button-display'
  | '--crm-ui-kit-base-modal-close-cross-button-align-items'
  | '--crm-ui-kit-base-modal-close-cross-button-justify-content'
  | '--crm-ui-kit-base-modal-close-cross-button-box-sizing'
  | '--crm-ui-kit-base-modal-close-cross-button-icon-flex-shrink'
  | '--crm-ui-kit-base-modal-close-cross-button-padding'
  | '--crm-ui-kit-base-modal-close-cross-button-color'
  | '--crm-ui-kit-base-modal-close-cross-button-background'
  | '--crm-ui-kit-base-modal-close-cross-button-border-width'
  | '--crm-ui-kit-base-modal-close-cross-button-border-style'
  | '--crm-ui-kit-base-modal-close-cross-button-border-color'
  | '--crm-ui-kit-base-modal-close-cross-button-border-radius'
  | '--crm-ui-kit-base-modal-close-cross-button-cursor'
  | '--crm-ui-kit-base-modal-close-cross-button-hover-color'
  | '--crm-ui-kit-base-modal-close-cross-button-hover-background'
  | '--crm-ui-kit-base-modal-close-cross-button-disabled-color'
  | '--crm-ui-kit-base-modal-close-cross-button-disabled-background'
  | '--crm-ui-kit-base-modal-close-cross-button-disabled-cursor'
  | '--crm-ui-kit-base-modal-close-cross-button-focus-visible-outline-color'
  | '--crm-ui-kit-base-modal-close-cross-button-focus-visible-outline-style'
  | '--crm-ui-kit-base-modal-close-cross-button-focus-visible-outline-width'
  | '--crm-ui-kit-base-modal-close-cross-button-focus-visible-outline-offset';

export type BaseModalCloseCrossButtonThemeType = {
  [K in BaseModalCloseCrossButtonThemeKey]: string;
};

export const BaseModalCloseCrossButtonTheme: BaseModalCloseCrossButtonThemeType =
  {
    '--crm-ui-kit-base-modal-close-cross-button-size': '24px',
    '--crm-ui-kit-base-modal-close-cross-button-icon-size': '20px',
    '--crm-ui-kit-base-modal-close-cross-button-offset': '18px',
    '--crm-ui-kit-base-modal-close-cross-button-position': 'absolute',
    /**
     * Above the content, which comes later in the markup.
     */
    '--crm-ui-kit-base-modal-close-cross-button-z-index': '1',
    '--crm-ui-kit-base-modal-close-cross-button-display': 'flex',
    '--crm-ui-kit-base-modal-close-cross-button-align-items': 'center',
    '--crm-ui-kit-base-modal-close-cross-button-justify-content': 'center',
    '--crm-ui-kit-base-modal-close-cross-button-box-sizing': 'border-box',
    '--crm-ui-kit-base-modal-close-cross-button-icon-flex-shrink': '0',
    '--crm-ui-kit-base-modal-close-cross-button-padding': '0',
    '--crm-ui-kit-base-modal-close-cross-button-color':
      'var(--crm-ui-kit-palette-border-default)',
    '--crm-ui-kit-base-modal-close-cross-button-background': 'transparent',
    '--crm-ui-kit-base-modal-close-cross-button-border-width': '0',
    '--crm-ui-kit-base-modal-close-cross-button-border-style': 'solid',
    '--crm-ui-kit-base-modal-close-cross-button-border-color': 'transparent',
    '--crm-ui-kit-base-modal-close-cross-button-border-radius': '0',
    '--crm-ui-kit-base-modal-close-cross-button-cursor': 'pointer',
    '--crm-ui-kit-base-modal-close-cross-button-hover-color':
      'var(--crm-ui-kit-palette-border-default)',
    '--crm-ui-kit-base-modal-close-cross-button-hover-background':
      'transparent',
    '--crm-ui-kit-base-modal-close-cross-button-disabled-color':
      'var(--crm-ui-kit-palette-border-default)',
    '--crm-ui-kit-base-modal-close-cross-button-disabled-background':
      'transparent',
    '--crm-ui-kit-base-modal-close-cross-button-disabled-cursor': 'default',
    '--crm-ui-kit-base-modal-close-cross-button-focus-visible-outline-color':
      'var(--crm-ui-kit-palette-focus-visible-color)',
    '--crm-ui-kit-base-modal-close-cross-button-focus-visible-outline-style':
      'var(--crm-ui-kit-palette-focus-visible-outline-style)',
    '--crm-ui-kit-base-modal-close-cross-button-focus-visible-outline-width':
      'var(--crm-ui-kit-palette-focus-visible-outline-width)',
    '--crm-ui-kit-base-modal-close-cross-button-focus-visible-outline-offset':
      'var(--crm-ui-kit-palette-focus-visible-outline-offset)',
  };
