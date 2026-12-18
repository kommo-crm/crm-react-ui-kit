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
  (name) => !INTERNAL.includes(name) && name !== 'Label'
);

describe('package.json', () => {
  it.each(components)('should export %s', (name) => {
    const hasStyles = existsSync(
      join(COMPONENTS_DIR, name, `${name}.module.css`)
    );

    expect(manifest.exports).toHaveProperty(
      [`./${name}`],
      `./dist/components/${name}/index.js`
    );
    expect(manifest.typesVersions['*']).toHaveProperty(
      [name],
      [`./dist/components/${name}/index.d.ts`]
    );

    if (hasStyles) {
      expect(manifest.exports).toHaveProperty(
        [`./assets/${name}.css`],
        `./dist/assets/${name}.css`
      );
    }
  });
});
