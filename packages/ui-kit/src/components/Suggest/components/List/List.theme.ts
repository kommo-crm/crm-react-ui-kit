import {
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
} from '@ui-kit/components/ScrollArea';

/**
 * The list clips the corners of the track: a radius of its own would leave
 * gaps between the track and the border of the list.
 */
export const SuggestScrollAreaTheme: ScrollAreaThemeType = {
  ...ScrollAreaSurfaceTheme,
  '--crm-ui-kit-scroll-area-track-border-radius': '0px',
};
