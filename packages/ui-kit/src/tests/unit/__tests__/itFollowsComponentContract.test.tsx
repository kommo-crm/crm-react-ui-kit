import { format } from 'util';

import React, {
  forwardRef,
  useImperativeHandle,
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  type ReactElement,
} from 'react';
import { cleanup } from '@testing-library/react';

import { useThemeClassName } from '@ui-kit/hooks';

import { itFollowsComponentContract } from '../itFollowsComponentContract';

interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  theme: Record<`--crm-ui-kit-${string}`, string>;
}

type ButtonRender = (
  props: ButtonProps,
  ref: ForwardedRef<HTMLButtonElement>
) => ReactElement;

type TestCallback = (...args: unknown[]) => unknown;

const THEME = { '--crm-ui-kit-button-color': 'red' };

const useClassName = ({ theme, className = '' }: ButtonProps) =>
  `own ${useThemeClassName(theme)} ${className}`;

const ValidButton: ButtonRender = ({ theme, className, ...rest }, ref) => (
  <button
    {...rest}
    className={useClassName({ theme, className })}
    ref={ref}
    type="button"
  />
);

const Button = forwardRef(ValidButton);

Button.displayName = 'Button';

const ButtonWithoutNodeRef: ButtonRender = (props, ref) => {
  useImperativeHandle(ref, () => ({}) as HTMLButtonElement);

  return <Button {...props} />;
};

const ButtonWithoutOwnClass: ButtonRender = (
  { theme, className, ...rest },
  ref
) => {
  const ownClassName = useClassName({ theme });

  return (
    <button
      {...rest}
      className={className ?? ownClassName}
      ref={ref}
      type="button"
    />
  );
};

const ButtonWithoutTheme: ButtonRender = ({ theme: _, ...rest }, ref) => (
  <button {...rest} ref={ref} type="button" />
);

const ButtonWithIdOnWrapper: ButtonRender = ({ id, ...rest }, ref) => (
  <div id={id}>
    <Button {...rest} ref={ref} />
  </div>
);

const ButtonWithReplacedHandler: ButtonRender = (props, ref) => {
  const handleClick = () => undefined;

  return <Button {...props} onClick={handleClick} ref={ref} />;
};

const ButtonWithoutText: ButtonRender = ({ children: _, ...rest }, ref) => (
  <Button {...rest} ref={ref} />
);

const ButtonWithClassOnWrapper: ButtonRender = (
  { theme, className, ...rest },
  ref
) => (
  <div className={useClassName({ theme, className })}>
    <button {...rest} ref={ref} type="button" />
  </div>
);

/** Runs the contract inside a test and returns the names of failed checks. */
const getFailedChecks = async (
  renderButton: ButtonRender,
  { displayName = 'Button', isClassNameOnWrapper = false } = {}
) => {
  const checks: [string, TestCallback][] = [];

  const addCheck = (name: string, check: TestCallback) => {
    checks.push([name, check]);
  };

  const describeSpy = jest
    .spyOn(global, 'describe')
    .mockImplementation((_name, callback) => callback());
  const itSpy = jest
    .spyOn(global, 'it')
    .mockImplementation((name, check) =>
      addCheck(String(name), check as TestCallback)
    );

  Object.assign(itSpy, {
    each: (rows: unknown[][]) => (name: string, check: TestCallback) =>
      rows.forEach((row) =>
        addCheck(format(name, row[0]), () => check(...row))
      ),
  });

  const component = forwardRef(renderButton);

  component.displayName = displayName;

  itFollowsComponentContract({
    component,
    displayName: 'Button',
    props: { theme: THEME, children: 'Button' },
    isClassNameOnWrapper,
  });

  describeSpy.mockRestore();
  itSpy.mockRestore();

  const failedChecks: string[] = [];

  for (const [name, check] of checks) {
    try {
      await check();
    } catch {
      failedChecks.push(name);
    }

    cleanup();
  }

  return failedChecks;
};

describe('itFollowsComponentContract', () => {
  it('should pass a component that follows the contract', async () => {
    expect(await getFailedChecks(ValidButton)).toEqual([]);
  });

  it('should fail a component with another displayName', async () => {
    expect(
      await getFailedChecks(ValidButton, { displayName: 'Other' })
    ).toEqual(['should set displayName']);
  });

  it('should fail a component whose ref is not a DOM node', async () => {
    expect(await getFailedChecks(ButtonWithoutNodeRef)).toContain(
      'should forward ref to a DOM node'
    );
  });

  it.each([
    [
      'should add className to the ref node and keep its own classes',
      ButtonWithoutOwnClass,
    ],
    ['should bring the theme variables to the ref node', ButtonWithoutTheme],
    ['should pass id only to the ref node', ButtonWithIdOnWrapper],
    ['should call the consumer onClick once', ButtonWithReplacedHandler],
    ['should have no accessibility violations', ButtonWithoutText],
  ])('should fail only "%s"', async (check, renderButton) => {
    expect(await getFailedChecks(renderButton)).toEqual([check]);
  });

  it('should pass className on the wrapper only when the option says so', async () => {
    const isClassNameOnWrapper = true;

    expect(
      await getFailedChecks(ButtonWithClassOnWrapper, { isClassNameOnWrapper })
    ).toEqual([]);
    expect(await getFailedChecks(ButtonWithClassOnWrapper)).toEqual([
      'should add className to the ref node and keep its own classes',
    ]);
    expect(
      await getFailedChecks(ValidButton, { isClassNameOnWrapper })
    ).toEqual(['should add className to the wrapper and keep its own classes']);
  });
});
