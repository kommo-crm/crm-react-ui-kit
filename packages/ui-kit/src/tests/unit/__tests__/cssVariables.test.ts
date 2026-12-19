import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const SRC = join(__dirname, '../../..');

/**
 * Known defects: a name leaves the list when its component is fixed.
 */
const KNOWN_UNDECLARED = [
  /**
   * `InlineInput.module.css`: the theme has `--crm-ui-kit-input-after-min-width`.
   */
  '--crm-ui-kit-inline-input-after-min-width',
  /**
   * `Input.module.css`: the theme declares the error border of each side only.
   */
  '--crm-ui-kit-input-error-border-color',
];

/**
 * Tests are left out: the names above in this file would count as declared.
 */
const source = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((path) => /\.(css|tsx?)$/.test(path) && !/\.test\.tsx?$/.test(path))
  .map((path) => readFileSync(join(SRC, path), 'utf8'))
  .join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '');

const findAll = (pattern: RegExp) =>
  Array.from(source.matchAll(pattern), ([, name]) => name);

describe('CSS variables', () => {
  it('should declare every variable that styles and themes read', () => {
    /**
     * Declared in CSS as `--name:` or in a theme as `'--name'`.
     */
    const declared = new Set(findAll(/(--crm-ui-kit-[\w-]+)(?:\s*:|')/g));
    const undeclared = findAll(/var\(\s*(--crm-ui-kit-[\w-]+)/g).filter(
      (name) => !declared.has(name)
    );

    expect([...new Set(undeclared)].sort()).toEqual(KNOWN_UNDECLARED);
  });
});
