import { type ComponentPropsWithoutRef, ReactNode } from 'react';

/**
 * Props of `Select.Footer`. `ref`, `className` and the rest of the props go
 * to the footer element.
 *
 * The `--crm-ui-kit-list-max-height` limit of the list theme counts the
 * options and footer together.
 */
export type FooterProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  /**
   * Content under the options, e.g. a form for a custom value. It scrolls
   * with the options. Arrow navigation only visits options.
   * Clicks inside it, including its popups, keep the list open.
   */
  children?: ReactNode;
  /**
   * Custom CSS class of the footer element.
   */
  className?: string;
};
