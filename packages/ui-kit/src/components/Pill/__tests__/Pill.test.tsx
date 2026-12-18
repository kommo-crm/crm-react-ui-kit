import React from 'react';
import { render, screen } from '@testing-library/react';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { Pill, PillTheme, type PillProps } from '..';

import '@testing-library/jest-dom';

const TEST_ID = 'Pill';

const renderPill = (props: Partial<PillProps> = {}) => {
  render(<Pill theme={PillTheme} data-testid={TEST_ID} {...props} />);

  return screen.getByTestId(TEST_ID);
};

describe('Pill', () => {
  itFollowsComponentContract({
    component: Pill,
    displayName: 'Pill',
    props: { theme: PillTheme, children: 'Value' },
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

    it('should take the role, tabindex and aria attributes of the consumer', () => {
      const pill = renderPill({
        'children': 'Value',
        'role': 'option',
        'tabIndex': -1,
        'aria-selected': true,
      });

      expect(pill).toHaveAttribute('role', 'option');
      expect(pill).toHaveAttribute('tabindex', '-1');
      expect(pill).toHaveAttribute('aria-selected', 'true');
    });

    it('should put style on the root', () => {
      const pill = renderPill({ children: 'Value', style: { maxWidth: 114 } });

      expect(pill).toHaveStyle({ maxWidth: '114px' });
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
  });
});
