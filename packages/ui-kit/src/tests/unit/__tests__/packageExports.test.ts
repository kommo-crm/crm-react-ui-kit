import { existsSync, readdirSync } from 'fs';
import { join } from 'path';

import manifest from '../../../../package.json';

const COMPONENTS_DIR = join(__dirname, '../../../components');
const INTERNAL = [
  'BaseInput',
  'DropdownList',
  'SelectButton',
  'VisuallyHiddenInput',
];

const components = readdirSync(COMPONENTS_DIR).filter(
  (name) => !INTERNAL.includes(name)
);

/**
 * `Label` has no stylesheet entry in `exports`: `ContextMenu` has a CSS module
 * with the same name, so the build emits `Label.css` and `Label2.css`.
 */
const componentsWithStyles = components.filter(
  (name) =>
    name !== 'Label' &&
    existsSync(join(COMPONENTS_DIR, name, `${name}.module.css`))
);

describe('package.json', () => {
  it.each(components)('should export %s', (name) => {
    expect(manifest.exports).toHaveProperty(
      [`./${name}`],
      `./dist/components/${name}/index.js`
    );
    expect(manifest.typesVersions['*']).toHaveProperty(
      [name],
      [`./dist/components/${name}/index.d.ts`]
    );
  });

  it.each(componentsWithStyles)('should export the styles of %s', (name) => {
    expect(manifest.exports).toHaveProperty(
      [`./assets/${name}.css`],
      `./dist/assets/${name}.css`
    );
  });
});
