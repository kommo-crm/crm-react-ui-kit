import { BaseModalTheme } from '@ui-kit/components/BaseModal';

type KeyType<T extends string> = {
  [K in T]: string;
};

type ModalThemeKey =
  | '--crm-ui-kit-modal-z-index'
  | '--crm-ui-kit-modal-overlay-left'
  | '--crm-ui-kit-modal-overlay-padding'
  | '--crm-ui-kit-modal-overlay-background-color'
  | '--crm-ui-kit-modal-width'
  | '--crm-ui-kit-modal-padding'
  | '--crm-ui-kit-modal-background-color'
  | '--crm-ui-kit-modal-border-width'
  | '--crm-ui-kit-modal-border-color'
  | '--crm-ui-kit-modal-border-radius'
  | '--crm-ui-kit-modal-box-shadow'
  | '--crm-ui-kit-modal-color'
  | '--crm-ui-kit-modal-header-spacing'
  | '--crm-ui-kit-modal-title-font-size'
  | '--crm-ui-kit-modal-title-line-height'
  | '--crm-ui-kit-modal-title-font-weight'
  | '--crm-ui-kit-modal-title-color'
  | '--crm-ui-kit-modal-font'
  | '--crm-ui-kit-modal-font-size'
  | '--crm-ui-kit-modal-line-height'
  | '--crm-ui-kit-modal-subheading-color'
  | '--crm-ui-kit-modal-subheading-spacing'
  | '--crm-ui-kit-modal-subheading-under-actions-spacing'
  | '--crm-ui-kit-modal-description-spacing'
  | '--crm-ui-kit-modal-content-spacing'
  | '--crm-ui-kit-modal-footer-spacing'
  | '--crm-ui-kit-modal-actions-spacing'
  | '--crm-ui-kit-modal-close-button-size'
  | '--crm-ui-kit-modal-close-button-icon-size'
  | '--crm-ui-kit-modal-close-button-offset'
  | '--crm-ui-kit-modal-close-button-color'
  | '--crm-ui-kit-modal-close-button-focus-visible-outline-color'
  | '--crm-ui-kit-modal-close-button-focus-visible-outline-style'
  | '--crm-ui-kit-modal-close-button-focus-visible-outline-width'
  | '--crm-ui-kit-modal-close-button-focus-visible-outline-offset';

export type ModalThemeType = KeyType<ModalThemeKey>;

export const ModalSmallTheme: ModalThemeType = {
  '--crm-ui-kit-modal-width': '500px',
  '--crm-ui-kit-modal-z-index':
    BaseModalTheme['--crm-ui-kit-base-modal-z-index'],
  '--crm-ui-kit-modal-overlay-left':
    BaseModalTheme['--crm-ui-kit-base-modal-overlay-left'],
  '--crm-ui-kit-modal-overlay-padding':
    BaseModalTheme['--crm-ui-kit-base-modal-overlay-padding'],
  '--crm-ui-kit-modal-overlay-background-color':
    BaseModalTheme['--crm-ui-kit-base-modal-overlay-background-color'],
  '--crm-ui-kit-modal-padding':
    BaseModalTheme['--crm-ui-kit-base-modal-padding'],
  '--crm-ui-kit-modal-background-color':
    BaseModalTheme['--crm-ui-kit-base-modal-background-color'],
  '--crm-ui-kit-modal-border-width':
    BaseModalTheme['--crm-ui-kit-base-modal-border-width'],
  '--crm-ui-kit-modal-border-color':
    BaseModalTheme['--crm-ui-kit-base-modal-border-color'],
  '--crm-ui-kit-modal-border-radius':
    BaseModalTheme['--crm-ui-kit-base-modal-border-radius'],
  '--crm-ui-kit-modal-box-shadow':
    BaseModalTheme['--crm-ui-kit-base-modal-box-shadow'],
  '--crm-ui-kit-modal-color': BaseModalTheme['--crm-ui-kit-base-modal-color'],
  '--crm-ui-kit-modal-header-spacing': '16px',
  '--crm-ui-kit-modal-title-font-size': '18px',
  '--crm-ui-kit-modal-title-line-height': '24px',
  '--crm-ui-kit-modal-title-font-weight': '400',
  '--crm-ui-kit-modal-title-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-modal-font': 'PT Sans',
  '--crm-ui-kit-modal-font-size': '15px',
  '--crm-ui-kit-modal-line-height': '20px',
  '--crm-ui-kit-modal-subheading-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-modal-subheading-spacing': '4px',
  '--crm-ui-kit-modal-subheading-under-actions-spacing': '20px',
  '--crm-ui-kit-modal-description-spacing': '16px',
  '--crm-ui-kit-modal-content-spacing': '24px',
  '--crm-ui-kit-modal-footer-spacing': '24px',
  '--crm-ui-kit-modal-actions-spacing': '8px',
  '--crm-ui-kit-modal-close-button-size':
    BaseModalTheme['--crm-ui-kit-base-modal-close-button-size'],
  '--crm-ui-kit-modal-close-button-icon-size':
    BaseModalTheme['--crm-ui-kit-base-modal-close-button-icon-size'],
  '--crm-ui-kit-modal-close-button-offset':
    BaseModalTheme['--crm-ui-kit-base-modal-close-button-offset'],
  '--crm-ui-kit-modal-close-button-color':
    BaseModalTheme['--crm-ui-kit-base-modal-close-button-color'],
  '--crm-ui-kit-modal-close-button-focus-visible-outline-color':
    BaseModalTheme[
      '--crm-ui-kit-base-modal-close-button-focus-visible-outline-color'
    ],
  '--crm-ui-kit-modal-close-button-focus-visible-outline-style':
    BaseModalTheme[
      '--crm-ui-kit-base-modal-close-button-focus-visible-outline-style'
    ],
  '--crm-ui-kit-modal-close-button-focus-visible-outline-width':
    BaseModalTheme[
      '--crm-ui-kit-base-modal-close-button-focus-visible-outline-width'
    ],
  '--crm-ui-kit-modal-close-button-focus-visible-outline-offset':
    BaseModalTheme[
      '--crm-ui-kit-base-modal-close-button-focus-visible-outline-offset'
    ],
};

export const ModalMediumTheme: ModalThemeType = {
  ...ModalSmallTheme,
  '--crm-ui-kit-modal-width': '760px',
};

export const ModalLargeTheme: ModalThemeType = {
  ...ModalSmallTheme,
  '--crm-ui-kit-modal-width': '960px',
};
