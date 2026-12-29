import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  transform: {
    '.+\\.(css)$': 'jest-css-modules-transform',
    '^.+\\.(t|j)sx?$': '@swc/jest',
    '^.+\\.svg$': 'jest-transformer-svg',
  },
  clearMocks: true,
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/tests/unit/failOnConsole.ts'],
  coverageDirectory: 'coverage',
  testMatch: ['<rootDir>/src/**/*.test.(ts|tsx)'],
  testPathIgnorePatterns: ['<rootDir>/src/.*\\.e2e\\.test\\.(ts|tsx)$'],
  transformIgnorePatterns: ['<rootDir>/node_modules/!(nanoid)'],
  moduleNameMapper: {
    /**
     * The sources of `page-layers` import each other with `.js`.
     */
    '^(\\.{1,2}/.*)\\.js$': '$1',
    '^@ui-kit/(.*)$': '<rootDir>/src/$1',
    '^@ui-kit$': '<rootDir>/src/index.ts',
    '^@kommo-crm/page-layers/(.*)$': '<rootDir>/../page-layers/src/$1',
    '^@storybook-utils/(.*)$': '<rootDir>/../storybook/storybook/$1',
  },
};

export default config;
