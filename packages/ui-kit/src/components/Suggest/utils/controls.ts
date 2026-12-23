const CONTROLS = 'a[href], button, input, select, textarea, [tabindex]';

/**
 * Returns the control inside an element that a press on the target focuses;
 * null – the press is not on a control.
 */
export const findControl = (target: EventTarget | null, root: Element) => {
  const control =
    target instanceof Element ? target.closest<HTMLElement>(CONTROLS) : null;

  return control && control !== root && root.contains(control) ? control : null;
};

/**
 * Returns the controls of the panel that Tab stops at.
 */
export const getTabStops = (panel: HTMLElement) =>
  Array.from(panel.querySelectorAll<HTMLElement>(CONTROLS)).filter(
    (control) => control.tabIndex >= 0 && !control.matches(':disabled')
  );
