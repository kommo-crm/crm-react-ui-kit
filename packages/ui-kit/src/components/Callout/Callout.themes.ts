import { FC } from 'react';

import InfoIcon from '@ui-kit/icons/info.svg';
import SuccessIcon from '@ui-kit/icons/success.svg';
import WarningIcon from '@ui-kit/icons/warning.svg';
import ErrorIcon from '@ui-kit/icons/error.svg';

import { ButtonIconSmallGhostTheme, type ButtonThemeType } from '../Button';

type CalloutKey =
  | '--crm-ui-kit-callout-background-color'
  | '--crm-ui-kit-callout-padding'
  | '--crm-ui-kit-callout-border-radius'
  | '--crm-ui-kit-callout-icon-color';

/**
 * Keys that a consumer theme may leave out: the component falls back to the
 * value of the kit themes.
 */
type CalloutOptionalKey =
  | '--crm-ui-kit-callout-font'
  | '--crm-ui-kit-callout-font-size'
  | '--crm-ui-kit-callout-line-height'
  | '--crm-ui-kit-callout-close-icon-color';

export type CalloutThemeType = {
  Icon: FC<React.SVGProps<SVGSVGElement>>;
} & {
  [K in CalloutKey]: string;
} & {
  [K in CalloutOptionalKey]?: string;
};

/**
 * Color of the close icon in the kit themes.
 */
const CLOSE_ICON_DEFAULT_COLOR =
  'var(--crm-ui-kit-palette-text-secondary-dark)';

const CalloutBaseValues: Omit<
  CalloutThemeType,
  'Icon' | '--crm-ui-kit-callout-background-color'
> = {
  '--crm-ui-kit-callout-padding': '12px',
  '--crm-ui-kit-callout-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-callout-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-callout-font-size': 'var(--crm-ui-kit-base-font-size)',
  /**
   * 20px for the text of 15px. In pixels the lines of a larger text would
   * overlap.
   */
  '--crm-ui-kit-callout-line-height': '1.3334',
  '--crm-ui-kit-callout-icon-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-callout-close-icon-color': CLOSE_ICON_DEFAULT_COLOR,
};

export const CalloutInfoTheme: CalloutThemeType = {
  ...CalloutBaseValues,
  'Icon': InfoIcon,
  '--crm-ui-kit-callout-background-color':
    'var(--crm-ui-kit-palette-callout-info-background-color)',
};

export const CalloutSuccessTheme: CalloutThemeType = {
  ...CalloutBaseValues,
  'Icon': SuccessIcon,
  '--crm-ui-kit-callout-background-color':
    'var(--crm-ui-kit-palette-callout-success-background-color)',
};

export const CalloutWarningTheme: CalloutThemeType = {
  ...CalloutBaseValues,
  'Icon': WarningIcon,
  '--crm-ui-kit-callout-background-color':
    'var(--crm-ui-kit-palette-callout-warning-background-color)',
};

export const CalloutErrorTheme: CalloutThemeType = {
  ...CalloutBaseValues,
  'Icon': ErrorIcon,
  '--crm-ui-kit-callout-background-color':
    'var(--crm-ui-kit-palette-callout-error-background-color)',
};

/**
 * Color of the close icon. A consumer theme made without the key gets the
 * color of the kit themes.
 */
const CLOSE_ICON_COLOR = `var(--crm-ui-kit-callout-close-icon-color, ${CLOSE_ICON_DEFAULT_COLOR})`;

/**
 * Theme of the close button. The icon takes the button color in every state.
 */
export const CalloutCloseButtonTheme: ButtonThemeType = {
  ...ButtonIconSmallGhostTheme,
  '--crm-ui-kit-button-color': CLOSE_ICON_COLOR,
  '--crm-ui-kit-button-hover-color': CLOSE_ICON_COLOR,
  '--crm-ui-kit-button-disabled-color': CLOSE_ICON_COLOR,
};
