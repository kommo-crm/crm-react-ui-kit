import { type ComponentPropsWithoutRef, ReactNode } from 'react';

/**
 * Props of `Select.Footer`. `ref`, `className` and the rest of the props go
 * to the footer element.
 *
 * The `--crm-ui-kit-list-max-height` limit of the list theme counts the
 * footer too: a footer taller than the limit minus one option leaves less
 * than one option in view. Raise the limit in the theme for such a footer.
 */
export type FooterProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  /**
   * Content under the options, e.g. a form for a custom value. It does not
   * scroll with the options, and the keyboard of the options skips it.
   * Clicks inside it, including its popups, keep the list open.
   */
  children?: ReactNode;
  /**
   * Custom CSS class of the footer element.
   */
  className?: string;
};
