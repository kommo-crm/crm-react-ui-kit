import { BaseModalTheme } from '../../../BaseModal.themes';

import { getContainerTheme } from '..';

const PREFIX = '--crm-ui-kit-window-';

describe('getContainerTheme', () => {
  it('should refer to the keys of the window and keep the defaults of the others', () => {
    const theme = { [`${PREFIX}width`]: '500px' };

    expect(getContainerTheme(theme, PREFIX)).toEqual({
      ...BaseModalTheme,
      ...theme,
      '--crm-ui-kit-base-modal-width': `var(${PREFIX}width)`,
    });
  });

  it('should return the same object for the same theme', () => {
    const theme = { [`${PREFIX}width`]: '500px' };
    const containerTheme = getContainerTheme(theme, PREFIX);

    expect(getContainerTheme(theme, PREFIX)).toBe(containerTheme);
    expect(getContainerTheme({ ...theme }, PREFIX)).not.toBe(containerTheme);
  });
});
