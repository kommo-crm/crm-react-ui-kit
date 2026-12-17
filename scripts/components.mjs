import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const PACKAGE_DIR = resolve('packages/ui-kit');
export const COMPONENTS_DIR = join(PACKAGE_DIR, 'src/components');

/** Components used only inside the library. */
export const INTERNAL_COMPONENTS = [
  'BaseInput',
  'DropdownList',
  'SelectButton',
  'VisuallyHiddenInput',
];

export const getComponentNames = () =>
  readdirSync(COMPONENTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
