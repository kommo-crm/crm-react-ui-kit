import React, { createRef, lazy, StrictMode, Suspense, useState } from 'react';
import {
  act,
  render,
  type RenderOptions,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { getLayers } from '@kommo-crm/page-layers/LayerStack';
import { emitPageChange } from '@kommo-crm/page-layers/PageChange';

import '@ui-kit/tests/unit/resizeObserver';

import { CoreModal } from '@ui-kit/components/CoreModal';
import { SideModal, SideModalDialogTheme } from '@ui-kit/components/SideModal';

import { BaseModal, BaseModalDialogTheme } from '..';

interface WindowProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const Window = ({ isOpen, onOpenChange }: WindowProps) => (
  <BaseModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
    <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Window">
      <input aria-label="Name" />
    </BaseModal.Dialog>
  </BaseModal.Root>
);

const LoadingWindow = ({ isOpen, onOpenChange }: WindowProps) => (
  <BaseModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
    <BaseModal.Dialog
      theme={BaseModalDialogTheme}
      aria-label="Window"
      isLoading
    />
  </BaseModal.Root>
);

const LoadingSideWindow = ({ isOpen, onOpenChange }: WindowProps) => (
  <SideModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
    <SideModal.Dialog
      theme={SideModalDialogTheme}
      aria-label="Window"
      isLoading
    />
  </SideModal.Root>
);

const TwoWindows = (props: WindowProps) => (
  <>
    <Window {...props} />
    <LoadingWindow {...props} />
  </>
);

/**
 * Window whose code arrives when the test says so.
 */
const createLazyWindow = (Component: React.ComponentType<WindowProps>) => {
  let resolve: () => void = () => undefined;

  const load = jest.fn(() => {
    return new Promise<{ default: typeof Component }>((resolvePromise) => {
      resolve = () => resolvePromise({ default: Component });
    });
  });

  return {
    load,
    LazyWindow: lazy(load),
    resolve: () => resolve(),
    finishLoading: () => act(async () => resolve()),
  };
};

const Page = ({
  LazyWindow,
}: {
  LazyWindow: React.ComponentType<WindowProps>;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <button onClick={() => handleOpenChange(true)}>Open</button>

      <BaseModal.Suspense
        theme={BaseModalDialogTheme}
        aria-label="Loading window"
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <LazyWindow isOpen={isOpen} onOpenChange={handleOpenChange} />
      </BaseModal.Suspense>
    </>
  );
};

const renderPage = (
  Component: React.ComponentType<WindowProps> = Window,
  options?: RenderOptions
) => {
  const { LazyWindow, ...lazyWindow } = createLazyWindow(Component);

  render(<Page LazyWindow={LazyWindow} />, options);

  return { ...lazyWindow, user: userEvent.setup() };
};

const getOverlays = () => {
  return document.querySelectorAll('[data-crm-ui-kit-modal-overlay]');
};

const getOpener = () => screen.getByRole('button', { name: 'Open' });

/**
 * The focus returns in a timer.
 */
const waitForTimers = () => act(() => new Promise((r) => setTimeout(r)));

describe('BaseModal.Suspense', () => {
  it('should not request the code until the first opening', async () => {
    const { load, user } = renderPage();

    expect(load).not.toHaveBeenCalled();

    await user.click(getOpener());

    expect(load).toHaveBeenCalledTimes(1);
  });

  it('should show the loader and then the window in its place', async () => {
    const { finishLoading, user } = renderPage();

    await user.click(getOpener());

    const loader = screen.getByRole('dialog', { name: 'Loading window' });

    expect(loader).toHaveAttribute('aria-busy', 'true');
    expect(loader).toHaveFocus();
    expect(getLayers()).toHaveLength(1);

    await finishLoading();
    await waitForTimers();

    expect(loader).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Window' })).toHaveFocus();
    expect(getLayers()).toHaveLength(1);
  });

  it.each([
    ['a window in the center', LoadingWindow],
    ['a side window', LoadingSideWindow],
  ])(
    'should keep the overlay and the spinner when %s goes on loading',
    async (_, Component) => {
      const { finishLoading, user } = renderPage(Component);

      await user.click(getOpener());

      const [overlay] = getOverlays();
      const spinner = overlay.querySelector('.spinner');

      expect(spinner).toBeInTheDocument();

      await finishLoading();

      expect(screen.getByRole('dialog', { name: 'Window' })).toBeVisible();
      expect([...getOverlays()]).toEqual([overlay]);
      expect(overlay.querySelector('.spinner')).toBe(spinner);
    }
  );

  it('should show the loaded window on the overlay of the loader', async () => {
    const { finishLoading, user } = renderPage();

    await user.click(getOpener());

    const [overlay] = getOverlays();

    await finishLoading();

    expect([...getOverlays()]).toEqual([overlay]);
    expect(overlay).toContainElement(screen.getByLabelText('Name'));
    expect(overlay.querySelector('.spinner')).not.toBeInTheDocument();
  });

  it('should put the theme and the ref of the loaded window on the overlay', async () => {
    const overlayRef = createRef<HTMLDivElement>();

    const ThemedWindow = ({ isOpen, onOpenChange }: WindowProps) => (
      <CoreModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
        <CoreModal.Portal>
          <CoreModal.Overlay ref={overlayRef} className="window-theme">
            <CoreModal.Dialog aria-label="Window" />
          </CoreModal.Overlay>
        </CoreModal.Portal>
      </CoreModal.Root>
    );

    const { finishLoading, user } = renderPage(ThemedWindow);

    await user.click(getOpener());

    const [overlay] = getOverlays();

    expect(overlay).not.toHaveClass('window-theme');

    await finishLoading();

    expect(overlay).toHaveClass('window-theme', { exact: true });
    expect(overlayRef.current).toBe(overlay);
  });

  it('should open the loaded window above the one that has covered the loader', async () => {
    const { finishLoading, user } = renderPage();

    await user.click(getOpener());

    const [overlay] = getOverlays();

    render(<Window isOpen onOpenChange={() => undefined} />);

    const coveringWindow = screen.getByRole('dialog', { name: 'Window' });

    await finishLoading();
    await waitForTimers();

    const windows = screen.getAllByRole('dialog', { name: 'Window' });
    const [lowerWindow, upperWindow] = windows;

    expect(windows).toHaveLength(2);
    expect(lowerWindow).toBe(coveringWindow);
    expect(upperWindow).toHaveFocus();
    expect(getLayers()).toEqual([lowerWindow, upperWindow]);
    expect(getOverlays()).toHaveLength(2);
    expect(getOverlays()[1]).toBe(overlay);
  });

  describe('two windows loaded at once', () => {
    const props = { isOpen: true, onOpenChange: () => undefined };

    /**
     * Opens the windows in the given order and delivers their code together.
     * Returns the overlays from the lower layer to the upper one.
     */
    const loadTogether = async (
      names: ('lower' | 'upper')[],
      hasLowerLoader = true,
      hasUpperLoader = true
    ) => {
      const lower = createLazyWindow(Window);
      const upper = createLazyWindow(Window);

      const renderWindow = (
        { LazyWindow }: typeof lower,
        isOpen: boolean,
        hasLoader: boolean
      ) => {
        if (!isOpen) {
          return null;
        }

        return hasLoader ? (
          <BaseModal.Suspense
            {...props}
            theme={BaseModalDialogTheme}
            aria-label="Loading"
          >
            <LazyWindow {...props} />
          </BaseModal.Suspense>
        ) : (
          <Suspense fallback={null}>
            <LazyWindow {...props} />
          </Suspense>
        );
      };

      const getPage = (openedNames: typeof names) => (
        <>
          {renderWindow(lower, openedNames.includes('lower'), hasLowerLoader)}
          {renderWindow(upper, openedNames.includes('upper'), hasUpperLoader)}
        </>
      );

      const { rerender } = render(getPage(names.slice(0, 1)));

      rerender(getPage(names));

      await act(async () => {
        lower.resolve();
        upper.resolve();
      });
      await waitForTimers();

      return getLayers().map((layer) => {
        return layer.closest('[data-crm-ui-kit-modal-overlay]');
      });
    };

    it.each([
      ['the first one is opened first', ['lower', 'upper'], true, true],
      ['the second one is opened first', ['upper', 'lower'], true, true],
      ['the first one has no loader', ['lower', 'upper'], false, true],
      ['the second one has no loader', ['lower', 'upper'], true, false],
    ] as const)(
      'should draw the window with the keyboard above the other when %s',
      async (_, names, hasLowerLoader, hasUpperLoader) => {
        const overlays = await loadTogether(
          [...names],
          hasLowerLoader,
          hasUpperLoader
        );

        expect(overlays).toHaveLength(2);
        expect([...getOverlays()]).toEqual(overlays);
        expect(overlays[1]).toContainElement(
          document.activeElement as HTMLElement
        );
      }
    );
  });

  it('should draw the loader with the keyboard above the windows that open together with it', () => {
    const { LazyWindow } = createLazyWindow(Window);
    const props = { isOpen: true, onOpenChange: () => undefined };

    render(
      <>
        <BaseModal.Suspense
          {...props}
          theme={BaseModalDialogTheme}
          aria-label="Loading"
        >
          <LazyWindow {...props} />
        </BaseModal.Suspense>

        <BaseModal.Root {...props}>
          <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Outer">
            <BaseModal.Root {...props}>
              <BaseModal.Dialog
                theme={BaseModalDialogTheme}
                aria-label="Nested"
              />
            </BaseModal.Root>
          </BaseModal.Dialog>
        </BaseModal.Root>
      </>
    );

    const overlays = getLayers().map((layer) => {
      return layer.closest('[data-crm-ui-kit-modal-overlay]');
    });

    expect(overlays).toHaveLength(3);
    expect([...getOverlays()]).toEqual(overlays);
    expect(overlays[2]).toContainElement(document.activeElement as HTMLElement);
  });

  it('should keep one overlay in StrictMode', async () => {
    const { finishLoading, user } = renderPage(Window, { wrapper: StrictMode });

    await user.click(getOpener());

    const [overlay] = getOverlays();

    await finishLoading();

    expect([...getOverlays()]).toEqual([overlay]);
    expect(overlay).toContainElement(screen.getByLabelText('Name'));

    await user.keyboard('{Escape}');

    expect(getOverlays()).toHaveLength(0);
    expect(getLayers()).toHaveLength(0);
  });

  it('should give the overlay of the loader only to the first window', async () => {
    const { finishLoading, user } = renderPage(TwoWindows);

    await user.click(getOpener());

    const [overlay] = getOverlays();

    await finishLoading();

    const overlays = [...getOverlays()];

    expect(overlays).toHaveLength(2);
    expect(overlays).toContain(overlay);
    expect(overlay).toContainElement(screen.getByLabelText('Name'));
  });

  it('should remove the overlay when nothing is shown after the loading', async () => {
    const { finishLoading, user } = renderPage(() => null);

    await user.click(getOpener());

    expect(getOverlays()).toHaveLength(1);

    await finishLoading();

    expect(getOverlays()).toHaveLength(0);
    expect(getLayers()).toHaveLength(0);
  });

  it('should return the focus to the element that opened the loader', async () => {
    const { finishLoading, user } = renderPage();

    await user.click(getOpener());
    await finishLoading();
    await user.keyboard('{Escape}');
    await waitForTimers();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(getOpener()).toHaveFocus();
  });

  it('should not open the window after the loading is interrupted', async () => {
    const { finishLoading, user } = renderPage();

    await user.click(getOpener());
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await finishLoading();
    await waitForTimers();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(getOpener()).toHaveFocus();
  });

  it('should ask to interrupt the loading on a change of the page unless it is turned off', () => {
    const { LazyWindow } = createLazyWindow(Window);
    const onOpenChange = jest.fn();

    const renderLoader = (isCloseOnPageChangeEnabled?: boolean) => (
      <BaseModal.Suspense
        theme={BaseModalDialogTheme}
        aria-label="Loading"
        isOpen
        onOpenChange={onOpenChange}
        isCloseOnPageChangeEnabled={isCloseOnPageChangeEnabled}
      >
        <LazyWindow isOpen onOpenChange={onOpenChange} />
      </BaseModal.Suspense>
    );

    const { rerender } = render(renderLoader(false));

    act(() => emitPageChange());

    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(renderLoader());
    act(() => emitPageChange());

    expect(onOpenChange.mock.calls).toEqual([
      [false, { reason: 'page-change' }],
    ]);
  });

  it('should open the loaded window again without the loader', async () => {
    const { finishLoading, user } = renderPage();

    await user.click(getOpener());
    await finishLoading();
    await user.keyboard('{Escape}');
    await waitForTimers();
    await user.click(getOpener());

    expect(screen.getByRole('dialog', { name: 'Window' })).toHaveFocus();
  });
});
