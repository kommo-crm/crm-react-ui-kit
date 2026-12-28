import React, { type ReactNode, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getLayers } from '../../../LayerStack';

import { type DismissableLayerOptions, useDismissableLayer } from '..';

interface LayerProps extends Partial<DismissableLayerOptions> {
  name: string;
  children?: ReactNode;
}

const Layer = (props: LayerProps) => {
  const { name, onDismiss = jest.fn(), children, ...options } = props;

  const [node, setNode] = useState<HTMLDivElement | null>(null);

  const layerProps = useDismissableLayer(node, {
    ...options,
    onDismiss,
  });

  return (
    <div ref={setNode} data-testid={name} {...layerProps}>
      <button>{`${name} button`}</button>
      {children}
    </div>
  );
};

const waitForTimers = () => act(() => new Promise((r) => setTimeout(r)));

const dispatchEscape = (init?: KeyboardEventInit) => {
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, ...init })
  );
};

const renderLayers = async (children: ReactNode) => {
  const result = render(
    <>
      <button>outside</button>
      {children}
    </>
  );

  await waitForTimers();

  return { ...result, user: userEvent.setup() };
};

const getElement = (name: string) => screen.getByTestId(name);
const getButton = (name: string) => screen.getByRole('button', { name });

describe('useDismissableLayer', () => {
  describe('Escape', () => {
    it('should close only the top layer', async () => {
      const onLowerDismiss = jest.fn();
      const onUpperDismiss = jest.fn();

      const { user } = await renderLayers(
        <>
          <Layer name="lower" onDismiss={onLowerDismiss} />
          <Layer name="upper" onDismiss={onUpperDismiss} />
        </>
      );

      await user.keyboard('{Escape}');

      expect(onUpperDismiss).toHaveBeenCalledWith('escape');
      expect(onLowerDismiss).not.toHaveBeenCalled();
    });

    it('should leave the key to the content that has handled it', async () => {
      const onDismiss = jest.fn();

      const { user } = await renderLayers(
        <Layer name="layer" onDismiss={onDismiss}>
          <input
            aria-label="field"
            onKeyDown={(event) => event.preventDefault()}
          />
        </Layer>
      );

      await user.click(screen.getByLabelText('field'));
      await user.keyboard('{Escape}');

      expect(onDismiss).not.toHaveBeenCalled();

      await user.click(getButton('layer button'));
      await user.keyboard('{Escape}');

      expect(onDismiss.mock.calls).toEqual([['escape']]);
    });

    it('should close one layer while the key is held down', async () => {
      const onLowerDismiss = jest.fn();

      const { user, rerender } = await renderLayers(
        <>
          <Layer name="lower" onDismiss={onLowerDismiss} />
          <Layer name="upper" />
        </>
      );

      await user.keyboard('{Escape>}');
      rerender(<Layer name="lower" onDismiss={onLowerDismiss} />);
      await waitForTimers();
      dispatchEscape({ repeat: true });

      expect(onLowerDismiss).not.toHaveBeenCalled();

      await user.keyboard('{/Escape}');
      await user.keyboard('{Escape}');

      expect(onLowerDismiss.mock.calls).toEqual([['escape']]);
    });

    it('should ignore the key that finishes an IME composition', async () => {
      const onDismiss = jest.fn();

      await renderLayers(<Layer name="layer" onDismiss={onDismiss} />);

      dispatchEscape({ isComposing: true });

      expect(onDismiss).not.toHaveBeenCalled();

      dispatchEscape();

      expect(onDismiss.mock.calls).toEqual([['escape']]);
    });
  });

  describe('outside click', () => {
    it('should ignore the press that opened the layer', async () => {
      const onDismiss = jest.fn();

      const Example = () => {
        const [isOpen, setIsOpen] = useState(false);

        return (
          <>
            <button onPointerDown={() => flushSync(() => setIsOpen(true))}>
              opener
            </button>
            {isOpen && <Layer name="layer" onDismiss={onDismiss} />}
          </>
        );
      };

      render(<Example />);
      await userEvent.click(getButton('opener'));

      expect(getLayers()).toHaveLength(1);
      expect(onDismiss).not.toHaveBeenCalled();

      await userEvent.click(document.body);

      expect(onDismiss.mock.calls).toEqual([['outside-click']]);
    });

    it('should forget the press that turned into scrolling', async () => {
      const onDismiss = jest.fn();

      const { user } = await renderLayers(
        <Layer name="layer" onDismiss={onDismiss} />
      );

      ['pointerdown', 'pointercancel'].forEach((eventName) => {
        getButton('outside').dispatchEvent(
          new MouseEvent(eventName, { bubbles: true })
        );
      });
      getButton('outside').click();

      expect(onDismiss).not.toHaveBeenCalled();

      await user.click(getButton('outside'));

      expect(onDismiss.mock.calls).toEqual([['outside-click']]);
    });

    it('should close only the top layer', async () => {
      const onLowerDismiss = jest.fn();
      const onUpperDismiss = jest.fn();

      const { user } = await renderLayers(
        <>
          <Layer name="lower" onDismiss={onLowerDismiss} />
          <Layer name="upper" onDismiss={onUpperDismiss} />
        </>
      );

      await user.click(getButton('outside'));

      expect(onUpperDismiss).toHaveBeenCalledWith('outside-click');
      expect(onLowerDismiss).not.toHaveBeenCalled();
    });

    it('should ignore a click inside', async () => {
      const onDismiss = jest.fn();

      const { user } = await renderLayers(
        <Layer name="layer" onDismiss={onDismiss} />
      );

      await user.click(getButton('layer button'));

      expect(onDismiss).not.toHaveBeenCalled();

      await user.click(getButton('outside'));

      expect(onDismiss.mock.calls).toEqual([['outside-click']]);
    });

    it('should ignore a press that began or ended inside', async () => {
      const onDismiss = jest.fn();

      const { user } = await renderLayers(
        <Layer name="layer" onDismiss={onDismiss} />
      );

      await user.pointer([
        { keys: '[MouseLeft>]', target: getButton('layer button') },
        { keys: '[/MouseLeft]', target: getButton('outside') },
      ]);
      await user.pointer([
        { keys: '[MouseLeft>]', target: getButton('outside') },
        { keys: '[/MouseLeft]', target: getButton('layer button') },
      ]);

      expect(onDismiss).not.toHaveBeenCalled();

      await user.click(getButton('outside'));

      expect(onDismiss.mock.calls).toEqual([['outside-click']]);
    });

    it('should ignore a press on a scrollbar, which ends without a click', async () => {
      const onDismiss = jest.fn();

      await renderLayers(<Layer name="layer" onDismiss={onDismiss} />);

      ['pointerdown', 'pointerup'].forEach((eventName) => {
        getButton('outside').dispatchEvent(
          new MouseEvent(eventName, { bubbles: true })
        );
      });

      expect(onDismiss).not.toHaveBeenCalled();

      getButton('outside').click();

      expect(onDismiss.mock.calls).toEqual([['outside-click']]);
    });

    /**
     * `user-event` doesn't tell the button in `pointerdown`.
     */
    it.each([
      ['the right button', { button: 2 }],
      ['Control and the left button', { ctrlKey: true }],
    ])('should ignore a press with %s', async (_, init) => {
      const onDismiss = jest.fn();

      await renderLayers(<Layer name="layer" onDismiss={onDismiss} />);

      getButton('outside').dispatchEvent(
        new MouseEvent('pointerdown', { bubbles: true, ...init })
      );
      getButton('outside').click();

      expect(onDismiss).not.toHaveBeenCalled();

      getButton('outside').dispatchEvent(
        new MouseEvent('pointerdown', { bubbles: true })
      );
      getButton('outside').click();

      expect(onDismiss.mock.calls).toEqual([['outside-click']]);
    });

    it('should count only clicks inside outsideElement', async () => {
      const onDismiss = jest.fn();
      const overlay = document.body.appendChild(document.createElement('div'));

      const { user } = await renderLayers(
        <Layer name="layer" outsideElement={overlay} onDismiss={onDismiss} />
      );

      await user.click(getButton('outside'));

      expect(onDismiss).not.toHaveBeenCalled();

      await user.click(overlay);

      expect(onDismiss).toHaveBeenCalledWith('outside-click');

      overlay.remove();
    });

    it('should ignore a click on what lies on outsideElement next to the layer', async () => {
      const onDismiss = jest.fn();
      const overlay = document.body.appendChild(document.createElement('div'));
      const wrapper = overlay.appendChild(document.createElement('div'));
      const scrollbar = overlay.appendChild(document.createElement('div'));

      const { user } = await renderLayers(
        createPortal(
          <Layer name="layer" outsideElement={overlay} onDismiss={onDismiss} />,
          wrapper
        )
      );

      await user.click(scrollbar);

      expect(onDismiss).not.toHaveBeenCalled();

      await user.click(wrapper);

      expect(onDismiss.mock.calls).toEqual([['outside-click']]);

      overlay.remove();
    });

    it('should count a portal opened from the layer as its content', async () => {
      const onDismiss = jest.fn();

      const { user } = await renderLayers(
        <Layer name="layer" onDismiss={onDismiss}>
          {createPortal(<button>in portal</button>, document.body)}
        </Layer>
      );

      await user.click(getButton('in portal'));

      expect(onDismiss).not.toHaveBeenCalled();

      await user.click(getButton('outside'));

      expect(onDismiss.mock.calls).toEqual([['outside-click']]);
    });
  });

  describe('isDismissEnabled', () => {
    it('should stay open and keep the actions from the layer below', async () => {
      const onLowerDismiss = jest.fn();
      const onUpperDismiss = jest.fn();

      const renderPage = (isDismissEnabled: boolean) => (
        <>
          <button>outside</button>
          <Layer name="lower" onDismiss={onLowerDismiss} />
          <Layer
            name="upper"
            isDismissEnabled={isDismissEnabled}
            onDismiss={onUpperDismiss}
          />
        </>
      );

      const user = userEvent.setup();
      const { rerender } = render(renderPage(false));

      await waitForTimers();
      await user.keyboard('{Escape}');
      await user.click(getButton('outside'));

      expect(onUpperDismiss).not.toHaveBeenCalled();
      expect(onLowerDismiss).not.toHaveBeenCalled();

      rerender(renderPage(true));
      await user.keyboard('{Escape}');
      await user.click(getButton('outside'));

      expect(onUpperDismiss.mock.calls).toEqual([
        ['escape'],
        ['outside-click'],
      ]);
      expect(onLowerDismiss).not.toHaveBeenCalled();
    });
  });

  describe('stack', () => {
    it('should keep the place in the stack when it opens again', () => {
      const renderPage = (isLowerOpen: boolean) => (
        <>
          <Layer name="lower" isOpen={isLowerOpen} />
          <Layer name="upper" />
        </>
      );

      const { rerender } = render(renderPage(true));

      rerender(renderPage(false));
      expect(getLayers()).toEqual([getElement('upper')]);

      rerender(renderPage(true));
      expect(getLayers()).toEqual([getElement('lower'), getElement('upper')]);
    });

    it('should pass the turn to the layer below while closing', async () => {
      const onLowerDismiss = jest.fn();
      const onUpperDismiss = jest.fn();

      const { user } = await renderLayers(
        <>
          <Layer name="lower" onDismiss={onLowerDismiss} />
          <Layer name="upper" isOpen={false} onDismiss={onUpperDismiss} />
        </>
      );

      await user.keyboard('{Escape}');

      expect(onLowerDismiss).toHaveBeenCalledTimes(1);
      expect(onUpperDismiss).not.toHaveBeenCalled();
    });

    it('should keep the place in the stack when options change', () => {
      const { rerender } = render(
        <>
          <Layer name="lower" isDismissEnabled={false} />
          <Layer name="upper" />
        </>
      );

      rerender(
        <>
          <Layer name="lower" isDismissEnabled />
          <Layer name="upper" />
        </>
      );

      expect(getLayers()).toEqual([getElement('lower'), getElement('upper')]);
    });

    it('should leave the stack on unmount', async () => {
      const { unmount } = await renderLayers(<Layer name="layer" />);

      expect(getLayers()).toHaveLength(1);

      unmount();

      expect(getLayers()).toHaveLength(0);
    });
  });
});
