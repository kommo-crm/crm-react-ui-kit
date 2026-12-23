const TAB_STOPS =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Returns the controls of the panel that Tab stops at.
 */
export const getTabStops = (panel: HTMLElement) =>
  Array.from(panel.querySelectorAll<HTMLElement>(TAB_STOPS)).filter(
    (control) => control.tabIndex >= 0 && !control.matches(':disabled')
  );
