import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';

import { DataList, DataListPrimaryTheme, type DataListItemProps } from '..';

import '@testing-library/jest-dom';

const itemTestId = 'data-list-item';

const renderDataList = (props: Partial<DataListItemProps>) =>
  render(
    <DataList.Root theme={DataListPrimaryTheme}>
      <DataList.Item data-testid={itemTestId} {...props}>
        <DataList.Term>Term</DataList.Term>
        <DataList.Value>Value</DataList.Value>
        <DataList.Hint>Hint</DataList.Hint>
      </DataList.Item>
    </DataList.Root>
  );

describe('DataList', () => {
  it('should expose the root component as DataList.Root', () => {
    expect(DataList.Root).toBe(DataList);
  });

  it('should render term, value and hint', () => {
    renderDataList({});

    expect(screen.getByText('Term')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
    expect(screen.getByText('Hint')).toBeInTheDocument();
  });

  it('should not mark item as disabled by default', () => {
    renderDataList({});

    expect(screen.getByTestId(itemTestId)).not.toHaveAttribute('data-disabled');
  });

  it('should mark item as disabled', () => {
    renderDataList({ isDisabled: true });

    expect(screen.getByTestId(itemTestId)).toHaveAttribute('data-disabled');
  });

  it('should render a description list with term and definitions', () => {
    renderDataList({});

    expect(screen.getByRole('term')).toHaveTextContent('Term');
    expect(screen.getAllByRole('definition')).toHaveLength(2);
  });

  it('should use string term as title', () => {
    renderDataList({});

    expect(screen.getByRole('term')).toHaveAttribute('title', 'Term');
  });

  it('should not set title when term is not a string', () => {
    render(
      <DataList theme={DataListPrimaryTheme}>
        <DataList.Item>
          <DataList.Term>
            <span>Term</span>
          </DataList.Term>
          <DataList.Value>Value</DataList.Value>
        </DataList.Item>
      </DataList>
    );

    expect(screen.getByRole('term')).not.toHaveAttribute('title');
  });

  it('should let title override the term text', () => {
    render(
      <DataList theme={DataListPrimaryTheme}>
        <DataList.Item>
          <DataList.Term title="Full term">Term</DataList.Term>
          <DataList.Value>Value</DataList.Value>
        </DataList.Item>
      </DataList>
    );

    expect(screen.getByRole('term')).toHaveAttribute('title', 'Full term');
  });

  it('should forward refs and classNames', () => {
    const rootRef = createRef<HTMLDListElement>();
    const itemRef = createRef<HTMLDivElement>();
    const termRef = createRef<HTMLElement>();
    const valueRef = createRef<HTMLElement>();
    const hintRef = createRef<HTMLElement>();

    render(
      <DataList ref={rootRef} className="root" theme={DataListPrimaryTheme}>
        <DataList.Item ref={itemRef} className="item">
          <DataList.Term ref={termRef} className="term">
            Term
          </DataList.Term>
          <DataList.Value ref={valueRef} className="value">
            Value
          </DataList.Value>
          <DataList.Hint ref={hintRef} className="hint">
            Hint
          </DataList.Hint>
        </DataList.Item>
      </DataList>
    );

    expect(rootRef.current).toHaveClass('root');
    expect(itemRef.current).toHaveClass('item');
    expect(termRef.current).toHaveClass('term');
    expect(termRef.current?.tagName).toBe('DT');
    expect(valueRef.current).toHaveClass('value');
    expect(hintRef.current).toHaveClass('hint');
  });

  it('should render child elements instead of own ones with asChild', () => {
    const rootRef = createRef<HTMLDListElement>();
    const itemRef = createRef<HTMLDivElement>();
    const termRef = createRef<HTMLElement>();
    const valueRef = createRef<HTMLElement>();
    const hintRef = createRef<HTMLElement>();

    render(
      <DataList
        ref={rootRef}
        className="root"
        theme={DataListPrimaryTheme}
        asChild
      >
        <section className="own-root">
          <DataList.Item ref={itemRef} className="item" isDisabled asChild>
            <article className="own-item">
              <DataList.Term ref={termRef} className="term" asChild>
                <h3 className="own-term">Term</h3>
              </DataList.Term>
              <DataList.Value ref={valueRef} className="value" asChild>
                <p className="own-value">Value</p>
              </DataList.Value>
              <DataList.Hint ref={hintRef} className="hint" asChild>
                <small className="own-hint">Hint</small>
              </DataList.Hint>
            </article>
          </DataList.Item>
        </section>
      </DataList>
    );

    expect(rootRef.current?.tagName).toBe('SECTION');
    expect(rootRef.current).toHaveClass('root', 'own-root');
    expect(itemRef.current?.tagName).toBe('ARTICLE');
    expect(itemRef.current).toHaveClass('item', 'own-item');
    expect(itemRef.current).toHaveAttribute('data-disabled');
    expect(termRef.current?.tagName).toBe('H3');
    expect(termRef.current).toHaveClass('term', 'own-term');
    expect(valueRef.current?.tagName).toBe('P');
    expect(valueRef.current).toHaveClass('value', 'own-value');
    expect(hintRef.current?.tagName).toBe('SMALL');
    expect(hintRef.current).toHaveClass('hint', 'own-hint');
  });
});
