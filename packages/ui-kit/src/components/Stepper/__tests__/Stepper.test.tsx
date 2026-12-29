import React, { Fragment, type ReactNode, useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { Stepper } from '../Stepper';
import { StepperPrimaryTheme as theme } from '../Stepper.themes';
import { StepperItemTheme as itemTheme } from '../components/Item';

const ids = ['a', 'b', 'c', 'd'];

const items = (list = ids) =>
  list.map((id) => (
    <Stepper.Item key={id} value={id} theme={itemTheme}>
      {id.toUpperCase()}
    </Stepper.Item>
  ));

/**
 * Returns each step as its text, with ` btn` for a button label and
 * ` current` for the label with `aria-current="step"`.
 */
const view = () =>
  screen.getAllByRole('listitem').map((item) => {
    const button = within(item).queryByRole('button') ? ' btn' : '';
    const current = item.querySelector('[aria-current="step"]')
      ? ' current'
      : '';

    return `${item.textContent}${button}${current}`;
  });

const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }));

describe('Stepper', () => {
  itFollowsComponentContract({
    component: Stepper,
    displayName: 'Stepper',
    props: { theme, value: 'b', children: items() },
  });

  itFollowsComponentContract({
    component: Stepper.Item,
    displayName: 'Stepper.Item',
    props: { theme: itemTheme, value: 'a', children: 'A' },
    wrapper: ({ children }) => (
      <Stepper theme={theme} value="a">
        {children}
      </Stepper>
    ),
  });

  it('gives each part its own theme', () => {
    render(
      <Stepper theme={theme} value="a">
        {items(['a'])}
      </Stepper>
    );

    const list = getComputedStyle(screen.getByRole('list'));
    const item = getComputedStyle(screen.getByRole('listitem'));

    expect(list.getPropertyValue('--crm-ui-kit-stepper-spacing')).toBe('12px');
    expect(list.getPropertyValue('--crm-ui-kit-stepper-item-font')).toBe('');
    expect(item.getPropertyValue('--crm-ui-kit-stepper-item-font')).toBe(
      'PT Sans'
    );
  });

  describe('controlled', () => {
    it('stores nothing: a refused step and a return without history', async () => {
      const onChange = jest.fn();
      const { rerender } = render(
        <Stepper theme={theme} value="c" onChange={onChange}>
          {items()}
        </Stepper>
      );

      expect(view()).toEqual(['A btn', 'B btn', '3C btn current', '4D']);
      await press('A');
      expect(onChange.mock.calls).toEqual([['a']]);
      expect(view()).toEqual(['A btn', 'B btn', '3C btn current', '4D']);
      rerender(
        <Stepper theme={theme} value="a" onChange={onChange}>
          {items()}
        </Stepper>
      );
      expect(view()).toEqual(['1A btn current', '2B', '3C', '4D']);
      await press('A');
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('takes the history from the parent and ignores foreign values', () => {
      const handleChange = jest.fn();

      render(
        <Stepper
          theme={theme}
          value="a"
          visitedValues={['b', 'c', 'x']}
          onChange={handleChange}
        >
          {items()}
        </Stepper>
      );

      expect(view()).toEqual(['1A btn current', '2B btn', '3C btn', '4D']);
    });

    it('is read-only without onChange', async () => {
      const user = userEvent.setup();

      render(
        <Stepper theme={theme} value="b" visitedValues={['c']}>
          {items()}
        </Stepper>
      );
      expect(view()).toEqual(['A', '2B current', '3C', '4D']);
      await user.tab();
      expect(document.body).toHaveFocus();
    });

    it('has no current and no completed step for an unknown value', () => {
      const handleChange = jest.fn();

      render(
        <Stepper
          theme={theme}
          value="missing"
          visitedValues={['a']}
          onChange={handleChange}
        >
          {items()}
        </Stepper>
      );

      expect(view()).toEqual(['1A btn', '2B', '3C', '4D']);
    });
  });

  describe('uncontrolled', () => {
    it('keeps the current step and the history itself', async () => {
      const onChange = jest.fn();

      render(
        <Stepper theme={theme} defaultValue="c" onChange={onChange}>
          {items()}
        </Stepper>
      );
      await press('A');
      expect(view()).toEqual(['1A btn current', '2B btn', '3C btn', '4D']);
      await press('B');
      expect(view()).toEqual(['A btn', '2B btn current', '3C btn', '4D']);
      await press('C');
      expect(view()).toEqual(['A btn', 'B btn', '3C btn current', '4D']);
      expect(onChange.mock.calls).toEqual([['a'], ['b'], ['c']]);
    });

    it('starts with defaultVisitedValues, ignores later defaults and resets with key', async () => {
      const App = ({ id, start }: { id: string; start: string }) => (
        <Stepper
          key={id}
          theme={theme}
          defaultValue={start}
          defaultVisitedValues={['d']}
        >
          {items()}
        </Stepper>
      );
      const { rerender } = render(<App id="1" start="b" />);

      expect(view()).toEqual(['A btn', '2B btn current', '3C', '4D btn']);
      await press('A');
      expect(view()).toEqual(['1A btn current', '2B btn', '3C', '4D btn']);
      await press('D');
      rerender(<App id="1" start="a" />);
      expect(view()).toEqual(['A btn', 'B btn', 'C btn', '4D btn current']);
      rerender(<App id="2" start="a" />);
      expect(view()).toEqual(['1A btn current', '2B', '3C', '4D btn']);
    });
  });

  it('stays in the mode it was mounted in', () => {
    const { rerender } = render(
      <Stepper key="uncontrolled" theme={theme} defaultValue="c">
        {items()}
      </Stepper>
    );

    rerender(
      <Stepper key="uncontrolled" theme={theme} value="a">
        {items()}
      </Stepper>
    );
    expect(view()).toEqual(['A btn', 'B btn', '3C btn current', '4D']);
    rerender(
      <Stepper key="controlled" theme={theme} value="c">
        {items()}
      </Stepper>
    );
    rerender(
      <Stepper key="controlled" theme={theme} defaultValue="a">
        {items()}
      </Stepper>
    );
    expect(view()).toEqual(['1A', '2B', '3C', '4D']);
  });

  it('is a list with the number, the check and the arrow hidden from assistive technology', () => {
    render(
      <Stepper theme={theme} value="b">
        {items()}
      </Stepper>
    );

    const icons = document.querySelectorAll('svg');

    /**
     * An explicit role: Safari drops the implicit one from a list without
     * markers.
     */
    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
    expect(icons).toHaveLength(4);
    [...icons, screen.getByText('2')].forEach((element) => {
      expect(element.closest('[aria-hidden="true"]')).toBeInTheDocument();
    });
  });

  it('accepts an empty string as the current value', () => {
    const handleChange = jest.fn();
    const { rerender } = render(
      <Stepper theme={theme} value="" onChange={handleChange}>
        {items(['a', 'b'])}
      </Stepper>
    );

    expect(view()).toEqual(['1A', '2B']);
    rerender(
      <Stepper theme={theme} value="" onChange={handleChange}>
        {items(['', 'b'])}
      </Stepper>
    );
    expect(view()).toEqual(['1 btn current', '2B']);
    rerender(
      <Stepper theme={theme} value="b" onChange={handleChange}>
        {items(['', 'b'])}
      </Stepper>
    );
    expect(view()).toEqual([' btn', '2B btn current']);
  });

  describe('steps', () => {
    it('numbers inserted, reordered and removed steps and keeps the history by value', () => {
      const props = {
        theme,
        value: 'b',
        visitedValues: ['a', 'b', 'c'],
        onChange: jest.fn(),
      };
      const { rerender } = render(
        <Stepper {...props}>{items(['a', 'b', 'c'])}</Stepper>
      );

      rerender(<Stepper {...props}>{items(['a', 'b', 'x', 'c'])}</Stepper>);
      expect(view()).toEqual(['A btn', '2B btn current', '3X', '4C btn']);
      rerender(<Stepper {...props}>{items(['c', 'b', 'a'])}</Stepper>);
      expect(view()).toEqual(['C btn', '2B btn current', '3A btn']);
      rerender(<Stepper {...props}>{items(['a', 'c'])}</Stepper>);
      expect(view()).toEqual(['1A btn', '2C btn']);
      rerender(<Stepper {...props}>{[]}</Stepper>);
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    });

    it('reads conditions, arrays and fragments', () => {
      render(
        <Stepper theme={theme} value="b">
          {false}
          <Stepper.Item value="a" theme={itemTheme}>
            A
          </Stepper.Item>
          <>
            {items(['b'])}
            <Fragment>{items(['c'])}</Fragment>
          </>
          {null}
        </Stepper>
      );

      expect(view()).toEqual(['A', '2B current', '3C']);
    });

    it('reads items inside wrappers of any depth', async () => {
      const Wrapper = ({ children }: { children: ReactNode }) => (
        <>{children}</>
      );
      const onChange = jest.fn();

      render(
        <Stepper theme={theme} defaultValue="c" onChange={onChange}>
          <Wrapper>
            <Stepper.Item value="a" theme={itemTheme}>
              A
            </Stepper.Item>
          </Wrapper>
          <Wrapper>
            <Wrapper>{items(['b'])}</Wrapper>
          </Wrapper>
          <Stepper.Item value="c" theme={itemTheme}>
            C
          </Stepper.Item>
        </Stepper>
      );

      expect(view()).toEqual(['A btn', 'B btn', '3C btn current']);

      await userEvent.click(screen.getByRole('button', { name: 'B' }));

      expect(onChange).toHaveBeenCalledWith('b');
      expect(view()).toEqual(['A btn', '2B btn current', '3C btn']);
    });

    it('throws for an item that another component renders', () => {
      const Wrapped = () => (
        <Stepper.Item value="a" theme={itemTheme}>
          A
        </Stepper.Item>
      );

      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      expect(() =>
        render(
          <Stepper theme={theme} value="a">
            <Wrapped />
          </Stepper>
        )
      ).toThrow('must be in the JSX inside `Stepper`');
      jest.restoreAllMocks();
    });

    it.each([1, 6, 7])('separates all %i steps', (count) => {
      const values = Array.from({ length: count }, (_, index) => String(index));

      render(
        <Stepper theme={theme} value="0">
          {values.map((value) => (
            <Stepper.Item key={value} value={value} theme={itemTheme}>
              Label
            </Stepper.Item>
          ))}
        </Stepper>
      );

      screen.getAllByRole('listitem').forEach((item, index) => {
        expect(item.textContent).toBe(`${index + 1}Label`);
        expect(item.querySelectorAll('svg')).toHaveLength(index === 0 ? 0 : 1);
      });
    });
  });

  describe('selection', () => {
    it('keeps the focus on the selected step', async () => {
      const user = userEvent.setup();

      const App = () => {
        const [value, setValue] = useState('c');
        const handleChange = (next: string) => setValue(next);

        return (
          <Stepper
            theme={theme}
            value={value}
            visitedValues={ids}
            onChange={handleChange}
          >
            {items()}
          </Stepper>
        );
      };

      render(<App />);
      await user.tab();
      await user.keyboard('{Enter}');
      expect(
        screen.getByRole('button', { current: 'step', name: 'A' })
      ).toHaveFocus();
      await user.tab();
      await user.keyboard(' ');
      expect(
        screen.getByRole('button', { current: 'step', name: 'B' })
      ).toHaveFocus();
    });

    it('ignores the arrow and the number, does not submit a form and respects a cancelled click', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      const onSubmit = jest.fn((event: React.FormEvent) =>
        event.preventDefault()
      );
      const handleClickCapture = jest.fn((event: React.MouseEvent) =>
        event.preventDefault()
      );
      const { rerender } = render(
        <form onSubmit={onSubmit}>
          <Stepper
            theme={theme}
            value="c"
            onChange={onChange}
            onClickCapture={handleClickCapture}
          >
            {items()}
          </Stepper>
        </form>
      );

      await press('A');
      expect(handleClickCapture).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();
      rerender(
        <form onSubmit={onSubmit}>
          <Stepper
            theme={theme}
            value="c"
            visitedValues={['d']}
            onChange={onChange}
          >
            {items()}
          </Stepper>
          <button type="submit">Send</button>
        </form>
      );
      await user.click(screen.getByText('4'));
      await user.click(
        screen.getAllByRole('listitem')[1].querySelector('svg') as Element
      );
      expect(onChange).not.toHaveBeenCalled();
      await press('B');
      expect(onChange.mock.calls).toEqual([['b']]);
      expect(onSubmit).not.toHaveBeenCalled();
      await press('Send');
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
  });
});
