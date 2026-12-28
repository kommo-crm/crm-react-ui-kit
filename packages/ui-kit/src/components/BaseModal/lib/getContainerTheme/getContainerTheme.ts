import {
  BaseModalTheme,
  type BaseModalThemeType,
} from '../../BaseModal.themes';

const BASE_MODAL_PREFIX = '--crm-ui-kit-base-modal-';

/**
 * The result is kept for every theme: a new object would create a new class.
 */
const containerThemes = new WeakMap<object, BaseModalThemeType>();

/**
 * Theme for `BaseModal.Root` inside of a window with its own prefix of keys:
 * the keys of the window and the ones of BaseModal that refer to them. A key
 * that the window doesn't have keeps the value of `BaseModalTheme`.
 */
export const getContainerTheme = (
  theme: object,
  prefix: string
): BaseModalThemeType => {
  const existingTheme = containerThemes.get(theme);

  if (existingTheme) {
    return existingTheme;
  }

  const references = Object.entries(BaseModalTheme).map(([key, value]) => {
    const windowKey = key.replace(BASE_MODAL_PREFIX, prefix);

    return [key, windowKey in theme ? `var(${windowKey})` : value];
  });

  const containerTheme = { ...theme, ...Object.fromEntries(references) };

  containerThemes.set(theme, containerTheme);

  return containerTheme;
};
