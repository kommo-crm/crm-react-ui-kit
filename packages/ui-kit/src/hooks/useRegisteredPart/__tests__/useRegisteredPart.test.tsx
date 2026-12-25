import { renderHook } from '@testing-library/react';

import { useRegisteredPart } from '..';

describe('useRegisteredPart', () => {
  it('should report the value on mount and undefined on unmount', () => {
    const onChange = jest.fn();

    const { unmount } = renderHook(() => useRegisteredPart('left', onChange));

    expect(onChange.mock.calls).toEqual([['left']]);

    unmount();

    expect(onChange.mock.calls).toEqual([['left'], [undefined]]);
  });

  it('should report a new value and stay silent when nothing changes', () => {
    const onChange = jest.fn();

    const { rerender } = renderHook(
      ({ value }) => useRegisteredPart(value, onChange),
      { initialProps: { value: 'left' } }
    );

    rerender({ value: 'left' });

    expect(onChange).toHaveBeenCalledTimes(1);

    rerender({ value: 'right' });

    expect(onChange).toHaveBeenLastCalledWith('right');
  });
});
