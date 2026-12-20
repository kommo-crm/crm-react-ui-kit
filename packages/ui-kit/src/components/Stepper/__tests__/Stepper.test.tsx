import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { Stepper, StepperPrimaryTheme } from '..';

const steps = [
  { id: 'one', title: 'First' },
  {
    id: 'two',
    title: (
      <>
        Second <strong>step</strong>
      </>
    ),
  },
  { id: 'three', title: 'Third' },
  { id: 'four', title: 'Fourth' },
];
const props = { steps, step: 'two', theme: StepperPrimaryTheme };

describe('Stepper', () => {
  itFollowsComponentContract({
    component: Stepper,
    displayName: 'Stepper',
    props,
  });

  it('keeps the current step controlled and requests only available steps', async () => {
    const user = userEvent.setup();
    const onStepChange = jest.fn();
    const onSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );
    const visitedStepIds = new Set(['three', 'two', 'missing']);
    const view = (step: string) => (
      <form onSubmit={onSubmit}>
        <Stepper
          {...props}
          step={step}
          visitedStepIds={visitedStepIds}
          onStepChange={onStepChange}
        />
      </form>
    );
    const { rerender } = render(view('two'));

    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent(
      'Second step'
    );
    await user.click(screen.getByText('Second'));
    await user.click(screen.getByText('Fourth'));
    await user.click(screen.getByText('3'));
    const separator = screen
      .getAllByRole('listitem')[2]
      .querySelector('svg[aria-hidden="true"]');

    if (!separator) {
      throw new Error('Missing step separator');
    }

    await user.click(separator);
    expect(onStepChange).not.toHaveBeenCalled();
    await user.tab();
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Third' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onStepChange.mock.calls).toEqual([[steps[0]], [steps[2]]]);
    expect(onStepChange.mock.calls[1][0]).toBe(steps[2]);
    await user.click(screen.getByRole('button', { name: 'First' }));
    expect(onStepChange).toHaveBeenCalledTimes(3);
    expect(onStepChange.mock.calls[2][0]).toBe(steps[0]);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent(
      'Second step'
    );
    rerender(view('three'));
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent(
      '3Third'
    );
    rerender(view('one'));
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent(
      '1First'
    );
    expect(
      screen.getByRole('button', { name: 'Second step' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Third' }).closest('li')
    ).toHaveTextContent('3Third');
    expect(
      screen.queryByRole('button', { name: 'Fourth' })
    ).not.toBeInTheDocument();
  });

  it('forwards root attributes and respects a cancelled click during capture', async () => {
    const ref = React.createRef<HTMLOListElement>();
    const user = userEvent.setup();
    const onStepChange = jest.fn();
    const handleClickCapture = jest.fn((event: React.MouseEvent) =>
      event.preventDefault()
    );
    const { rerender } = render(
      <Stepper
        {...props}
        ref={ref}
        className="consumer"
        aria-label="Progress"
        onClickCapture={handleClickCapture}
        onStepChange={onStepChange}
      />
    );
    const list = screen.getByRole('list', { name: 'Progress' });

    expect(list.tagName).toBe('OL');
    expect(ref.current).toBe(list);
    expect(list).toHaveClass('consumer');
    await user.click(screen.getByRole('button', { name: 'First' }));
    expect(handleClickCapture).toHaveBeenCalledTimes(1);
    expect(onStepChange).not.toHaveBeenCalled();
    rerender(<Stepper {...props} onStepChange={onStepChange} />);
    await user.click(screen.getByRole('button', { name: 'First' }));
    expect(onStepChange).toHaveBeenCalledTimes(1);
  });

  it('shows progress without navigation when the callback is omitted', async () => {
    const user = userEvent.setup();

    render(<Stepper {...props} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    const items = screen.getAllByRole('listitem');

    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent(/^First$/);
    expect(items[1]).toHaveTextContent(/^2Second step$/);
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('handles empty lists, unknown IDs and changes to the ordered steps', () => {
    const onStepChange = jest.fn();
    const { rerender } = render(<Stepper {...props} steps={[]} />);

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    rerender(
      <Stepper
        {...props}
        step="missing"
        visitedStepIds={new Set(['one', 'missing'])}
        onStepChange={onStepChange}
      />
    );
    expect(
      screen.queryByRole('listitem', { current: 'step' })
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'First' })).toBeInTheDocument();
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent)
    ).toEqual(['1First', '2Second step', '3Third', '4Fourth']);
    rerender(<Stepper {...props} steps={[steps[2]]} step="three" />);
    expect(
      within(screen.getByRole('list')).getAllByRole('listitem')
    ).toHaveLength(1);
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent(
      '1Third'
    );
  });

  it.each([1, 6, 7])(
    'numbers all %i steps and separates adjacent items',
    (count) => {
      const ordered = Array.from({ length: count }, (_, index) => ({
        id: String(index),
        title: 'Label',
      }));

      render(<Stepper steps={ordered} step="0" theme={StepperPrimaryTheme} />);

      const items = screen.getAllByRole('listitem');

      expect(items).toHaveLength(count);
      items.forEach((item, index) => {
        expect(item.textContent).toBe(`${index + 1}Label`);
        expect(item.querySelectorAll('svg')).toHaveLength(index === 0 ? 0 : 1);
      });
    }
  );
});
