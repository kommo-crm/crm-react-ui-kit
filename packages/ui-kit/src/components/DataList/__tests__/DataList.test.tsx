import React, { createRef, type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import {
  DataList,
  DataListHintTheme,
  DataListItemTheme,
  DataListTermTheme,
  type DataListHintProps,
  type DataListItemProps,
  type DataListTermProps,
} from '..';

import '@testing-library/jest-dom';

const itemTestId = 'data-list-item';

interface PartProps {
  item?: Partial<DataListItemProps>;
  term?: Partial<DataListTermProps>;
  hint?: Partial<DataListHintProps>;
}

const renderDataList = ({ item, term, hint }: PartProps = {}) =>
  render(
    <DataList.Root>
      <DataList.Item
        data-testid={itemTestId}
        theme={DataListItemTheme}
        {...item}
      >
        <DataList.Term theme={DataListTermTheme} {...term}>
          {term?.children ?? 'Term'}
        </DataList.Term>
        <DataList.Value>Value</DataList.Value>
        <DataList.Hint theme={DataListHintTheme} {...hint}>
          Hint
        </DataList.Hint>
      </DataList.Item>
    </DataList.Root>
  );

const ItemWrapper = ({ children }: { children: ReactNode }) => (
  <DataList.Item theme={DataListItemTheme}>{children}</DataList.Item>
);

describe('DataList', () => {
  itFollowsComponentContract({
    component: DataList,
    displayName: 'DataList',
    props: {},
  });

  itFollowsComponentContract({
    component: DataList.Item,
    displayName: 'DataList.Item',
    props: { theme: DataListItemTheme },
  });

  itFollowsComponentContract({
    component: DataList.Term,
    displayName: 'DataList.Term',
    props: { theme: DataListTermTheme, children: 'Term' },
    wrapper: ItemWrapper,
  });

  itFollowsComponentContract({
    component: DataList.Value,
    displayName: 'DataList.Value',
    props: { children: 'Value' },
  });

  itFollowsComponentContract({
    component: DataList.Hint,
    displayName: 'DataList.Hint',
    props: { theme: DataListHintTheme, children: 'Hint' },
    wrapper: ItemWrapper,
  });

  it('should expose the root component as DataList.Root', () => {
    expect(DataList.Root).toBe(DataList);
  });

  it('should render term, value and hint', () => {
    renderDataList();

    expect(screen.getByText('Term')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
    expect(screen.getByText('Hint')).toBeInTheDocument();
  });

  it('should render a description list with term and definitions', () => {
    renderDataList();

    expect(screen.getByRole('term')).toHaveTextContent('Term');
    expect(screen.getAllByRole('definition')).toHaveLength(2);
  });

  it('should give each part the variables of its own theme only', () => {
    renderDataList();

    const themes = [
      [screen.getByTestId(itemTestId), DataListItemTheme],
      [screen.getByText('Term'), DataListTermTheme],
      [screen.getByText('Hint'), DataListHintTheme],
    ] as const;
    const names = themes.flatMap(([, theme]) => Object.keys(theme));

    for (const [element, theme] of themes) {
      const style = getComputedStyle(element);

      expect(names.filter((name) => style.getPropertyValue(name))).toEqual(
        Object.keys(theme)
      );
    }
  });

  describe('title of the term', () => {
    it('should use string term as title', () => {
      renderDataList();

      expect(screen.getByRole('term')).toHaveAttribute('title', 'Term');
    });

    it('should not set title when term is not a string', () => {
      renderDataList({ term: { children: <span>Term</span> } });

      expect(screen.getByRole('term')).not.toHaveAttribute('title');
    });

    it('should let title override the term text', () => {
      renderDataList({ term: { title: 'Full term' } });

      expect(screen.getByRole('term')).toHaveAttribute('title', 'Full term');
    });
  });

  describe('truncation of the hint', () => {
    it('should wrap the whole hint by default', () => {
      renderDataList();

      const hint = screen.getByText('Hint');

      expect(hint).not.toHaveClass('ellipsis');
      expect(hint).not.toHaveClass('line_clamp');
    });

    it('should keep the hint in one line with isEllipsis', () => {
      renderDataList({ hint: { isEllipsis: true } });

      expect(screen.getByText('Hint')).toHaveClass('ellipsis');
    });

    it('should truncate the hint after maxRows lines', () => {
      renderDataList({ hint: { maxRows: 2 } });

      expect(screen.getByText('Hint')).toHaveClass('line_clamp');
    });
  });

  describe('isDisabled', () => {
    it('should not dim the item by default', () => {
      renderDataList();

      expect(screen.getByTestId(itemTestId)).not.toHaveAttribute(
        'data-disabled'
      );
      expect(screen.getByText('Term')).not.toHaveClass('disabled');
      expect(screen.getByText('Hint')).not.toHaveClass('disabled');
    });

    it('should mark the item and dim the term and the hint only', () => {
      renderDataList({ item: { isDisabled: true } });

      expect(screen.getByTestId(itemTestId)).toHaveAttribute('data-disabled');
      expect(screen.getByTestId(itemTestId)).not.toHaveClass('disabled');
      expect(screen.getByText('Term')).toHaveClass('disabled');
      expect(screen.getByText('Value')).not.toHaveClass('disabled');
      expect(screen.getByText('Hint')).toHaveClass('disabled');
    });

    it('should dim the term and the hint inside a wrapper of the consumer', () => {
      const PhoneTerm = () => (
        <div>
          <DataList.Term theme={DataListTermTheme}>Phone</DataList.Term>
        </div>
      );

      render(
        <DataList>
          <DataList.Item theme={DataListItemTheme} isDisabled>
            <PhoneTerm />
            <DataList.Value>Value</DataList.Value>
            <div>
              <DataList.Hint theme={DataListHintTheme}>Hint</DataList.Hint>
            </div>
          </DataList.Item>
        </DataList>
      );

      expect(screen.getByText('Phone')).toHaveClass('disabled');
      expect(screen.getByText('Hint')).toHaveClass('disabled');
    });
  });

  it.each([
    [
      'DataList.Term',
      <DataList.Term key="term" theme={DataListTermTheme}>
        Term
      </DataList.Term>,
    ],
    [
      'DataList.Hint',
      <DataList.Hint key="hint" theme={DataListHintTheme}>
        Hint
      </DataList.Hint>,
    ],
  ])('should throw when %s is used outside an item', (name, part) => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => render(<DataList>{part}</DataList>)).toThrow(
      `\`${name}\` must be used within \`DataList.Item\``
    );

    jest.mocked(console.error).mockRestore();
  });

  it('should render child elements instead of own ones with asChild', () => {
    const rootRef = createRef<HTMLDListElement>();
    const itemRef = createRef<HTMLDivElement>();
    const termRef = createRef<HTMLElement>();
    const valueRef = createRef<HTMLElement>();
    const hintRef = createRef<HTMLElement>();

    render(
      <DataList ref={rootRef} className="root" asChild>
        <section className="own-root">
          <DataList.Item
            ref={itemRef}
            className="item-custom"
            theme={DataListItemTheme}
            isDisabled
            asChild
          >
            <article className="own-item">
              <DataList.Term
                ref={termRef}
                className="term-custom"
                theme={DataListTermTheme}
                asChild
              >
                <h3 className="own-term">Term</h3>
              </DataList.Term>
              <DataList.Value ref={valueRef} className="value-custom" asChild>
                <p className="own-value">Value</p>
              </DataList.Value>
              <DataList.Hint
                ref={hintRef}
                className="hint-custom"
                theme={DataListHintTheme}
                asChild
              >
                <small className="own-hint">Hint</small>
              </DataList.Hint>
            </article>
          </DataList.Item>
        </section>
      </DataList>
    );

    expect(rootRef.current?.tagName).toBe('SECTION');
    expect(rootRef.current).toHaveClass('data_list', 'root', 'own-root');
    expect(itemRef.current?.tagName).toBe('ARTICLE');
    expect(itemRef.current).toHaveClass('item', 'item-custom', 'own-item');
    expect(itemRef.current).toHaveAttribute('data-disabled');
    expect(termRef.current?.tagName).toBe('H3');
    expect(termRef.current).toHaveClass(
      'term',
      'disabled',
      'term-custom',
      'own-term'
    );
    expect(valueRef.current?.tagName).toBe('P');
    expect(valueRef.current).toHaveClass('value', 'value-custom', 'own-value');
    expect(hintRef.current?.tagName).toBe('SMALL');
    expect(hintRef.current).toHaveClass(
      'hint',
      'disabled',
      'hint-custom',
      'own-hint'
    );
  });
});
