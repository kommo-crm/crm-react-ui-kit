import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { Pill, PillPrimaryTheme, type PillProps } from '..';

import '@testing-library/jest-dom';

const TEST_ID = 'Pill';

const renderPill = (props: Partial<PillProps> = {}) => {
  render(<Pill theme={PillPrimaryTheme} data-testid={TEST_ID} {...props} />);

  return screen.getByTestId(TEST_ID);
};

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
      const pill = renderPill({ children });

      expect(pill).toHaveAttribute('title', title);
    });

    it.each<[string, React.ReactNode]>([
      ['empty', undefined],
      ['an empty string', ''],
      ['an element', <b key="value">Value</b>],
      ['text and an element', ['Leads ', <b key="count">3</b>]],
    ])('should not be set when children is %s', (_, children) => {
      const pill = renderPill({ children });

      expect(pill).not.toHaveAttribute('title');
    });

    it.each<[string, string, React.ReactNode]>([
      ['a string', 'Full value', 'Value'],
      ['an element', 'Full value', <b key="value">Value</b>],
    ])(
      'should be replaced by the title of the consumer when children is %s',
      (_, title, children) => {
        const pill = renderPill({ children, title });

        expect(pill).toHaveAttribute('title', title);
      }
    );

    it('should be removed by an empty title', () => {
      const pill = renderPill({ children: 'Value', title: '' });

      expect(pill).toHaveAttribute('title', '');
    });
  });

  describe('attributes', () => {
    it('should have no role and no tabindex by default', () => {
      const pill = renderPill({ children: 'Value' });

      expect(pill).not.toHaveAttribute('role');
      expect(pill).not.toHaveAttribute('tabindex');
    });

    it('should not pass its own props to the node', () => {
      const pill = renderPill({
        children: 'Value',
        isInvalid: true,
        isDisabled: true,
      });

      expect(pill.getAttributeNames().sort()).toEqual([
        'class',
        'data-testid',
        'title',
      ]);
    });

    it('should not pass the color props to the node as attributes', () => {
      const pill = renderPill({
        children: 'Value',
        backgroundColor: '#10599D',
        color: '#ffffff',
        borderColor: '#10599D',
      });

      expect(pill.getAttributeNames().sort()).toEqual([
        'class',
        'data-testid',
        'style',
        'title',
      ]);
    });
  });

  describe('colors', () => {
    it('should set the color props as CSS variables', () => {
      const pill = renderPill({
        backgroundColor: '#10599D',
        color: '#ffffff',
        borderColor: 'transparent',
      });

      expect(pill.style.getPropertyValue('--crm-ui-kit-pill-layer-color')).toBe(
        '#10599D'
      );
      expect(
        pill.style.getPropertyValue('--crm-ui-kit-pill-background-color')
      ).toBe('');
      expect(pill.style.getPropertyValue('--crm-ui-kit-pill-color')).toBe(
        '#ffffff'
      );
      expect(
        pill.style.getPropertyValue('--crm-ui-kit-pill-border-color')
      ).toBe('transparent');
      expect(pill.style.borderColor).toBe('');
    });

    it('should keep the colors of the theme for empty strings', () => {
      const pill = renderPill({
        backgroundColor: '',
        color: '',
        borderColor: '',
      });

      expect(pill).not.toHaveAttribute('style');
    });

    it('should let the style of the consumer override the color props', () => {
      const pill = renderPill({
        borderColor: '#10599D',
        style: {
          '--crm-ui-kit-pill-border-color': 'red',
        } as React.CSSProperties,
      });

      expect(
        pill.style.getPropertyValue('--crm-ui-kit-pill-border-color')
      ).toBe('red');
    });
  });

  describe('button', () => {
    const renderButton = (props: Partial<PillProps> = {}) => {
      render(
        <Pill
          as="button"
          theme={PillPrimaryTheme}
          data-testid={TEST_ID}
          {...props}
        >
          Value
        </Pill>
      );

      return screen.getByTestId(TEST_ID);
    };

    it('should render a button of the type button', () => {
      const pill = renderButton();

      expect(pill.tagName).toBe('BUTTON');
      expect(pill).toHaveAttribute('type', 'button');
      expect(pill).toBeEnabled();
    });

    it('should let the consumer set the type', () => {
      const pill = renderButton({ type: 'submit' });

      expect(pill).toHaveAttribute('type', 'submit');
    });

    it('should block a click when it is disabled', () => {
      const onClick = jest.fn();
      const pill = renderButton({ isDisabled: true, onClick });

      fireEvent.click(pill);

      expect(pill).toBeDisabled();
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should call onClick when it is enabled', () => {
      const onClick = jest.fn();
      const pill = renderButton({ onClick });

      fireEvent.click(pill);

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('should not set type and disabled on a span', () => {
      const pill = renderPill({ isDisabled: true });

      expect(pill.tagName).toBe('SPAN');
      expect(pill).not.toHaveAttribute('type');
      expect(pill).not.toHaveAttribute('disabled');
    });
  });
});
