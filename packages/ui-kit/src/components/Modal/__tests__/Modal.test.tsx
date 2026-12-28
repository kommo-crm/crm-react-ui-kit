import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import { Modal, ModalSmallTheme } from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <Modal.Root theme={ModalSmallTheme} isOpen onOpenChange={() => undefined}>
    {children}
  </Modal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <Modal.Dialog>{children}</Modal.Dialog>
  </RootWrapper>
);

const renderWithParts = (
  parts: {
    hasCloseCrossButton?: boolean;
    hasAsideContent?: boolean;
  } = {}
) => {
  const { hasCloseCrossButton = false, hasAsideContent = false } = parts;

  return (
    <DialogWrapper>
      <Modal.Header data-testid="header">
        <Modal.HeaderTitle>Title</Modal.HeaderTitle>
        {hasCloseCrossButton && <Modal.CloseCrossButton aria-label="Close" />}
      </Modal.Header>
      {hasAsideContent && <Modal.AsideContent />}
    </DialogWrapper>
  );
};

const getHeader = () => screen.getByTestId('header');

describe('Modal', () => {
  itFollowsComponentContract({
    component: Modal.Dialog,
    displayName: 'Modal.Dialog',
    props: {},
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Header,
    displayName: 'Modal.Header',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.HeaderTitle,
    displayName: 'Modal.HeaderTitle',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.HeaderActions,
    displayName: 'Modal.HeaderActions',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.CloseCrossButton,
    displayName: 'Modal.CloseCrossButton',
    props: { 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Subheading,
    displayName: 'Modal.Subheading',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Description,
    displayName: 'Modal.Description',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Content,
    displayName: 'Modal.Content',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.AsideContent,
    displayName: 'Modal.AsideContent',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Footer,
    displayName: 'Modal.Footer',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.FooterActions,
    displayName: 'Modal.FooterActions',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Close,
    displayName: 'Modal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: DialogWrapper,
  });

  it('should name and describe the dialog by its parts', () => {
    render(
      <DialogWrapper>
        <Modal.Header>
          <Modal.HeaderTitle>Title</Modal.HeaderTitle>
        </Modal.Header>
        <Modal.Description>Description</Modal.Description>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('dialog', { name: 'Title' });

    expect(dialog).toHaveAccessibleDescription('Description');
  });

  it('should use the custom ids of the title and the description', () => {
    render(
      <DialogWrapper>
        <Modal.HeaderTitle id="title">Title</Modal.HeaderTitle>
        <Modal.Description id="description">Description</Modal.Description>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('dialog');

    expect(dialog).toHaveAttribute('aria-labelledby', 'title');
    expect(dialog).toHaveAttribute('aria-describedby', 'description');
  });

  it('should close by the cross and by Modal.Close', async () => {
    const onOpenChange = jest.fn();
    const user = userEvent.setup();

    render(
      <Modal.Root theme={ModalSmallTheme} isOpen onOpenChange={onOpenChange}>
        <Modal.Dialog>
          <Modal.CloseCrossButton aria-label="Cross" />
          <Modal.Close>Cancel</Modal.Close>
        </Modal.Dialog>
      </Modal.Root>
    );

    await user.click(screen.getByRole('button', { name: 'Cross' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onOpenChange.mock.calls).toEqual([
      [false, { reason: 'close' }],
      [false, { reason: 'close' }],
    ]);
  });

  it('should leave room for the cross only while it is rendered', () => {
    const { rerender } = render(renderWithParts());

    const headerClassName = getHeader().className;

    rerender(renderWithParts({ hasCloseCrossButton: true }));

    expect(getHeader().className).not.toBe(headerClassName);

    rerender(renderWithParts());

    expect(getHeader().className).toBe(headerClassName);
  });

  it('should leave room for the side content only while it is rendered', () => {
    const { rerender } = render(renderWithParts());

    const dialogClassName = screen.getByRole('dialog').className;

    rerender(renderWithParts({ hasAsideContent: true }));

    expect(screen.getByRole('dialog').className).not.toBe(dialogClassName);

    rerender(renderWithParts());

    expect(screen.getByRole('dialog').className).toBe(dialogClassName);
  });

  it('should explain that a part is used outside of the root', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation();

    expect(() => render(<Modal.Footer />)).toThrow('Modal.Footer');

    consoleError.mockRestore();
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <Modal.Root theme={ModalSmallTheme} isDefaultOpen>
        <Modal.Dialog aria-label="Window" />
      </Modal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
