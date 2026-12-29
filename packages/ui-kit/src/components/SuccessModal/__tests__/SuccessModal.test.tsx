import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  SuccessModal,
  SuccessModalCloseCrossButtonTheme,
  SuccessModalContentTheme,
  SuccessModalDescriptionTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterActionsTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
  SuccessModalHeaderTitleTheme,
} from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <SuccessModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </SuccessModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <SuccessModal.Dialog theme={SuccessModalDialogTheme}>
      {children}
    </SuccessModal.Dialog>
  </RootWrapper>
);

describe('SuccessModal', () => {
  itFollowsComponentContract({
    component: SuccessModal.Dialog,
    displayName: 'SuccessModal.Dialog',
    props: { theme: SuccessModalDialogTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Header,
    displayName: 'SuccessModal.Header',
    props: { theme: SuccessModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.HeaderTitle,
    displayName: 'SuccessModal.HeaderTitle',
    props: { theme: SuccessModalHeaderTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.CloseCrossButton,
    displayName: 'SuccessModal.CloseCrossButton',
    props: {
      'theme': SuccessModalCloseCrossButtonTheme,
      'aria-label': 'Close',
    },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Description,
    displayName: 'SuccessModal.Description',
    props: { theme: SuccessModalDescriptionTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Content,
    displayName: 'SuccessModal.Content',
    props: { theme: SuccessModalContentTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Footer,
    displayName: 'SuccessModal.Footer',
    props: { theme: SuccessModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.FooterActions,
    displayName: 'SuccessModal.FooterActions',
    props: { theme: SuccessModalFooterActionsTheme },
    wrapper: DialogWrapper,
  });

  it('should hide the check mark from a screen reader', () => {
    render(
      <DialogWrapper>
        <SuccessModal.Content
          theme={SuccessModalContentTheme}
          data-testid="content"
        >
          <SuccessModal.HeaderTitle theme={SuccessModalHeaderTitleTheme}>
            Title
          </SuccessModal.HeaderTitle>
        </SuccessModal.Content>
      </DialogWrapper>
    );

    const icon = screen.getByTestId('content').firstElementChild;

    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon?.nextElementSibling).toHaveTextContent('Title');
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <SuccessModal.Root isDefaultOpen>
        <SuccessModal.Dialog
          theme={SuccessModalDialogTheme}
          aria-label="Window"
        />
      </SuccessModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
