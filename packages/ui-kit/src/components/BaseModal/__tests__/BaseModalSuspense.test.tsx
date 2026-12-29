import React, { lazy, useState } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { getLayers } from '@kommo-crm/page-layers/LayerStack';

import '@ui-kit/tests/unit/resizeObserver';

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

/**
 * Window whose code arrives when the test says so.
 */
const createLazyWindow = () => {
  let resolve: () => void = () => undefined;

  const load = jest.fn(() => {
    return new Promise<{ default: typeof Window }>((resolvePromise) => {
      resolve = () => resolvePromise({ default: Window });
    });
  });

  return {
    load,
    LazyWindow: lazy(load),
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

const renderPage = () => {
  const { LazyWindow, ...lazyWindow } = createLazyWindow();

  render(<Page LazyWindow={LazyWindow} />);

  return { ...lazyWindow, user: userEvent.setup() };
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
