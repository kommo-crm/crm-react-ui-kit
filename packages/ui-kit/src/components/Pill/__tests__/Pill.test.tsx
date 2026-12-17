import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { Pill, PillPrimaryTheme, type PillProps } from '..';

import '@testing-library/jest-dom';

const TEST_ID = 'Pill';

const renderPill = (props: Partial<PillProps> = {}) => {
  const getPill = (nextProps: Partial<PillProps>) => (
    <Pill theme={PillPrimaryTheme} data-testid={TEST_ID} {...nextProps} />
  );

  const { rerender } = render(getPill(props));

  return {
    pill: screen.getByTestId(TEST_ID),
    update: (nextProps: Partial<PillProps>) => rerender(getPill(nextProps)),
  };
};

const getVariable = (element: HTMLElement, name: string) =>
  element.style.getPropertyValue(`--crm-ui-kit-pill-${name}`);

describe('Pill', () => {
  itFollowsComponentContract({
    component: Pill,
    displayName: 'Pill',
    props: { theme: PillPrimaryTheme, children: 'Value' },
  });

  describe('title', () => {
    it.each<[string, React.ReactNode, string]>([
      ['a string', 'Value', 'Value'],
      ['a number', 42, '42'],
      ['zero', 0, '0'],
      ['several text nodes', ['Leads (', 3, ')'], 'Leads (3)'],
    ])('should repeat the text when children is %s', (_, children, title) => {
      const { pill } = renderPill({ children });

      expect(pill).toHaveTextContent(title);
      expect(pill).toHaveAttribute('title', title);
    });

    it.each<[string, React.ReactNode]>([
      ['empty', undefined],
      ['an empty string', ''],
      ['an element', <b key="value">Value</b>],
    ])('should not be set when children is %s', (_, children) => {
      const { pill } = renderPill({ children });

      expect(pill).not.toHaveAttribute('title');
    });

    it.each(['Full value', ''])(
      'should take "%s" passed by the consumer',
      (title) => {
        const { pill } = renderPill({ children: 'Value', title });

        expect(pill).toHaveAttribute('title', title);
      }
    );
  });

  describe('colors of the value', () => {
    it('should override the colors of the theme', () => {
      const { pill } = renderPill({
        backgroundColor: 'rgba(134, 192, 252, 0.3)',
        borderColor: '#86c0fc',
        textColor: '#10599d',
      });

      expect(getVariable(pill, 'value-background-color')).toBe(
        'rgba(134, 192, 252, 0.3)'
      );
      expect(getVariable(pill, 'border-color')).toBe('#86c0fc');
      expect(getVariable(pill, 'color')).toBe('#10599d');
    });

    it.each(['', undefined])('should keep the theme when it is %p', (color) => {
      const { pill } = renderPill({
        backgroundColor: color,
        borderColor: color,
        textColor: color,
      });

      expect(pill.style).toHaveLength(0);
    });

    it('should follow the value without adding new styles to the page', () => {
      const { pill, update } = renderPill({ backgroundColor: '#ff8f92' });
      const stylesCount = document.querySelectorAll('style').length;

      update({ backgroundColor: '#c7db8c' });

      expect(getVariable(pill, 'value-background-color')).toBe('#c7db8c');
      expect(document.querySelectorAll('style')).toHaveLength(stylesCount);

      update({});

      expect(getVariable(pill, 'value-background-color')).toBe('');
    });

    it('should give way to style of the consumer', () => {
      const { pill } = renderPill({
        borderColor: '#86c0fc',
        style: {
          '--crm-ui-kit-pill-border-color': 'red',
          'width': 80,
        } as React.CSSProperties,
      });

      expect(getVariable(pill, 'border-color')).toBe('red');
      expect(pill).toHaveStyle({ width: '80px' });
    });
  });

  it('should not pass its own props to the node', () => {
    const { pill } = renderPill({
      size: 's',
      isFocused: true,
      isInvalid: true,
      isDisabled: true,
    });

    expect(pill.getAttributeNames().sort()).toEqual(['class', 'data-testid']);
  });

  it('should run the handler of the consumer', async () => {
    const onClick = jest.fn();
    const { pill } = renderPill({ children: 'Value', onClick });

    await userEvent.click(pill);

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
