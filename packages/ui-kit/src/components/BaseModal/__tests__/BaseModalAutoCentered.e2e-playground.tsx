import React, { useState } from 'react';

import '@ui-kit/stylesheets/theme.css';

import { BaseModal, BaseModalDialogTheme, useModalCenter } from '..';

const HEIGHTS = [100, 300, 2000];
const CENTERED_HEIGHT = 200;

interface CenterButtonProps {
  onClick: () => void;
}

/**
 * Changes the height of the window and centers it in one click.
 */
const CenterButton = ({ onClick }: CenterButtonProps) => {
  const center = useModalCenter();

  const handleClick = () => {
    onClick();
    center();
  };

  return <button onClick={handleClick}>Center</button>;
};

/**
 * The buttons change the height of the window.
 */
export const AutoCenteredPlayground = (props: {
  isOpen?: boolean;
  isAutoCentered?: boolean;
  isLoading?: boolean;
  /**
   * Distance from the top of the page to the overlay.
   */
  overlayTop?: string;
}) => {
  const { isOpen = true, overlayTop = '0' } = props;

  const [height, setHeight] = useState(HEIGHTS[0]);
  const [isLoading, setIsLoading] = useState(props.isLoading);

  return (
    <>
      <BaseModal.Root isOpen={isOpen} onOpenChange={() => undefined}>
        <BaseModal.Dialog
          theme={{
            ...BaseModalDialogTheme,
            '--crm-ui-kit-base-modal-dialog-overlay-top': overlayTop,
          }}
          aria-label="Window"
          isAutoCentered={props.isAutoCentered}
          isLoading={isLoading}
        >
          <div style={{ height }}>
            {HEIGHTS.map((nextHeight) => (
              <button key={nextHeight} onClick={() => setHeight(nextHeight)}>
                {`${nextHeight} px`}
              </button>
            ))}
            <CenterButton onClick={() => setHeight(CENTERED_HEIGHT)} />
          </div>
        </BaseModal.Dialog>
      </BaseModal.Root>

      <button id="finish-loading" onClick={() => setIsLoading(false)}>
        Finish loading
      </button>
    </>
  );
};
