/* eslint-disable no-console, no-restricted-syntax -- the console is under test */

type Hook = () => void;

const HOOKS = ['beforeEach', 'afterEach', 'afterAll'] as const;
const METHODS = ['error', 'warn'] as const;

const mockCleanup = jest.fn();

/** Loads the guard with its own hooks, so that a test can run them itself. */
const loadGuard = () => {
  const hooks = { beforeEach: [], afterEach: [], afterAll: [] } as Record<
    (typeof HOOKS)[number],
    Hook[]
  >;

  jest.doMock('@testing-library/react', () => ({ cleanup: mockCleanup }));

  const spies = HOOKS.map((name) =>
    jest
      .spyOn(global, name)
      .mockImplementation((hook) => hooks[name].push(hook as Hook))
  );

  jest.isolateModules(() => {
    jest.requireActual('../failOnConsole');
  });

  spies.forEach((spy) => spy.mockRestore());

  return (name: (typeof HOOKS)[number]) => () =>
    hooks[name].forEach((hook) => hook());
};

describe('failOnConsole', () => {
  beforeEach(() => {
    mockCleanup.mockReset();
  });

  it.each(METHODS)('should fail a test that calls console.%s', (method) => {
    const getHook = loadGuard();

    console[method]('unexpected %s', 'message');

    expect(getHook('afterEach')).toThrow(
      `console.${method}: unexpected message`
    );
  });

  it('should fail a test that logs when it unmounts', () => {
    const getHook = loadGuard();

    mockCleanup.mockImplementation(() => console.error('unmounted'));

    expect(getHook('afterEach')).toThrow('console.error: unmounted');
  });

  it('should fail a file that logs after its last test', () => {
    const getHook = loadGuard();

    console.error('unexpected message');

    expect(getHook('afterAll')).toThrow('console.error: unexpected message');
  });

  it('should report a call once', () => {
    const getHook = loadGuard();

    console.error('unexpected message');

    expect(getHook('afterEach')).toThrow();
    expect(getHook('afterEach')).not.toThrow();
  });

  it('should allow a mocked call in the test that mocks it', () => {
    const getHook = loadGuard();

    jest.spyOn(console, 'error').mockImplementation();
    console.error('expected message');

    expect(getHook('afterEach')).not.toThrow();

    getHook('beforeEach')();
    console.error('unexpected message');

    expect(getHook('afterEach')).toThrow('console.error: unexpected message');
  });
});
