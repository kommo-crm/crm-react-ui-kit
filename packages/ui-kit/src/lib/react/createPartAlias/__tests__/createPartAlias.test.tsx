import React, { createRef, forwardRef } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { createPartAlias } from '..';

interface PartProps extends React.ComponentPropsWithoutRef<'div'> {
  align?: 'start' | 'center';
}

const Part = forwardRef<HTMLDivElement, PartProps>((props, ref) => {
  const { align = 'start', ...rest } = props;

  return <div {...rest} ref={ref} data-align={align} />;
});

Part.displayName = 'Original.Part';

const Alias = createPartAlias(Part, 'Derived.Part', {
  align: 'center',
  role: 'note',
});

describe('createPartAlias', () => {
  it('should have its own displayName and keep the original one', () => {
    expect(Alias.displayName).toBe('Derived.Part');
    expect(Part.displayName).toBe('Original.Part');
  });

  it('should pass ref and props to the original part', () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <Alias ref={ref} id="part">
        text
      </Alias>
    );

    expect(ref.current).toHaveAttribute('id', 'part');
    expect(ref.current).toHaveTextContent('text');
  });

  it('should apply the defaults', () => {
    render(<Alias />);

    expect(screen.getByRole('note')).toHaveAttribute('data-align', 'center');
  });

  it('should let the consumer override the defaults', () => {
    render(<Alias align="start" role="status" />);

    expect(screen.getByRole('status')).toHaveAttribute('data-align', 'start');
  });

  it('should fall back to the defaults on an explicit undefined', () => {
    render(<Alias align={undefined} role={undefined} />);

    expect(screen.getByRole('note')).toHaveAttribute('data-align', 'center');
  });
});
