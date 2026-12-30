import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  Modal,
  ModalCrossCloseButtonTheme,
  ModalContentTheme,
  ModalDescriptionTheme,
  ModalDialogSmallTheme,
  ModalFooterActionsTheme,
  ModalFooterTheme,
  ModalHeaderActionsTheme,
  ModalHeaderTheme,
  ModalTitleTheme,
  ModalSubheadingTheme,
  type ModalContentThemeType,
} from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <Modal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </Modal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <Modal.Dialog theme={ModalDialogSmallTheme}>{children}</Modal.Dialog>
  </RootWrapper>
);

const renderWithParts = (
  parts: {
    hasCrossCloseButton?: boolean;
    hasHeaderActions?: boolean;
  } = {}
) => {
  const { hasCrossCloseButton = false, hasHeaderActions = false } = parts;

  return (
    <DialogWrapper>
      <Modal.Header theme={ModalHeaderTheme} data-testid="header">
        <Modal.Title theme={ModalTitleTheme}>Title</Modal.Title>
        {hasHeaderActions && (
          <Modal.HeaderActions theme={ModalHeaderActionsTheme} />
        )}
        {hasCrossCloseButton && (
          <Modal.CrossCloseButton
            theme={ModalCrossCloseButtonTheme}
            aria-label="Close"
          />
        )}
      </Modal.Header>
      <Modal.Subheading theme={ModalSubheadingTheme} data-testid="subheading" />
    </DialogWrapper>
  );
};

const getHeader = () => screen.getByTestId('header');
const getSubheading = () => screen.getByTestId('subheading');

describe('Modal', () => {
  itFollowsComponentContract({
    component: Modal.Dialog,
    displayName: 'Modal.Dialog',
    props: { theme: ModalDialogSmallTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Header,
    displayName: 'Modal.Header',
    props: { theme: ModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Title,
    displayName: 'Modal.Title',
    props: { theme: ModalTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.HeaderActions,
    displayName: 'Modal.HeaderActions',
    props: { theme: ModalHeaderActionsTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.CrossCloseButton,
    displayName: 'Modal.CrossCloseButton',
    props: { 'theme': ModalCrossCloseButtonTheme, 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Subheading,
    displayName: 'Modal.Subheading',
    props: { theme: ModalSubheadingTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Description,
    displayName: 'Modal.Description',
    props: { theme: ModalDescriptionTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Content,
    displayName: 'Modal.Content',
    props: { theme: ModalContentTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.Footer,
    displayName: 'Modal.Footer',
    props: { theme: ModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: Modal.FooterActions,
    displayName: 'Modal.FooterActions',
    props: { theme: ModalFooterActionsTheme },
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
        <Modal.Header theme={ModalHeaderTheme}>
          <Modal.Title theme={ModalTitleTheme}>Title</Modal.Title>
        </Modal.Header>
        <Modal.Description theme={ModalDescriptionTheme}>
          Description
        </Modal.Description>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('dialog', { name: 'Title' });

    expect(dialog).toHaveAccessibleDescription('Description');
  });

  it('should use the custom ids of the title and the description', () => {
    render(
      <DialogWrapper>
        <Modal.Title theme={ModalTitleTheme} id="title">
          Title
        </Modal.Title>
        <Modal.Description theme={ModalDescriptionTheme} id="description">
          Description
        </Modal.Description>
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
      <Modal.Root isOpen onOpenChange={onOpenChange}>
        <Modal.Dialog theme={ModalDialogSmallTheme}>
          <Modal.CrossCloseButton
            theme={ModalCrossCloseButtonTheme}
            aria-label="Cross"
          />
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

    rerender(renderWithParts({ hasCrossCloseButton: true }));

    expect(getHeader().className).not.toBe(headerClassName);

    rerender(renderWithParts());

    expect(getHeader().className).toBe(headerClassName);
  });

  it('should move the subheading away from the buttons only while they are rendered', () => {
    const { rerender } = render(renderWithParts());

    const subheadingClassName = getSubheading().className;

    rerender(renderWithParts({ hasHeaderActions: true }));

    expect(getSubheading().className).not.toBe(subheadingClassName);

    rerender(renderWithParts());

    expect(getSubheading().className).toBe(subheadingClassName);
  });

  it('should let two parts of one window look different', () => {
    const closeContentTheme: ModalContentThemeType = {
      ...ModalContentTheme,
      '--crm-ui-kit-modal-content-spacing': '4px',
    };

    render(
      <DialogWrapper>
        <Modal.Content theme={ModalContentTheme} data-testid="default" />
        <Modal.Content theme={closeContentTheme} data-testid="close" />
      </DialogWrapper>
    );

    expect(screen.getByTestId('default')).toHaveStyle({
      '--crm-ui-kit-modal-content-spacing': '24px',
    });
    expect(screen.getByTestId('close')).toHaveStyle({
      '--crm-ui-kit-modal-content-spacing': '4px',
    });
  });

  it('should explain that a part is used outside of the root', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation();

    expect(() => render(<Modal.Footer theme={ModalFooterTheme} />)).toThrow(
      'Modal.Footer'
    );

    consoleError.mockRestore();
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <Modal.Root isDefaultOpen>
        <Modal.Dialog theme={ModalDialogSmallTheme} aria-label="Window" />
      </Modal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
