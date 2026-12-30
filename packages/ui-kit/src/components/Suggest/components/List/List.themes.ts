import {
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
} from '@ui-kit/components/ScrollArea';

type SuggestListThemeKey =
  | '--crm-ui-kit-suggest-list-offset'
  | '--crm-ui-kit-suggest-list-max-height'
  | '--crm-ui-kit-suggest-list-border-width'
  | '--crm-ui-kit-suggest-list-border-color'
  | '--crm-ui-kit-suggest-list-border-radius'
  | '--crm-ui-kit-suggest-list-background-color'
  | '--crm-ui-kit-suggest-list-box-shadow'
  | '--crm-ui-kit-suggest-list-z-index';

export type SuggestListThemeType = {
  [K in SuggestListThemeKey]: string;
};

export const SuggestListTheme: SuggestListThemeType = {
  '--crm-ui-kit-suggest-list-offset': '2px',
  '--crm-ui-kit-suggest-list-max-height': '298px',
  '--crm-ui-kit-suggest-list-border-width': '1px',
  '--crm-ui-kit-suggest-list-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-suggest-list-border-radius': '4px',
  '--crm-ui-kit-suggest-list-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-suggest-list-box-shadow': '0 14px 24px 1px rgba(0, 0, 0, 0.1)',
  '--crm-ui-kit-suggest-list-z-index': '1000',
};

/**
 * The list clips the corners of the track: a radius of its own would leave
 * gaps between the track and the border of the list.
 */
export const SuggestScrollAreaTheme: ScrollAreaThemeType = {
  ...ScrollAreaSurfaceTheme,
  '--crm-ui-kit-scroll-area-track-border-radius': '0px',
};
