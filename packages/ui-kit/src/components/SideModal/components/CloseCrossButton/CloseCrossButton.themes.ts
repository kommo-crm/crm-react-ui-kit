type SideModalCloseCrossButtonThemeKey =
  | '--crm-ui-kit-side-modal-close-cross-button-size'
  | '--crm-ui-kit-side-modal-close-cross-button-icon-size'
  | '--crm-ui-kit-side-modal-close-cross-button-position'
  | '--crm-ui-kit-side-modal-close-cross-button-top'
  | '--crm-ui-kit-side-modal-close-cross-button-right'
  | '--crm-ui-kit-side-modal-close-cross-button-display'
  | '--crm-ui-kit-side-modal-close-cross-button-align-items'
  | '--crm-ui-kit-side-modal-close-cross-button-justify-content'
  | '--crm-ui-kit-side-modal-close-cross-button-box-sizing'
  | '--crm-ui-kit-side-modal-close-cross-button-icon-flex-shrink'
  | '--crm-ui-kit-side-modal-close-cross-button-padding'
  | '--crm-ui-kit-side-modal-close-cross-button-color'
  | '--crm-ui-kit-side-modal-close-cross-button-background'
  | '--crm-ui-kit-side-modal-close-cross-button-border-width'
  | '--crm-ui-kit-side-modal-close-cross-button-border-style'
  | '--crm-ui-kit-side-modal-close-cross-button-border-color'
  | '--crm-ui-kit-side-modal-close-cross-button-border-radius'
  | '--crm-ui-kit-side-modal-close-cross-button-cursor'
  | '--crm-ui-kit-side-modal-close-cross-button-hover-color'
  | '--crm-ui-kit-side-modal-close-cross-button-hover-background'
  | '--crm-ui-kit-side-modal-close-cross-button-disabled-color'
  | '--crm-ui-kit-side-modal-close-cross-button-disabled-background'
  | '--crm-ui-kit-side-modal-close-cross-button-disabled-cursor'
  | '--crm-ui-kit-side-modal-close-cross-button-focus-visible-outline-color'
  | '--crm-ui-kit-side-modal-close-cross-button-focus-visible-outline-style'
  | '--crm-ui-kit-side-modal-close-cross-button-focus-visible-outline-width'
  | '--crm-ui-kit-side-modal-close-cross-button-focus-visible-outline-offset';

export type SideModalCloseCrossButtonThemeType = {
  [K in SideModalCloseCrossButtonThemeKey]: string;
};

export const SideModalCloseCrossButtonTheme: SideModalCloseCrossButtonThemeType =
  {
    '--crm-ui-kit-side-modal-close-cross-button-size': '65px',
    '--crm-ui-kit-side-modal-close-cross-button-icon-size': '20px',
    '--crm-ui-kit-side-modal-close-cross-button-position': 'absolute',
    '--crm-ui-kit-side-modal-close-cross-button-top': '0',
    '--crm-ui-kit-side-modal-close-cross-button-right': '100%',
    '--crm-ui-kit-side-modal-close-cross-button-display': 'flex',
    '--crm-ui-kit-side-modal-close-cross-button-align-items': 'center',
    '--crm-ui-kit-side-modal-close-cross-button-justify-content': 'center',
    '--crm-ui-kit-side-modal-close-cross-button-box-sizing': 'border-box',
    '--crm-ui-kit-side-modal-close-cross-button-icon-flex-shrink': '0',
    '--crm-ui-kit-side-modal-close-cross-button-padding': '0',
    '--crm-ui-kit-side-modal-close-cross-button-color':
      'var(--crm-ui-kit-palette-text-primary)',
    '--crm-ui-kit-side-modal-close-cross-button-background':
      'var(--crm-ui-kit-palette-background-secondary-900)',
    '--crm-ui-kit-side-modal-close-cross-button-border-width': '0',
    '--crm-ui-kit-side-modal-close-cross-button-border-style': 'solid',
    '--crm-ui-kit-side-modal-close-cross-button-border-color': 'transparent',
    '--crm-ui-kit-side-modal-close-cross-button-border-radius': '0',
    '--crm-ui-kit-side-modal-close-cross-button-cursor': 'pointer',
    '--crm-ui-kit-side-modal-close-cross-button-hover-color':
      'var(--crm-ui-kit-palette-text-primary)',
    '--crm-ui-kit-side-modal-close-cross-button-hover-background':
      'var(--crm-ui-kit-palette-background-secondary-900)',
    '--crm-ui-kit-side-modal-close-cross-button-disabled-color':
      'var(--crm-ui-kit-palette-text-primary)',
    '--crm-ui-kit-side-modal-close-cross-button-disabled-background':
      'var(--crm-ui-kit-palette-background-secondary-900)',
    '--crm-ui-kit-side-modal-close-cross-button-disabled-cursor': 'default',
    '--crm-ui-kit-side-modal-close-cross-button-focus-visible-outline-color':
      'var(--crm-ui-kit-palette-focus-visible-color)',
    '--crm-ui-kit-side-modal-close-cross-button-focus-visible-outline-style':
      'var(--crm-ui-kit-palette-focus-visible-outline-style)',
    '--crm-ui-kit-side-modal-close-cross-button-focus-visible-outline-width':
      'var(--crm-ui-kit-palette-focus-visible-outline-width)',
    /**
     * The button touches the edge of the screen, so the outline goes inside.
     */
    '--crm-ui-kit-side-modal-close-cross-button-focus-visible-outline-offset':
      'calc(-1 * var(--crm-ui-kit-palette-focus-visible-outline-width))',
  };
