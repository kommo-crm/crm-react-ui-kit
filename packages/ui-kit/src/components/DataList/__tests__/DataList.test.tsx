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

  it('should render term as a label linked to the control via htmlFor', () => {
    render(
      <DataList theme={DataListPrimaryTheme}>
        <DataList.Item>
          <DataList.Term htmlFor="notifications">
            Enable notifications
          </DataList.Term>
          <DataList.Value>
            <input id="notifications" type="checkbox" />
          </DataList.Value>
        </DataList.Item>
      </DataList>
    );

    expect(screen.getByLabelText('Enable notifications')).toBe(
      screen.getByRole('checkbox')
    );
  });

  it('should forward refs and classNames', () => {
    const rootRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLDivElement>();
    const termRef = createRef<HTMLLabelElement>();
    const valueRef = createRef<HTMLDivElement>();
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
    expect(termRef.current?.tagName).toBe('LABEL');
    expect(valueRef.current).toHaveClass('value');
    expect(hintRef.current).toHaveClass('hint');
  });
});
