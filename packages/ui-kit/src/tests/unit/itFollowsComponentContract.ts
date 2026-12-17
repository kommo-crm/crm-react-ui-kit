import {
  createElement,
  createRef,
  type ComponentType,
  type ForwardRefExoticComponent,
  type PropsWithChildren,
  type RefAttributes,
} from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';

interface HandlerContract<TElement extends Element> {
  /** Name of the handler prop, for example `onChange`. */
  name: string;
  /** Performs the user action that must call the handler once. */
  trigger: (element: TElement) => Promise<void>;
}

interface ComponentContractOptions<TElement extends Element, TProps> {
  /** Component or a part of a compound component. */
  component: ForwardRefExoticComponent<TProps & RefAttributes<TElement>>;
  /** Expected `displayName`; `Root.Part` for a part of a compound component. */
  displayName: string;
  /** Props that make a valid and accessible usage example. */
  props: NoInfer<TProps>;
  /** Consumer handler to check; `onClick` called by a click by default. */
  handler?: HandlerContract<TElement>;
  /** Parent that the part needs to render, for example its `Root`. */
  wrapper?: ComponentType<PropsWithChildren>;
  /** Set when `className` goes to a wrapper of the ref node, not to the node. */
  isClassNameOnWrapper?: boolean;
}

const CONTRACT_CLASS_NAME = 'contract-class';

/** `useThemeClassName` starts every class with it. */
const THEMED_NODE = '[class*="crm-ui-kit-theme-"]';

const PASSED_ATTRIBUTES = {
  'id': 'contract-id',
  'data-contract': 'contract-data',
  'aria-label': 'contract-label',
};

const getViolations = async (container: Element) => {
  const { violations } = await axe.run(container, {
    rules: {
      /** jsdom does not compute colours. */
      'color-contrast': { enabled: false },
      /** A single component is not expected to be inside a landmark. */
      'region': { enabled: false },
    },
  });

  return violations.map(
    ({ id, help, nodes }) =>
      `${id}: ${help}\n${nodes.map((node) => node.html).join('\n')}`
  );
};

/**
 * Declares the tests every public component passes: where `ref`, `className`
 * and the rest props land, `displayName`, the theme, the consumer handler,
 * accessibility.
 */
export const itFollowsComponentContract = <
  TElement extends HTMLElement | SVGElement,
  TProps,
>({
  component,
  displayName,
  props,
  handler = {
    name: 'onClick',
    trigger: (element) => userEvent.click(element),
  },
  wrapper,
  isClassNameOnWrapper = false,
}: ComponentContractOptions<TElement, TProps>) => {
  const renderComponent = (initialProps: Record<string, unknown> = {}) => {
    const ref = createRef<TElement>();
    const getUi = (extraProps: Record<string, unknown>) =>
      createElement(component, { ...props, ...extraProps, ref });

    const { rerender } = render(getUi(initialProps), { wrapper });

    if (!ref.current) {
      throw new Error(`${displayName} does not forward ref to a DOM node`);
    }

    return {
      element: ref.current,
      setProps: (extraProps: Record<string, unknown>) =>
        rerender(getUi(extraProps)),
    };
  };

  describe(`${displayName} contract`, () => {
    it('should set displayName', () => {
      expect(component.displayName).toBe(displayName);
    });

    it('should forward ref to a DOM node', () => {
      expect(renderComponent().element).toBeInstanceOf(Element);
    });

    it(`should add className to the ${isClassNameOnWrapper ? 'wrapper' : 'ref node'} and keep its own classes`, () => {
      const { element, setProps } = renderComponent({
        className: CONTRACT_CLASS_NAME,
      });
      const styledNodes = [
        ...document.querySelectorAll(`.${CONTRACT_CLASS_NAME}`),
      ];
      const [styledNode] = styledNodes;

      expect(styledNodes).toHaveLength(1);
      expect(styledNode.contains(element)).toBe(true);
      expect(styledNode !== element).toBe(isClassNameOnWrapper);

      const ownClasses = [...styledNode.classList].filter(
        (className) => className !== CONTRACT_CLASS_NAME
      );

      setProps({ className: undefined });

      expect([...styledNode.classList].sort()).toEqual(ownClasses.sort());
    });

    if ('theme' in Object(props)) {
      it('should bring the theme variables to the ref node', () => {
        expect(renderComponent().element.closest(THEMED_NODE)).not.toBeNull();
      });
    }

    it.each(Object.entries(PASSED_ATTRIBUTES))(
      'should pass %s only to the ref node',
      (name, value) => {
        const { element } = renderComponent(PASSED_ATTRIBUTES);

        expect([...document.querySelectorAll(`[${name}="${value}"]`)]).toEqual([
          element,
        ]);
      }
    );

    it(`should call the consumer ${handler.name} once`, async () => {
      const handleEvent = jest.fn();
      const { element } = renderComponent({ [handler.name]: handleEvent });

      await handler.trigger(element);

      expect(handleEvent).toHaveBeenCalledTimes(1);
    });

    it('should have no accessibility violations', async () => {
      renderComponent();

      expect(await getViolations(document.body)).toEqual([]);
    });
  });
};
