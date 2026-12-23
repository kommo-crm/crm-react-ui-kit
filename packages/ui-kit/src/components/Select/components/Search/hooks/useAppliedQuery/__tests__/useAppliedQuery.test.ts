import { act, renderHook } from '@testing-library/react';

import { useAppliedQuery } from '../useAppliedQuery';

const SEARCH_DELAY = 300;

const setup = (
  initialQuery = '',
  { delay }: { delay?: number } = { delay: SEARCH_DELAY }
) => {
  const handleSearch = jest.fn();
  const hook = renderHook(
    ({ query }) => useAppliedQuery({ query, onSearch: handleSearch, delay }),
    { initialProps: { query: initialQuery } }
  );

  return { ...hook, handleSearch };
};

describe('useAppliedQuery', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should wait the delay after the last change before applying a query', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'e' });
    act(() => jest.advanceTimersByTime(100));
    rerender({ query: 'eu' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY - 1));

    expect(result.current.appliedQuery).toBe('');
    expect(handleSearch).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(1));

    expect(result.current.appliedQuery).toBe('eu');
    expect(handleSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch).toHaveBeenCalledWith('eu');
  });

  it.each([undefined, 0])(
    'should apply each change of a query at once with the delay %p',
    (delay) => {
      const { result, rerender, handleSearch } = setup('', { delay });

      rerender({ query: 'e' });
      rerender({ query: 'eu' });

      expect(result.current.appliedQuery).toBe('eu');
      expect(handleSearch.mock.calls).toEqual([['e'], ['eu']]);
    }
  );

  it('should apply the query trimmed', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: '  eur ' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));

    expect(result.current.appliedQuery).toBe('eur');
    expect(handleSearch).toHaveBeenCalledWith('eur');
  });

  it('should apply an empty query at once', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'eur' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));
    rerender({ query: '' });

    expect(result.current.appliedQuery).toBe('');
    expect(handleSearch).toHaveBeenLastCalledWith('');
  });

  it('should treat a query of spaces as an empty query', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'eur' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));
    rerender({ query: '   ' });

    expect(result.current.appliedQuery).toBe('');
    expect(handleSearch).toHaveBeenLastCalledWith('');
  });

  it('should not call onSearch when the trimmed query stays the same', () => {
    const { rerender, handleSearch } = setup();

    rerender({ query: 'eur' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));
    rerender({ query: 'eur ' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));

    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('should drop a pending query when the field returns to the applied one', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'eur' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));
    rerender({ query: 'euro' });
    act(() => jest.advanceTimersByTime(100));
    rerender({ query: 'eur' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));

    expect(result.current.appliedQuery).toBe('eur');
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('should notify the consumer immediately when a pending query is cleared', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'eur' });
    act(() => jest.advanceTimersByTime(100));
    rerender({ query: '' });
    expect(handleSearch.mock.calls).toEqual([['']]);
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));

    expect(result.current.appliedQuery).toBe('');
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('should apply a pending query at once on applyPending and report it', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'eur' });

    let hadPending = false;

    act(() => {
      hadPending = result.current.applyPending();
    });

    expect(hadPending).toBe(true);
    expect(result.current.appliedQuery).toBe('eur');
    expect(handleSearch).toHaveBeenCalledTimes(1);

    act(() => jest.advanceTimersByTime(SEARCH_DELAY));

    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('should report no pending query on applyPending when the query is applied', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'eur' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));

    let hadPending = true;

    act(() => {
      hadPending = result.current.applyPending();
    });

    expect(hadPending).toBe(false);
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it('should apply the empty query and cancel a pending one on reset', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'eur' });
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));
    rerender({ query: 'euro' });

    act(() => result.current.reset());
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));

    expect(result.current.appliedQuery).toBe('');
    expect(handleSearch.mock.calls).toEqual([['eur'], ['']]);
  });

  it('should call onSearch with an empty string on reset of a query that is not applied yet', () => {
    const { result, rerender, handleSearch } = setup();

    rerender({ query: 'eur' });
    act(() => result.current.reset());

    expect(handleSearch.mock.calls).toEqual([['']]);
  });

  it('should not call onSearch on reset of an empty query', () => {
    const { result, handleSearch } = setup();

    act(() => result.current.reset());

    expect(handleSearch).not.toHaveBeenCalled();
  });

  it('should stop the timer on unmount', () => {
    const { rerender, unmount, handleSearch } = setup();

    rerender({ query: 'eur' });
    unmount();
    act(() => jest.advanceTimersByTime(SEARCH_DELAY));

    expect(handleSearch).not.toHaveBeenCalled();
  });
});
