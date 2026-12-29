import React, {
  forwardRef,
  type ElementType,
  type ForwardRefExoticComponent,
} from 'react';

/**
 * As in React, an explicit `undefined` falls back to the default too.
 */
const applyDefaults = (props: object, defaultProps: object) => {
  const result: Record<string, unknown> = { ...props };

  Object.entries(defaultProps).forEach(([key, value]) => {
    if (result[key] === undefined) {
      result[key] = value;
    }
  });

  return result;
};

/**
 * Re-exports a part of another compound component under its own `displayName`
 * and, if needed, with other defaults.
 *
 * `ConfirmModal.Close` works exactly as `Modal.Close`, but React DevTools and
 * warnings call it by the name the consumer wrote.
 */
export const createPartAlias = <Props,>(
  Part: ForwardRefExoticComponent<Props>,
  displayName: string,
  defaultProps: Partial<Props> = {}
) => {
  const Component: ElementType = Part;

  const PartAlias = forwardRef<unknown, object>((props, ref) => {
    return <Component {...applyDefaults(props, defaultProps)} ref={ref} />;
  });

  PartAlias.displayName = displayName;

  return PartAlias as ForwardRefExoticComponent<Props>;
};
