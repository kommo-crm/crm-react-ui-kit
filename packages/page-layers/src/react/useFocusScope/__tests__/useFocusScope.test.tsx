import React, {
  type ReactNode,
  StrictMode,
  useLayoutEffect,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { addLayer, getLayers } from '../../../LayerStack';

import { type FocusScopeOptions, useFocusScope } from '..';

type UseFocusScope = typeof useFocusScope;

/**
 * The hook of another build of the package. React stays the same: hooks work
 * only with the copy that renders them.
 */
const loadHookCopy = (): UseFocusScope => {
  let copy: UseFocusScope | undefined;

  jest.isolateModules(() => {
    jest.doMock('react', () => React);
    copy = jest.requireActual<{ useFocusScope: UseFocusScope }>(
      '..'
    ).useFocusScope;
  });

  return copy as UseFocusScope;
};

interface ScopeProps extends FocusScopeOptions {
  name?: string;
  useHook?: UseFocusScope;
  children?: ReactNode;
}

const Scope = (props: ScopeProps) => {
  const {
    name = 'scope',
    useHook = useFocusScope,
    children,
    ...options
  } = props;

  const [node, setNode] = useState<HTMLDivElement | null>(null);

  const focusScopeProps = useHook(node, options);

  return (
    <div ref={setNode} data-testid={name} tabIndex={-1} {...focusScopeProps}>
      {children}
    </div>
  );
};

const Fields = () => (
  <>
    <button>first</button>
    <button>last</button>
  </>
);

/**
 * `autoFocus` moves the focus before any effect of the scope.
 */
const AutoFocusedField = () => (
  // eslint-disable-next-line jsx-a11y/no-autofocus
  <input aria-label="field" autoFocus />
);

const Page = ({ children }: { children?: ReactNode }) => (
  <>
    <button>opener</button>
    <button>other</button>
    {children}
  </>
);

const getButton = (name: string) => screen.getByRole('button', { name });
const getScope = (name = 'scope') => screen.getByTestId(name);
const waitForTimers = () => act(() => new Promise((r) => setTimeout(r)));

/**
 * The trap takes the focus back a microtask later.
 */
const focus = (element: HTMLElement) => act(async () => element.focus());
const blur = (element: HTMLElement) => act(() => element.blur());

const openFrom = async (openerName: string, scope: ReactNode) => {
  const result = render(<Page />);

  await focus(getButton(openerName));
  result.rerender(<Page>{scope}</Page>);

  return result;
};

describe('useFocusScope', () => {
  /**
   * An unmounted scope returns the focus on the next tick. Without the wait it
   * would do that in the next test.
   */
  afterEach(async () => {
    cleanup();
    await waitForTimers();
  });

  describe('on mount', () => {
    it('should focus the scope itself', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
        </Scope>
      );

      expect(getScope()).toHaveFocus();
    });

    it('should keep the focus set by autoFocus', async () => {
      await openFrom(
        'opener',
        <Scope>
          <AutoFocusedField />
        </Scope>
      );

      expect(screen.getByLabelText('field')).toHaveFocus();
    });
  });

  describe('trap', () => {
    it('should move the focus in a circle', async () => {
      const user = userEvent.setup();

      await openFrom(
        'opener',
        <Scope>
          <Fields />
        </Scope>
      );

      await user.tab({ shift: true });
      expect(getButton('last')).toHaveFocus();
      await user.tab();
      expect(getButton('first')).toHaveFocus();
      await user.tab({ shift: true });
      expect(getButton('last')).toHaveFocus();
    });

    it('should skip hidden and disabled elements at the edges', async () => {
      const user = userEvent.setup();

      await openFrom(
        'opener',
        <Scope>
          <button style={{ display: 'none' }}>hidden</button>
          <Fields />
          <button disabled>disabled</button>
        </Scope>
      );

      await user.tab({ shift: true });
      expect(getButton('last')).toHaveFocus();
      await user.tab();
      expect(getButton('first')).toHaveFocus();
    });

    it('should skip the fields of a disabled fieldset', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
          <fieldset disabled>
            <button>saving</button>
          </fieldset>
        </Scope>
      );

      await focus(getButton('last'));
      await userEvent.tab();
      expect(getButton('first')).toHaveFocus();

      await userEvent.tab({ shift: true });
      expect(getButton('last')).toHaveFocus();
    });

    it('should see only the summary of a closed details', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
          <details>
            <summary data-testid="summary">More</summary>
            <button>hidden</button>
          </details>
        </Scope>
      );

      await userEvent.tab({ shift: true });
      expect(screen.getByTestId('summary')).toHaveFocus();
      await userEvent.tab();
      expect(getButton('first')).toHaveFocus();
    });

    it('should skip an inert block', async () => {
      render(
        <Scope>
          <div {...{ inert: '' }}>
            <button>busy</button>
          </div>
          <Fields />
        </Scope>
      );

      await focus(getButton('last'));
      await userEvent.tab();

      expect(getButton('first')).toHaveFocus();
    });

    it('should count a group of radio buttons as one stop', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
          <input type="radio" name="group" aria-label="one" defaultChecked />
          <input type="radio" name="group" aria-label="two" />
        </Scope>
      );

      await focus(screen.getByLabelText('one'));
      await userEvent.tab();
      expect(getButton('first')).toHaveFocus();

      await userEvent.tab({ shift: true });
      expect(screen.getByLabelText('one')).toHaveFocus();
    });

    it('should hold the focus when there is nothing to focus', async () => {
      const user = userEvent.setup();

      await openFrom('opener', <Scope>text</Scope>);

      await user.tab();

      expect(getScope()).toHaveFocus();
    });

    it('should bring the focus back to the last element', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
        </Scope>
      );

      await focus(getButton('last'));
      await focus(getButton('other'));

      expect(getButton('last')).toHaveFocus();
    });

    it('should let the focus go to a portal opened from the scope', async () => {
      await openFrom(
        'opener',
        <Scope>{createPortal(<button>in portal</button>, document.body)}</Scope>
      );

      await focus(getButton('in portal'));

      expect(getButton('in portal')).toHaveFocus();
    });

    it('should let the focus go to a frame of a third-party script', async () => {
      const frame = document.createElement('iframe');

      await openFrom('opener', <Scope />);
      document.body.append(frame);
      await focus(frame);

      expect(frame).toHaveFocus();
      frame.remove();
    });

    it('should let the focus go when the scope is not open', async () => {
      await openFrom(
        'opener',
        <Scope isOpen={false}>
          <Fields />
        </Scope>
      );

      await focus(getButton('other'));

      expect(getButton('other')).toHaveFocus();
    });

    it('should let autoFocus work in a scope that opens next to it', async () => {
      const onBlur = jest.fn();
      const lower = <Scope key="lower" name="lower" />;

      const { rerender } = await openFrom('opener', [lower]);

      expect(getScope('lower')).toHaveFocus();
      rerender(
        <Page>
          {lower}
          <Scope name="upper">
            <button>first</button>
            {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
            <input aria-label="field" autoFocus onBlur={onBlur} />
          </Scope>
        </Page>
      );
      await waitForTimers();

      expect(screen.getByLabelText('field')).toHaveFocus();
      expect(onBlur).not.toHaveBeenCalled();

      await focus(getButton('first'));

      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('should take the focus from a removed portal to the last element inside', async () => {
      const renderPage = (hasPopup: boolean) => (
        <Page>
          <Scope>
            <Fields />
            {hasPopup &&
              createPortal(<button>in portal</button>, document.body)}
          </Scope>
        </Page>
      );

      const { rerender } = render(renderPage(true));
      const popupLayer = addLayer(getButton('other'));

      await focus(getButton('last'));
      await focus(getButton('in portal'));
      expect(getButton('in portal')).toHaveFocus();

      rerender(renderPage(false));
      popupLayer.remove();
      await waitForTimers();

      expect(getButton('last')).toHaveFocus();
    });

    it('should focus the scope when the focused element is removed', async () => {
      const { rerender } = await openFrom(
        'opener',
        <Scope>
          <Fields />
        </Scope>
      );

      await focus(getButton('last'));
      rerender(
        <Page>
          <Scope>text</Scope>
        </Page>
      );

      await waitForTimers();
      expect(getScope()).toHaveFocus();
    });

    it('should take the lost focus back after the layer above is gone', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
        </Scope>
      );

      const menuLayer = addLayer(getButton('other'));

      await focus(getButton('last'));
      await focus(getButton('other'));
      blur(getButton('other'));
      menuLayer.remove();
      await waitForTimers();

      expect(getButton('last')).toHaveFocus();
    });

    it('should not return the focus to a field left by a press outside', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
        </Scope>
      );

      const listLayer = addLayer(getButton('other'));

      await focus(getButton('last'));
      blur(getButton('last'));
      /**
       * jsdom puts the document into `relatedTarget`, a browser puts nothing.
       */
      fireEvent.focusOut(getButton('last'), { relatedTarget: null });
      listLayer.remove();
      await waitForTimers();

      expect(getScope()).toHaveFocus();
    });

    it('should keep Tab inside when the layer above has not taken the focus', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
        </Scope>
      );

      const calendarLayer = addLayer(getButton('other'));

      await focus(getButton('last'));
      await userEvent.tab();
      expect(getButton('first')).toHaveFocus();

      calendarLayer.remove();
    });

    it('should not pull the focus out of the scope above', async () => {
      await openFrom(
        'opener',
        <>
          <Scope name="lower" />
          <Scope name="upper">
            <Fields />
          </Scope>
        </>
      );

      await focus(getButton('last'));

      expect(getButton('last')).toHaveFocus();
    });

    it('should leave a group of radio buttons without a checked one', async () => {
      await openFrom(
        'opener',
        <Scope>
          <Fields />
          <input type="radio" name="group" aria-label="one" />
          <input type="radio" name="group" aria-label="two" />
        </Scope>
      );

      await focus(screen.getByLabelText('one'));
      await userEvent.tab();

      expect(getButton('first')).toHaveFocus();
    });

    it('should follow the element when it is replaced', async () => {
      const Replaceable = ({ id }: { id: string }) => {
        const [node, setNode] = useState<HTMLDivElement | null>(null);

        useFocusScope(node);

        return <div key={id} ref={setNode} data-testid={id} tabIndex={-1} />;
      };

      const { rerender } = await openFrom('opener', <Replaceable id="old" />);

      rerender(
        <Page>
          <Replaceable id="new" />
        </Page>
      );
      await waitForTimers();
      await focus(getButton('other'));

      expect(getScope('new')).toHaveFocus();
    });
  });

  describe('on closing', () => {
    const renderScope = (isOpen: boolean) => (
      <Page>
        <Scope isOpen={isOpen}>
          <button>first</button>
          <AutoFocusedField />
        </Scope>
      </Page>
    );

    it('should return the focus before the element is unmounted', async () => {
      const { rerender } = await openFrom('opener', <Scope isOpen />);

      rerender(
        <Page>
          <Scope isOpen={false} />
        </Page>
      );
      await waitForTimers();

      expect(getScope()).toBeInTheDocument();
      expect(getButton('opener')).toHaveFocus();
    });

    it('should not move the focus again on unmount', async () => {
      const { rerender } = await openFrom('opener', <Scope isOpen />);

      rerender(
        <Page>
          <Scope isOpen={false} />
        </Page>
      );
      await waitForTimers();
      await focus(getButton('other'));
      rerender(<Page />);
      await waitForTimers();

      expect(getButton('other')).toHaveFocus();
    });

    it('should return the focus when two scopes close at once', async () => {
      const renderPage = (isOpen: boolean, hasUpper = true) => (
        <Page>
          <Scope name="lower" isOpen={isOpen}>
            <Fields />
          </Scope>
          {hasUpper && <Scope name="upper" isOpen={isOpen} />}
        </Page>
      );

      const { rerender } = render(<Page />);

      await focus(getButton('opener'));
      rerender(renderPage(true, false));
      await focus(getButton('last'));
      rerender(renderPage(true));
      expect(getScope('upper')).toHaveFocus();

      rerender(renderPage(false));
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });

    it('should return the focus when the browser takes it from the closing scope at once', async () => {
      const renderPage = (isUpperOpen: boolean, hasUpper = true) => (
        <Page>
          <Scope name="lower">
            <Fields />
            {hasUpper &&
              createPortal(
                <Scope name="upper" isOpen={isUpperOpen} />,
                document.body
              )}
          </Scope>
        </Page>
      );

      const { rerender } = render(renderPage(false, false));

      await focus(getButton('last'));
      rerender(renderPage(true));
      expect(getScope('upper')).toHaveFocus();

      rerender(renderPage(false));
      /**
       * That is what Firefox does when the closing window becomes inert.
       */
      blur(getScope('upper'));
      getScope('upper').removeAttribute('tabindex');
      await waitForTimers();

      expect(getButton('last')).toHaveFocus();
    });

    it('should resume the scope below at once', async () => {
      const renderPage = (isUpperOpen: boolean) => (
        <Page>
          <Scope name="lower">
            <Fields />
          </Scope>
          <Scope name="upper" isOpen={isUpperOpen} />
        </Page>
      );

      const { rerender } = render(renderPage(true));

      rerender(renderPage(false));
      await waitForTimers();
      await focus(getButton('last'));
      await userEvent.tab();
      expect(getButton('first')).toHaveFocus();

      await focus(getButton('other'));
      expect(getButton('first')).toHaveFocus();
    });

    it('should take the focus when it is opened again', async () => {
      const { rerender } = render(<Page />);

      await focus(getButton('opener'));
      rerender(renderScope(true));
      await focus(getButton('first'));
      rerender(renderScope(false));
      await waitForTimers();
      await focus(getButton('other'));

      rerender(renderScope(true));
      expect(screen.getByLabelText('field')).toHaveFocus();

      await focus(getButton('opener'));
      expect(screen.getByLabelText('field')).toHaveFocus();

      rerender(renderScope(false));
      await waitForTimers();
      expect(getButton('other')).toHaveFocus();
    });

    it('should stay on when it is opened again at once', async () => {
      const { rerender } = render(<Page />);

      await focus(getButton('opener'));
      rerender(renderScope(true));
      rerender(renderScope(false));
      rerender(renderScope(true));
      await waitForTimers();
      expect(screen.getByLabelText('field')).toHaveFocus();

      rerender(renderScope(false));
      await waitForTimers();
      expect(getButton('opener')).toHaveFocus();
    });

    it('should cover the layer below when it is opened again', async () => {
      const lower = addLayer(document.body);
      const { rerender } = render(renderScope(true));

      expect(lower.isTopLayer()).toBe(false);

      rerender(renderScope(false));
      await waitForTimers();
      expect(lower.isTopLayer()).toBe(true);

      rerender(renderScope(true));
      expect(lower.isTopLayer()).toBe(false);

      rerender(renderScope(false));
      rerender(renderScope(true));
      await waitForTimers();
      expect(lower.isTopLayer()).toBe(false);

      lower.remove();
    });

    it('should not take the focus from the scope above when it is opened again', async () => {
      const renderPage = (isLowerOpen: boolean, upper?: ReactNode) => (
        <Page>
          <Scope name="lower" isOpen={isLowerOpen} />
          {upper}
        </Page>
      );

      const upper = <Scope name="upper" />;
      const { rerender } = render(renderPage(true));

      rerender(renderPage(false));
      await waitForTimers();
      rerender(renderPage(false, upper));
      rerender(renderPage(true, upper));

      expect(getScope('upper')).toHaveFocus();

      rerender(renderPage(true));
      await waitForTimers();
      await waitFor(() => expect(getScope('lower')).toHaveFocus());
    });
  });

  describe('on unmount', () => {
    it('should return the focus to the previously focused element', async () => {
      const { rerender } = await openFrom('opener', <Scope />);

      rerender(<Page />);
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });

    it('should leave the focus that the application has moved itself', async () => {
      const { rerender } = await openFrom('opener', <Scope />);

      rerender(<Page />);
      await focus(getButton('other'));
      await waitForTimers();

      expect(getButton('other')).toHaveFocus();
    });

    it('should return the focus that is left in the closing scope', async () => {
      const { rerender } = await openFrom(
        'opener',
        <Scope isOpen>
          <Fields />
        </Scope>
      );

      await focus(getButton('last'));

      rerender(
        <Page>
          <Scope isOpen={false}>
            <Fields />
          </Scope>
        </Page>
      );
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });

    it('should return the focus past autoFocus of the content', async () => {
      const { rerender } = await openFrom(
        'opener',
        <Scope>
          <AutoFocusedField />
        </Scope>
      );

      rerender(<Page />);
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });

    it('should return the focus past autoFocus over another layer', async () => {
      const below = addLayer(document.body);

      const { rerender } = await openFrom(
        'opener',
        <Scope>
          <AutoFocusedField />
        </Scope>
      );

      rerender(<Page />);
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
      below.remove();
    });

    it('should return the focus when the owner of the element stays mounted', async () => {
      const Popup = ({ isOpen }: { isOpen: boolean }) => {
        const [node, setNode] = useState<HTMLDivElement | null>(null);

        useFocusScope(node);

        return isOpen ? <div ref={setNode} tabIndex={-1} /> : null;
      };

      const { rerender } = await openFrom('opener', <Popup isOpen={false} />);

      rerender(
        <Page>
          <Popup isOpen />
        </Page>
      );
      expect(getButton('opener')).not.toHaveFocus();

      rerender(
        <Page>
          <Popup isOpen={false} />
        </Page>
      );
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });

    it('should work in StrictMode', async () => {
      const renderPage = (scope?: ReactNode) => (
        <StrictMode>
          <Page>{scope}</Page>
        </StrictMode>
      );

      const { rerender } = render(renderPage());

      await focus(getButton('opener'));
      rerender(
        renderPage(
          <Scope>
            <AutoFocusedField />
          </Scope>
        )
      );
      await waitForTimers();
      await focus(getButton('other'));
      expect(screen.getByLabelText('field')).toHaveFocus();

      rerender(renderPage());
      await waitForTimers();
      expect(getButton('opener')).toHaveFocus();
    });

    it('should leave nothing in the stack', async () => {
      const { rerender } = await openFrom('opener', <Scope />);

      expect(getLayers()).toHaveLength(1);

      rerender(<Page />);
      await waitForTimers();

      expect(getLayers()).toHaveLength(0);
    });

    it('should return the focus when the scope was opened instead of another one', async () => {
      const { rerender } = await openFrom(
        'opener',
        <Scope key="first" name="first">
          <Fields />
        </Scope>
      );

      await focus(getButton('last'));
      rerender(
        <Page>
          <Scope key="second" name="second" />
        </Page>
      );
      await waitForTimers();
      expect(getScope('second')).toHaveFocus();

      rerender(<Page />);
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });

    it.each([
      ['the same copy', useFocusScope],
      ['another copy of the package', loadHookCopy()],
    ])(
      'should take over the focus of a gone scope of %s',
      async (_, useHook) => {
        /**
         * The second scope mounts its element later than the first one is
         * removed, as a window of the kit does.
         */
        const LateScope = () => {
          const [isReady, setIsReady] = useState(false);

          useLayoutEffect(() => {
            setIsReady(true);
          }, []);

          return isReady ? <Scope name="second" useHook={useHook} /> : null;
        };

        const { rerender } = await openFrom(
          'opener',
          <Scope key="first" name="first" />
        );

        rerender(
          <Page>
            <LateScope key="second" />
          </Page>
        );
        await waitForTimers();
        expect(getScope('second')).toHaveFocus();

        rerender(<Page />);
        await waitForTimers();

        expect(getButton('opener')).toHaveFocus();
      }
    );

    it('should not go in circles when closed scopes point to each other', async () => {
      const renderPage = (isLowerOpen: boolean, isUpperOpen: boolean) => (
        <Page>
          <Scope name="lower" isOpen={isLowerOpen}>
            <button>lower button</button>
          </Scope>
          <Scope name="upper" isOpen={isUpperOpen}>
            <button>upper button</button>
          </Scope>
        </Page>
      );

      const { rerender } = render(renderPage(true, false));

      await focus(getButton('lower button'));
      rerender(renderPage(true, true));
      await focus(getButton('upper button'));
      rerender(renderPage(false, true));
      await waitForTimers();
      rerender(renderPage(true, true));
      rerender(renderPage(false, false));
      await waitForTimers();

      expect(getButton('upper button')).toHaveFocus();
    });

    it('should return the focus of an element that was mounted closed', async () => {
      const renderPage = (isOpen: boolean) => (
        <Page>
          <Scope isOpen={isOpen}>
            <Fields />
          </Scope>
        </Page>
      );

      const { rerender } = render(renderPage(false));

      await focus(getButton('opener'));
      rerender(renderPage(true));
      await focus(getButton('last'));
      rerender(renderPage(false));
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });

    it('should keep the opener of an element opened again before it lets the focus go', async () => {
      const renderPage = (isOpen: boolean) => (
        <Page>
          <Scope isOpen={isOpen}>
            <Fields />
          </Scope>
        </Page>
      );

      const { rerender } = render(renderPage(false));

      await focus(getButton('opener'));
      rerender(renderPage(true));
      await focus(getButton('last'));
      rerender(renderPage(false));
      rerender(renderPage(true));
      rerender(renderPage(false));
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });

    it('should not take the focus from a menu above', async () => {
      const { rerender } = await openFrom('opener', <Scope />);

      /**
       * A menu holds the focus by its own means and only takes a layer.
       */
      const menuLayer = addLayer(getButton('other'));

      await focus(getButton('other'));
      rerender(<Page />);
      await waitForTimers();

      expect(getButton('other')).toHaveFocus();

      menuLayer.remove();
    });

    it('should return the focus into the scope below', async () => {
      const lower = (
        <Scope key="lower" name="lower">
          <Fields />
        </Scope>
      );

      const { rerender } = await openFrom('opener', [lower]);

      await focus(getButton('last'));
      rerender(<Page>{[lower, <Scope key="upper" name="upper" />]}</Page>);

      expect(getScope('upper')).toHaveFocus();

      rerender(<Page>{[lower]}</Page>);
      await waitForTimers();

      expect(getButton('last')).toHaveFocus();
    });

    it('should return the focus to an element focused right after the opening', async () => {
      const { rerender } = render(<Page />);

      /**
       * A menu item that opens the scope is removed together with the focus,
       * and the menu focuses its trigger a bit later.
       */
      rerender(
        <Page>
          <Scope />
        </Page>
      );
      await focus(getButton('opener'));

      expect(getScope()).toHaveFocus();

      rerender(<Page />);
      await waitForTimers();

      expect(getButton('opener')).toHaveFocus();
    });
  });
});
