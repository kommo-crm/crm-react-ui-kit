import { useRef, useState } from 'react';

interface ControllableStateOptions<Value> {
  /**
   * Value of the consumer; undefined on mount – the component keeps its own.
   */
  value: Value | undefined;
  /**
   * Initial value of the uncontrolled component.
   */
  defaultValue: Value;
  /**
   * Value of a controlled component that gets `undefined` later.
   */
  emptyValue: Value;
  /**
   * Callback on a change that the component makes.
   */
  onChange?: (value: Value) => void;
}

/**
 * Stores a value that the consumer controls or not. The mode is chosen
 * on mount. `change` calls `onChange`, `setOwnValue` changes the value
 * of the uncontrolled component without a call.
 */
export const useControllableState = <Value>(
  options: ControllableStateOptions<Value>
) => {
  const { value, defaultValue, emptyValue, onChange } = options;

  const { current: isControlled } = useRef(value !== undefined);
  const [ownValue, setOwnValue] = useState(defaultValue);

  const change = (nextValue: Value) => {
    if (!isControlled) {
      setOwnValue(nextValue);
    }

    onChange?.(nextValue);
  };

  return {
    value: isControlled ? (value ?? emptyValue) : ownValue,
    isControlled,
    change,
    setOwnValue,
  };
};
