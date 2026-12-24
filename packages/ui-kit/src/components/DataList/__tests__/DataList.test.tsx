import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';

import {
  DataList,
  DataListPrimaryTheme,
  useDataListItem,
  type DataListProps,
} from '..';

import '@testing-library/jest-dom';

const dataTestId = 'data-list';

const renderDataList = (props: Partial<DataListProps>) =>
  render(
    <DataList
      data-testid={dataTestId}
      theme={DataListPrimaryTheme}
      {...props}
    />
  );

/**
 * `DataList.Term` that is linked with the control of the closest item.
 */
const DataListTermWithId = ({ children }: { children: React.ReactNode }) => {
  const { id } = useDataListItem();

  return <DataList.Term htmlFor={id}>{children}</DataList.Term>;
};

describe('DataList', () => {
  it('should be defined', () => {
    expect(DataList).toBeDefined();
    expect(DataList.Root).toBe(DataList);
  });

  it('should apply custom properties and forward the ref', () => {
    const ref = createRef<HTMLElement>();
    const className = 'my-class';

    render(
      <DataList
        ref={ref}
        data-testid={dataTestId}
        theme={DataListPrimaryTheme}
        className={className}
      />
    );

    const element = screen.getByTestId(dataTestId);

    expect(ref.current).toBe(element);
    expect(element).toHaveClass(className);
    /**
     * 1. Module className
     * 2. Theme className
     * 3. Additional class `my-class`
     */
    expect(element.classList).toHaveLength(3);
  });

  it('should render dl / dt / dd with as="dl"', () => {
    renderDataList({
      as: 'dl',
      children: (
        <DataList.Item>
          <DataList.Term>Term</DataList.Term>
          <DataList.Value>Value</DataList.Value>
        </DataList.Item>
      ),
    });

    expect(screen.getByTestId(dataTestId).tagName).toBe('DL');
    expect(screen.getByText('Term').closest('dt')).toBeInTheDocument();
    expect(screen.getByText('Value').tagName).toBe('DD');
  });

  it('should render plain divs by default', () => {
    const { container } = renderDataList({
      children: (
        <DataList.Item>
          <DataList.Term>Term</DataList.Term>
          <DataList.Value>Value</DataList.Value>
        </DataList.Item>
      ),
    });

    expect(screen.getByTestId(dataTestId).tagName).toBe('DIV');
    expect(container.querySelector('dt, dd, dl')).toBeNull();
  });

  it('should link the term with the control', () => {
    const Control = () => {
      const { id } = useDataListItem();

      return <input id={id} />;
    };

    renderDataList({
      as: 'div',
      children: (
        <DataList.Item>
          <DataListTermWithId>Customer name</DataListTermWithId>
          <DataList.Value>
            <Control />
          </DataList.Value>
        </DataList.Item>
      ),
    });

    expect(screen.getByLabelText('Customer name')).toBeInTheDocument();
  });

  it('should render the term as plain text without htmlFor', () => {
    renderDataList({
      children: (
        <DataList.Item>
          <DataList.Term>Term</DataList.Term>
        </DataList.Item>
      ),
    });

    expect(screen.getByText('Term').tagName).toBe('SPAN');
    expect(screen.queryByLabelText('Term')).not.toBeInTheDocument();
  });

  it('should give the item flags through the hook', () => {
    const Flags = () => {
      const { isDisabled, isInvalid } = useDataListItem();

      return <span>{`${isDisabled}-${isInvalid}`}</span>;
    };

    renderDataList({
      children: (
        <DataList.Item isDisabled isInvalid>
          <DataList.Value>
            <Flags />
          </DataList.Value>
        </DataList.Item>
      ),
    });

    expect(screen.getByText('true-true')).toBeInTheDocument();
  });

  it('should throw if useDataListItem is used outside DataList.Item', () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    const Broken = () => {
      useDataListItem();

      return null;
    };

    expect(() => render(<Broken />)).toThrow(
      'useDataListItem must be used within DataList.Item'
    );

    consoleError.mockRestore();
  });

  it('should set the title of a string term and allow overriding it', () => {
    renderDataList({
      children: (
        <>
          <DataList.Item>
            <DataList.Term>Short</DataList.Term>
          </DataList.Item>
          <DataList.Item>
            <DataList.Term title="Full text">Cut</DataList.Term>
          </DataList.Item>
        </>
      ),
    });

    expect(screen.getByTitle('Short')).toBeInTheDocument();
    expect(screen.getByTitle('Full text')).toHaveTextContent('Cut');
  });

  it('should mark the term and the item as invalid', () => {
    renderDataList({
      children: (
        <DataList.Item isInvalid data-testid="item">
          <DataList.Term data-testid="term">Term</DataList.Term>
        </DataList.Item>
      ),
    });

    expect(screen.getByTestId('term')).toHaveClass('term_invalid');
    expect(screen.getByTestId('item')).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByTestId('item')).not.toHaveAttribute('data-disabled');
  });

  it('should mark the term and the item as disabled', () => {
    renderDataList({
      children: (
        <DataList.Item isDisabled data-testid="item">
          <DataList.Term data-testid="term">Term</DataList.Term>
        </DataList.Item>
      ),
    });

    expect(screen.getByTestId('term')).toHaveClass('term_disabled');
    expect(screen.getByTestId('item')).toHaveAttribute('data-disabled', 'true');
    expect(screen.getByTestId('item')).not.toHaveAttribute('data-invalid');
  });

  it('should not mark the term of a valid enabled item', () => {
    renderDataList({
      children: (
        <DataList.Item data-testid="item">
          <DataList.Term data-testid="term">Term</DataList.Term>
        </DataList.Item>
      ),
    });

    expect(screen.getByTestId('term')).not.toHaveClass('term_invalid');
    expect(screen.getByTestId('term')).not.toHaveClass('term_disabled');
    expect(screen.getByTestId('item')).not.toHaveAttribute('data-invalid');
  });

  it('should set the term width as a CSS variable', () => {
    renderDataList({ termWidth: 200 });

    expect(
      screen
        .getByTestId(dataTestId)
        .style.getPropertyValue('--crm-ui-kit-data-list-term-width')
    ).toBe('200px');
  });

  it('should treat a numeric string term width as pixels', () => {
    renderDataList({ termWidth: '200' });

    expect(
      screen
        .getByTestId(dataTestId)
        .style.getPropertyValue('--crm-ui-kit-data-list-term-width')
    ).toBe('200px');
  });

  it('should keep a CSS term width with a unit as is', () => {
    renderDataList({ termWidth: '30%' });

    expect(
      screen
        .getByTestId(dataTestId)
        .style.getPropertyValue('--crm-ui-kit-data-list-term-width')
    ).toBe('30%');
  });

  it('should not set the term width variable by default', () => {
    renderDataList({});

    expect(screen.getByTestId(dataTestId)).not.toHaveAttribute('style');
  });
});
