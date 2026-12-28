import { ROW_CHECKBOX_CLASS } from '../components/Checkbox';

/**
 * Elements of the consumer inside a row that take their own clicks
 * and keys.
 */
const CONTROL_SELECTOR =
  'a[href], button, input, select, textarea, [contenteditable=""], [contenteditable="true"], [tabindex]';

/**
 * Checks whether an event comes from a field or a button of the consumer
 * inside the row, not from the row or its own checkbox.
 */
export const isNestedControl = (target: EventTarget, row: HTMLElement) => {
  if (!(target instanceof Element)) {
    return false;
  }

  const control = target.closest(CONTROL_SELECTOR);

  return (
    control !== null &&
    control !== row &&
    row.contains(control) &&
    control.closest(`.${ROW_CHECKBOX_CLASS}`) === null
  );
};
