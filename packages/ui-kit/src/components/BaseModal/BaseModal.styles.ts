import s from './BaseModal.module.css';

/**
 * Imported by the parts instead of the CSS module itself, so the build emits
 * one stylesheet named after the component: `assets/BaseModal.css`.
 */
export const styles = {
  overlay: s.overlay,
  scroll_area: s.scroll_area,
  dialog: s.dialog,
  loader: s.loader,
  close_cross_button: s.close_cross_button,
  icon: s.icon,
};
