import s from './Modal.module.css';

/**
 * Imported by the parts instead of the CSS module itself, so the build emits
 * one stylesheet named after the component: `assets/Modal.css`.
 */
export const styles = {
  dialog: s.dialog,
  dialog_with_aside: s.dialog_with_aside,
  header: s.header,
  header_with_close_cross_button: s.header_with_close_cross_button,
  title: s.title,
  header_actions: s.header_actions,
  subheading: s.subheading,
  description: s.description,
  content: s.content,
  aside: s.aside,
  footer: s.footer,
  footer_actions: s.footer_actions,
};
