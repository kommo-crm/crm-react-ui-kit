import React, { StrictMode, useRef } from 'react';
import { render, screen } from '@testing-library/react';

import { addLayer, getLayers } from '@kommo-crm/page-layers/LayerStack';

import { usePageLayer } from '..';
import { type UsePageLayerOptions } from '../usePageLayer.types';

interface PopupProps extends Omit<UsePageLayerOptions, 'ref'> {
  elementKey?: string;
}

const Popup = ({ elementKey, ...options }: PopupProps) => {
  const ref = useRef<HTMLDivElement>(null);

  usePageLayer({ ref, ...options });

  return <div key={elementKey} ref={ref} data-testid="popup" />;
};

describe('usePageLayer', () => {
  it('should add a layer only while the popup is open', () => {
    const { rerender, unmount } = render(<Popup isOpen={false} />);

    expect(getLayers()).toEqual([]);

    rerender(<Popup isOpen />);

    expect(getLayers()).toEqual([screen.getByTestId('popup')]);

    rerender(<Popup isOpen={false} />);

    expect(getLayers()).toEqual([]);

    rerender(<Popup isOpen />);
    unmount();

    expect(getLayers()).toEqual([]);
  });

  it('should follow the element when it is replaced', () => {
    const { rerender, unmount } = render(<Popup elementKey="old" isOpen />);

    rerender(<Popup elementKey="new" isOpen />);

    expect(getLayers()).toEqual([screen.getByTestId('popup')]);

    unmount();

    expect(getLayers()).toEqual([]);
  });

  it('should keep the place in the stack on a rerender', () => {
    const { rerender } = render(<Popup isOpen />);

    const upperLayer = addLayer(document.body);

    rerender(<Popup isOpen />);

    expect(getLayers()).toEqual([screen.getByTestId('popup'), document.body]);

    upperLayer.remove();
  });

  it('should leave one layer in StrictMode', () => {
    const { unmount } = render(<Popup isOpen />, { wrapper: StrictMode });

    expect(getLayers()).toHaveLength(1);

    unmount();

    expect(getLayers()).toEqual([]);
  });
});
