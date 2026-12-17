import { format } from 'util';

import { cleanup } from '@testing-library/react';

const unexpectedCalls: string[] = [];

/**
 * Records the call instead of throwing: React catches an error thrown while
 * it logs, so the test could still pass.
 */
const recordCall =
  (method: string) =>
  (...args: unknown[]) => {
    const { stack = '' } = new Error();
    const callSite = stack.split('\n').slice(2, 8).join('\n');

    unexpectedCalls.push(`${method}: ${format(...args)}\n${callSite}`);
  };

const guardConsole = () => {
  Object.assign(console, {
    error: recordCall('console.error'),
    warn: recordCall('console.warn'),
  });
};

/** Throws when the code logged something the test did not expect. */
export const failOnUnexpectedCalls = () => {
  const calls = unexpectedCalls.splice(0);

  if (calls.length > 0) {
    throw new Error(
      [
        'Unexpected console output. Fix its cause, or mock the method in the',
        'test with jest.spyOn(console, …) and say why the output is expected.',
        '',
        ...calls,
      ].join('\n')
    );
  }
};

guardConsole();

/** A spy left over from the previous test must not silence the next one. */
beforeEach(guardConsole);

afterEach(() => {
  /** Unmounting can log too, so it happens before the check. */
  cleanup();
  failOnUnexpectedCalls();
});

afterAll(failOnUnexpectedCalls);
