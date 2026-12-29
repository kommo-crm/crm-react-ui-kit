import '@testing-library/jest-dom';

import {
  createElement,
  createRef,
  type ElementType,
  type JSXElementConstructor,
  type ReactNode,
} from 'react';
import { render } from '@testing-library/react';

interface ComponentContractOptions {
  /**
   * Component or a part of a compound component.
   */
  component: ElementType & { displayName?: string };
  /**
   * Expected `displayName`; `Root.Part` for a part of a compound component.
   */
  displayName: string;
  /**
   * Props that make a valid usage example.
   */
  props: object;
  /**
   * Parent that the part needs to render, for example its `Root`.
   */
  wrapper?: JSXElementConstructor<{ children: ReactNode }>;
}

/**
 * Checks where `ref`, `className` and the rest props of the component land.
 */
export const itFollowsComponentContract = ({
  component,
  displayName,
  props,
  wrapper,
}: ComponentContractOptions) => {
  it(`should pass ref, className and rest props to ${displayName}`, () => {
    const ref = createRef<HTMLElement>();
    const customProps = { 'className': 'custom', 'data-custom': '', ref };

    render(createElement(component, { ...props, ...customProps }), { wrapper });

    const styledNode = document.querySelector('.custom');

    expect(component.displayName).toBe(displayName);
    expect([...document.querySelectorAll('[data-custom]')]).toEqual([
      ref.current,
    ]);
    expect(styledNode).toContainElement(ref.current);
    /**
     * Own classes of the component are still there.
     */
    expect(styledNode?.classList.length).toBeGreaterThan(1);
    /**
     * The theme becomes a class and does not reach the DOM.
     */
    expect(document.querySelector('[theme]')).toBeNull();
  });
};
