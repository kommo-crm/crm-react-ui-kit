import React, { Component, type ReactNode, useEffect } from 'react';

interface ErrorBoundaryProps {
  onError: (error: unknown) => void;
  children: ReactNode;
}

class ErrorBoundary extends Component<ErrorBoundaryProps> {
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  state = { hasError: false };

  componentDidCatch(error: unknown) {
    this.props.onError(error);
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

interface ShownModalProps extends ErrorBoundaryProps {
  isOpen: boolean;
  /**
   * Called when React has applied the closing.
   */
  onClosed: () => void;
}

export const ShownModal = (props: ShownModalProps) => {
  const { isOpen, onClosed, onError, children } = props;

  useEffect(() => {
    if (!isOpen) {
      onClosed();
    }
  }, [isOpen, onClosed]);

  return <ErrorBoundary onError={onError}>{children}</ErrorBoundary>;
};
