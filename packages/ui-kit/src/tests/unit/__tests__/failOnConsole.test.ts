/* eslint-disable no-console, no-restricted-syntax -- the console is under test */
import { failOnUnexpectedCalls } from '../failOnConsole';

const METHODS = ['error', 'warn'] as const;

describe('failOnConsole', () => {
  it.each(METHODS)('should fail a test that calls console.%s', (method) => {
    console[method]('unexpected %s', 'message');

    expect(failOnUnexpectedCalls).toThrow(
      `console.${method}: unexpected message`
    );
  });

  it('should report a call once', () => {
    console.error('unexpected message');

    expect(failOnUnexpectedCalls).toThrow();
    expect(failOnUnexpectedCalls).not.toThrow();
  });

  it('should allow a call that the test mocks', () => {
    /** The mock is the subject of the test and stays for the next one. */
    jest.spyOn(console, 'error').mockImplementation();

    console.error('expected message');

    expect(failOnUnexpectedCalls).not.toThrow();
  });

  it('should drop the mock left by the previous test', () => {
    console.error('unexpected message');

    expect(failOnUnexpectedCalls).toThrow();
  });
});
