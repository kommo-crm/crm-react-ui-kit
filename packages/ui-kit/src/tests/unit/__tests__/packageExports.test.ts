import { existsSync, readdirSync } from 'fs';
import { basename, join } from 'path';

import manifest from '../../../../package.json';

const COMPONENTS_DIR = join(__dirname, '../../../components');
const INTERNAL = [
  'BaseInput',
  'DropdownList',
  'Search',
  'SelectButton',
  'VisuallyHiddenInput',
];

const components = readdirSync(COMPONENTS_DIR).filter(
  (name) => !INTERNAL.includes(name)
);

const cssModuleNames = readdirSync(COMPONENTS_DIR, { recursive: true })
  .map((path) => basename(String(path)))
  .filter((file) => file.endsWith('.module.css'));

/**
 * The build puts all CSS modules into one `assets` folder, so two modules with
 * the same name become `List.css` and `List2.css`. Such a component is left
 * out: the manifest does not tell which of the two files holds its styles.
 */
const componentsWithStyles = components.filter(
  (name) =>
    existsSync(join(COMPONENTS_DIR, name, `${name}.module.css`)) &&
    cssModuleNames.filter((file) => file === `${name}.module.css`).length === 1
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
