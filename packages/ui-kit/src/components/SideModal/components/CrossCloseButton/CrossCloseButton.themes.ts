type SideModalCrossCloseButtonThemeKey =
  | '--crm-ui-kit-side-modal-cross-close-button-size'
  | '--crm-ui-kit-side-modal-cross-close-button-icon-size'
  | '--crm-ui-kit-side-modal-cross-close-button-position'
  | '--crm-ui-kit-side-modal-cross-close-button-top'
  | '--crm-ui-kit-side-modal-cross-close-button-right'
  | '--crm-ui-kit-side-modal-cross-close-button-display'
  | '--crm-ui-kit-side-modal-cross-close-button-align-items'
  | '--crm-ui-kit-side-modal-cross-close-button-justify-content'
  | '--crm-ui-kit-side-modal-cross-close-button-box-sizing'
  | '--crm-ui-kit-side-modal-cross-close-button-icon-flex-shrink'
  | '--crm-ui-kit-side-modal-cross-close-button-padding'
  | '--crm-ui-kit-side-modal-cross-close-button-color'
  | '--crm-ui-kit-side-modal-cross-close-button-background'
  | '--crm-ui-kit-side-modal-cross-close-button-border-width'
  | '--crm-ui-kit-side-modal-cross-close-button-border-style'
  | '--crm-ui-kit-side-modal-cross-close-button-border-color'
  | '--crm-ui-kit-side-modal-cross-close-button-border-radius'
  | '--crm-ui-kit-side-modal-cross-close-button-cursor'
  | '--crm-ui-kit-side-modal-cross-close-button-hover-color'
  | '--crm-ui-kit-side-modal-cross-close-button-hover-background'
  | '--crm-ui-kit-side-modal-cross-close-button-disabled-color'
  | '--crm-ui-kit-side-modal-cross-close-button-disabled-background'
  | '--crm-ui-kit-side-modal-cross-close-button-disabled-cursor'
  | '--crm-ui-kit-side-modal-cross-close-button-focus-visible-outline-color'
  | '--crm-ui-kit-side-modal-cross-close-button-focus-visible-outline-style'
  | '--crm-ui-kit-side-modal-cross-close-button-focus-visible-outline-width'
  | '--crm-ui-kit-side-modal-cross-close-button-focus-visible-outline-offset';

export type SideModalCrossCloseButtonThemeType = {
  [K in SideModalCrossCloseButtonThemeKey]: string;
};

export const SideModalCrossCloseButtonTheme: SideModalCrossCloseButtonThemeType =
  {
    '--crm-ui-kit-side-modal-cross-close-button-size': '65px',
    '--crm-ui-kit-side-modal-cross-close-button-icon-size': '20px',
    '--crm-ui-kit-side-modal-cross-close-button-position': 'absolute',
    '--crm-ui-kit-side-modal-cross-close-button-top': '0',
    '--crm-ui-kit-side-modal-cross-close-button-right': '100%',
    '--crm-ui-kit-side-modal-cross-close-button-display': 'flex',
    '--crm-ui-kit-side-modal-cross-close-button-align-items': 'center',
    '--crm-ui-kit-side-modal-cross-close-button-justify-content': 'center',
    '--crm-ui-kit-side-modal-cross-close-button-box-sizing': 'border-box',
    '--crm-ui-kit-side-modal-cross-close-button-icon-flex-shrink': '0',
    '--crm-ui-kit-side-modal-cross-close-button-padding': '0',
    '--crm-ui-kit-side-modal-cross-close-button-color':
      'var(--crm-ui-kit-palette-text-primary)',
    '--crm-ui-kit-side-modal-cross-close-button-background':
      'var(--crm-ui-kit-palette-background-secondary-900)',
    '--crm-ui-kit-side-modal-cross-close-button-border-width': '0',
    '--crm-ui-kit-side-modal-cross-close-button-border-style': 'solid',
    '--crm-ui-kit-side-modal-cross-close-button-border-color': 'transparent',
    '--crm-ui-kit-side-modal-cross-close-button-border-radius': '0',
    '--crm-ui-kit-side-modal-cross-close-button-cursor': 'pointer',
    '--crm-ui-kit-side-modal-cross-close-button-hover-color':
      'var(--crm-ui-kit-palette-text-primary)',
    '--crm-ui-kit-side-modal-cross-close-button-hover-background':
      'var(--crm-ui-kit-palette-background-secondary-900)',
    '--crm-ui-kit-side-modal-cross-close-button-disabled-color':
      'var(--crm-ui-kit-palette-text-primary)',
    '--crm-ui-kit-side-modal-cross-close-button-disabled-background':
      'var(--crm-ui-kit-palette-background-secondary-900)',
    '--crm-ui-kit-side-modal-cross-close-button-disabled-cursor': 'default',
    '--crm-ui-kit-side-modal-cross-close-button-focus-visible-outline-color':
      'var(--crm-ui-kit-palette-focus-visible-color)',
    '--crm-ui-kit-side-modal-cross-close-button-focus-visible-outline-style':
      'var(--crm-ui-kit-palette-focus-visible-outline-style)',
    '--crm-ui-kit-side-modal-cross-close-button-focus-visible-outline-width':
      'var(--crm-ui-kit-palette-focus-visible-outline-width)',
    /**
     * The button touches the edge of the screen, so the outline goes inside.
     */
    '--crm-ui-kit-side-modal-cross-close-button-focus-visible-outline-offset':
      'calc(-1 * var(--crm-ui-kit-palette-focus-visible-outline-width))',
  };
