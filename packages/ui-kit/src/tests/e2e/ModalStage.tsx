import React from 'react';

export interface ModalStageProps {
  /**
   * Height of the imitated screen.
   */
  height?: number;
  children: React.ReactNode;
}

/**
 * Takes the place under a modal: the screenshot is clipped to the content of
 * the page, and the modal itself is mounted outside of it.
 */
export const ModalStage = ({ height = 400, children }: ModalStageProps) => (
  <div style={{ height }}>{children}</div>
);
