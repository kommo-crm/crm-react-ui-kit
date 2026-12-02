import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';

import {
  DataList,
  DataListPrimaryTheme,
  useDataListItem,
  type DataListEntry,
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

  describe('compound', () => {
    it('should render dl / dt / dd by default', () => {
      renderDataList({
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

    it('should render plain divs with as="div"', () => {
      const { container } = renderDataList({
        as: 'div',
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

    it('should link the term with the control and the hint', () => {
      const Control = () => {
        const { id, hintId } = useDataListItem();

        return <input id={id} aria-describedby={hintId} />;
      };

      const hintText = 'Provide full name';

      renderDataList({
        as: 'div',
        children: (
          <DataList.Item>
            <DataListTermWithId>Customer name</DataListTermWithId>
            <DataList.Value>
              <Control />
              <DataList.Hint>{hintText}</DataList.Hint>
            </DataList.Value>
          </DataList.Item>
        ),
      });

      const input = screen.getByLabelText('Customer name');
      const hint = screen.getByText(hintText);

      expect(input).toHaveAttribute('aria-describedby', hint.id);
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

    it('should set term width as CSS variable', () => {
      renderDataList({
        termWidth: 200,
      });

      const element = screen.getByTestId(dataTestId);

      expect(
        element.style.getPropertyValue('--crm-ui-kit-data-list-term-width')
      ).toBe('200px');
    });

    it('should mark the term of an invalid item', () => {
      renderDataList({
        as: 'div',
        children: (
          <DataList.Item isInvalid>
            <DataList.Term>Term</DataList.Term>
            <DataList.Value>
              <DataList.Hint>Error</DataList.Hint>
            </DataList.Value>
          </DataList.Item>
        ),
      });

      expect(screen.getByText('Term').parentElement?.className).toMatch(
        /term_invalid/
      );
      expect(screen.getByText('Error').className).not.toMatch(/invalid/);
    });

    it('should show invalidDescription only if enabled and invalid', () => {
      const item = (isInvalid: boolean) => (
        <DataList.Item isInvalid={isInvalid} invalidDescription="Bad value">
          <DataList.Term>Term</DataList.Term>
          <DataList.Value>Value</DataList.Value>
        </DataList.Item>
      );

      const { rerender } = renderDataList({ as: 'div', children: item(true) });

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();

      rerender(
        <DataList theme={DataListPrimaryTheme} as="div" shouldShowErrorTooltip>
          {item(true)}
        </DataList>
      );

      expect(screen.getByRole('alert')).toHaveTextContent('Bad value');

      rerender(
        <DataList theme={DataListPrimaryTheme} as="div" shouldShowErrorTooltip>
          {item(false)}
        </DataList>
      );

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('should let the item override shouldShowErrorTooltip of the list', () => {
      const item = (shouldShowErrorTooltip?: boolean) => (
        <DataList.Item
          isInvalid
          invalidDescription="Bad value"
          shouldShowErrorTooltip={shouldShowErrorTooltip}
        >
          <DataList.Term>Term</DataList.Term>
          <DataList.Value>Value</DataList.Value>
        </DataList.Item>
      );

      const { rerender } = renderDataList({
        as: 'div',
        shouldShowErrorTooltip: true,
        children: item(false),
      });

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();

      rerender(
        <DataList theme={DataListPrimaryTheme} as="div">
          {item(true)}
        </DataList>
      );

      expect(screen.getByRole('alert')).toHaveTextContent('Bad value');
    });

    it('should not set term size variables by default', () => {
      renderDataList({});

      expect(screen.getByTestId(dataTestId)).not.toHaveAttribute('style');
    });
  });

  describe('data', () => {
    it('should render term, value and hint with the contexts', () => {
      const renderTerm = jest.fn(() => 'Work email');
      const renderValue = jest.fn(({ id, hintId, isInvalid, isDisabled }) => (
        <input
          id={id}
          aria-describedby={hintId}
          aria-invalid={isInvalid}
          disabled={isDisabled}
        />
      ));
      const renderHint = jest.fn(({ isInvalid }) =>
        isInvalid ? 'Invalid email' : 'Hint'
      );

      renderDataList({
        as: 'div',
        data: [
          {
            key: 'email',
            source: { name: 'email' },
            renderTerm,
            renderValue,
            renderHint,
            isField: true,
            isInvalid: true,
            isDisabled: true,
          },
        ],
      });

      const input = screen.getByLabelText('Work email');
      const hint = screen.getByText('Invalid email');

      expect(input).toBeDisabled();
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute('aria-describedby', hint.id);
      expect(renderTerm).toHaveBeenCalledWith(
        expect.objectContaining({
          source: { name: 'email' },
          isInvalid: true,
          isDisabled: true,
          id: input.id,
        })
      );
      expect(renderHint).toHaveBeenCalledWith(
        expect.objectContaining({ hintId: hint.id })
      );
    });

    it('should render the term as plain text without isField', () => {
      renderDataList({
        data: [{ key: 'a', renderTerm: () => 'Term' }],
      });

      expect(screen.getByText('Term').tagName).toBe('SPAN');
      expect(screen.queryByLabelText('Term')).not.toBeInTheDocument();
    });

    it('should render the hint container only if renderHint is passed', () => {
      renderDataList({
        data: [
          { key: 'a', renderValue: () => 'A' },
          { key: 'b', renderValue: () => 'B', renderHint: () => 'Hint B' },
        ],
      });

      expect(screen.getByText('A').children).toHaveLength(0);
      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });

    it('should render data before children', () => {
      renderDataList({
        data: [{ key: 'a', renderTerm: () => 'From data' }],
        children: (
          <DataList.Item>
            <DataList.Term>From children</DataList.Term>
          </DataList.Item>
        ),
      });

      const [first, second] = screen.getByTestId(dataTestId).children;

      expect(first).toHaveTextContent('From data');
      expect(second).toHaveTextContent('From children');
    });
  });

  describe('rows rendering', () => {
    const createEntry = (
      key: string,
      renderValue: jest.Mock,
      deps?: unknown[]
    ): DataListEntry => ({
      key,
      renderValue,
      deps,
    });

    it('should not re-render a row if deps are not changed', () => {
      const renderValue = jest.fn(() => 'Value');

      const { rerender } = renderDataList({
        data: [createEntry('a', renderValue, [1])],
      });

      expect(renderValue).toHaveBeenCalledTimes(1);

      rerender(
        <DataList
          data-testid={dataTestId}
          theme={DataListPrimaryTheme}
          data={[createEntry('a', renderValue, [1])]}
        />
      );

      expect(renderValue).toHaveBeenCalledTimes(1);
    });

    it('should re-render a row if deps are changed', () => {
      const renderValue = jest.fn(() => 'Value');

      const { rerender } = renderDataList({
        data: [createEntry('a', renderValue, [1])],
      });

      rerender(
        <DataList
          data-testid={dataTestId}
          theme={DataListPrimaryTheme}
          data={[createEntry('a', renderValue, [2])]}
        />
      );

      expect(renderValue).toHaveBeenCalledTimes(2);
    });

    it('should always re-render a row without deps', () => {
      const renderValue = jest.fn(() => 'Value');

      const { rerender } = renderDataList({
        data: [createEntry('a', renderValue)],
      });

      rerender(
        <DataList
          data-testid={dataTestId}
          theme={DataListPrimaryTheme}
          data={[createEntry('a', renderValue)]}
        />
      );

      expect(renderValue).toHaveBeenCalledTimes(2);
    });

    it('should re-render only the row whose deps are changed', () => {
      const renderFirst = jest.fn(() => 'First');
      const renderSecond = jest.fn(() => 'Second');

      const { rerender } = renderDataList({
        data: [
          createEntry('a', renderFirst, ['a']),
          createEntry('b', renderSecond, ['b']),
        ],
      });

      rerender(
        <DataList
          data-testid={dataTestId}
          theme={DataListPrimaryTheme}
          data={[
            createEntry('a', renderFirst, ['a']),
            createEntry('b', renderSecond, ['b', 'changed']),
          ]}
        />
      );

      expect(renderFirst).toHaveBeenCalledTimes(1);
      expect(renderSecond).toHaveBeenCalledTimes(2);
    });

    /**
     * Guards the manual comparison of the entry in `Row`: a changed field
     * must re-render the row even if `deps` are the same.
     */
    it.each<[string, Partial<DataListEntry>, Partial<DataListEntry>]>([
      [
        'invalidDescription',
        { invalidDescription: 'A' },
        { invalidDescription: 'B' },
      ],
      [
        'shouldShowErrorTooltip',
        { shouldShowErrorTooltip: false },
        { shouldShowErrorTooltip: true },
      ],
      ['isDisabled', { isDisabled: false }, { isDisabled: true }],
      ['isField', { isField: false }, { isField: true }],
      ['renderHint', {}, { renderHint: () => 'Hint' }],
    ])(
      'should re-render a row if %s is changed, even with the same deps',
      (_name, before, after) => {
        const renderValue = jest.fn(() => 'Value');

        const { rerender } = renderDataList({
          data: [{ ...createEntry('a', renderValue, [1]), ...before }],
        });

        rerender(
          <DataList
            data-testid={dataTestId}
            theme={DataListPrimaryTheme}
            data={[{ ...createEntry('a', renderValue, [1]), ...after }]}
          />
        );

        expect(renderValue).toHaveBeenCalledTimes(2);
      }
    );

    it('should re-render a row if isInvalid is changed, even with the same deps', () => {
      const renderValue = jest.fn(() => 'Value');

      const { rerender } = renderDataList({
        data: [{ ...createEntry('a', renderValue, [1]), isInvalid: false }],
      });

      rerender(
        <DataList
          data-testid={dataTestId}
          theme={DataListPrimaryTheme}
          data={[{ ...createEntry('a', renderValue, [1]), isInvalid: true }]}
        />
      );

      expect(renderValue).toHaveBeenCalledTimes(2);
    });
  });
});
