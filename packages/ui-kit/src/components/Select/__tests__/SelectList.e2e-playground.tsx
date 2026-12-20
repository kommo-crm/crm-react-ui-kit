import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import {
  Select,
  SelectArrowTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
} from '..';
import { SelectItem } from '../Select.types';

import {
  CONSUMER_TOP,
  LIST_CLASS_NAME,
  SELECT_CLASS_NAME,
  type SelectListScenario,
  type SelectListTestProps,
  VIEWPORT_HEIGHT,
} from './SelectList.e2e-constants';

const createItems = (count: number): SelectItem[] =>
  Array.from({ length: count }, (_, index) => ({
    value: `option${index + 1}`,
    option: `Option ${index + 1}`,
  }));

const longItems: SelectItem[] = [
  {
    value: 'es',
    option: 'Fecha límite personalizada para la respuesta del agente',
  },
  {
    value: 'pt',
    option: 'Prazo personalizado para a resposta do agente de inteligência',
  },
  { value: 'word', option: 'Supercalifragilisticexpialidocious-deadline' },
  ...createItems(9),
];

/**
 * Two classes, like the consumer rules that move the list under the button:
 * they outweigh the single class of the list.
 */
const consumerStyles = `
  .${SELECT_CLASS_NAME} .${LIST_CLASS_NAME} {
    top: ${CONSUMER_TOP}px;
  }
`;

interface TestSelectProps {
  items: SelectItem[];
  footer?: React.ReactNode;
  isFlipAllowed?: boolean;
  isOpenedByDefault?: boolean;
  isFooterFirst?: boolean;
}

/**
 * Footer content that renders nothing, as a footer shown on a condition does.
 */
const EmptyFooter = () => {
  return null;
};

const TestSelect = (props: TestSelectProps) => {
  const {
    items,
    footer,
    isFlipAllowed,
    isOpenedByDefault = true,
    isFooterFirst,
  } = props;

  const footerPart = (
    <Select.Footer data-testid="select-footer">{footer}</Select.Footer>
  );

  return (
    <Select
      theme={SelectRootTheme}
      className={SELECT_CLASS_NAME}
      defaultValue={items[0]}
      isDefaultOpen={isOpenedByDefault}
    >
      <Select.Button theme={SelectButtonLightTheme}>
        <Select.Value placeholder="Select option" />
        <Select.Arrow theme={SelectArrowTheme} />
      </Select.Button>
      <Select.Content
        theme={SelectListTheme}
        className={LIST_CLASS_NAME}
        avoidCollisions={isFlipAllowed}
      >
        {isFooterFirst && footerPart}
        <Select.Viewport>
          {items.map((item, index) => (
            <Select.Item
              theme={SelectItemTheme}
              key={item.value}
              item={item}
              index={index}
            />
          ))}
        </Select.Viewport>
        {!isFooterFirst && footerPart}
      </Select.Content>
    </Select>
  );
};

/**
 * Fixes the Select to the bottom of the viewport: the list above it fits,
 * so the page does not scroll and the snapshot stays the same.
 */
const AtViewportBottom = (props: { children: React.ReactNode }) => {
  const { children } = props;

  return (
    <div style={{ height: VIEWPORT_HEIGHT }}>
      <div style={{ position: 'fixed', left: 32, right: 32, bottom: 8 }}>
        {children}
      </div>
    </div>
  );
};

/**
 * Puts the Select near the bottom of the viewport with page content under it:
 * the list does not fit below, and the page can scroll.
 */
const AtPageBottom = (props: { children: React.ReactNode }) => {
  const { children } = props;

  return (
    <div style={{ margin: '0 24px' }}>
      <div style={{ height: 150 }} />
      {children}
      <div style={{ height: 400 }} />
    </div>
  );
};

const renderScenario = (scenario: SelectListScenario) => {
  switch (scenario) {
    case 'scrolled':
      return (
        <div style={{ height: 260, margin: '0 24px' }}>
          <TestSelect items={createItems(12)} />
        </div>
      );
    case 'consumerTopAtViewportBottom':
      return (
        <>
          <style>{consumerStyles}</style>
          <AtViewportBottom>
            <TestSelect items={createItems(5)} />
          </AtViewportBottom>
        </>
      );
    case 'pageScroll':
      /**
       * The list of 4 options does not fit under the Select and opens
       * above it. A scroll of the page by 150 px leaves room below.
       */
      return (
        <div style={{ margin: '0 24px' }}>
          <div style={{ height: 140 }} />
          <TestSelect items={createItems(4)} />
          <div style={{ height: 400 }} />
        </div>
      );
    case 'moreSpaceBelow':
      return (
        <div style={{ height: VIEWPORT_HEIGHT, margin: '0 24px' }}>
          <div style={{ height: 40 }} />
          <TestSelect items={createItems(12)} />
        </div>
      );
    case 'modalBodyBottom':
      return (
        <div
          style={{
            height: 220,
            margin: '0 24px',
            padding: '0 16px',
            overflow: 'auto',
            border: '1px dashed currentColor',
          }}
        >
          <div style={{ height: 160 }} />
          <TestSelect items={createItems(5)} />
          <div style={{ height: 20 }} />
        </div>
      );
    case 'longContent':
      return (
        <div style={{ height: 240, width: 260, margin: '0 24px' }}>
          <TestSelect
            items={longItems}
            footer={
              <div style={{ padding: 8 }}>
                Escriba una fecha límite propia: la respuesta del agente
                esperará hasta esa hora.
              </div>
            }
          />
        </div>
      );
    case 'narrowParent':
      return (
        <div style={{ height: 240, width: 120, margin: '0 24px' }}>
          <TestSelect items={longItems} />
        </div>
      );
    case 'pageBottom':
      return (
        <AtPageBottom>
          <TestSelect items={createItems(5)} />
        </AtPageBottom>
      );
    case 'pageBottomTall':
      /**
       * The list of 12 options is 213 px high. Above the Select stands
       * about 176 px, below it about 110 px: it fits on neither side,
       * and above it has more space.
       */
      return (
        <div style={{ margin: '0 24px' }}>
          <div style={{ height: 112 }} />
          <TestSelect items={createItems(12)} />
          <div style={{ height: 400 }} />
        </div>
      );
    case 'footerField':
      return (
        <>
          <input aria-label="other field" />
          <TestSelect
            items={createItems(3)}
            footer={<input aria-label="custom value" />}
          />
          <button type="button">next</button>
        </>
      );
    case 'footerNote':
      return (
        <TestSelect
          items={createItems(3)}
          footer={
            <div style={{ padding: 8 }}>
              <span>Footer text</span>
              <input aria-label="custom value" defaultValue="0123456789" />
            </div>
          }
        />
      );
    case 'footerEditor':
      return (
        <>
          <TestSelect
            items={createItems(3)}
            footer={<div contentEditable role="textbox" aria-label="editor" />}
          />
          <input aria-label="next field" />
        </>
      );
    case 'footerHiddenField':
    case 'footerInvisibleField':
    case 'footerInertField':
      return (
        <>
          <TestSelect
            items={createItems(3)}
            footer={
              <div
                ref={(element) => {
                  if (element) {
                    element.inert = scenario === 'footerInertField';
                  }
                }}
              >
                <span>Footer text</span>
                <input
                  aria-label="hidden value"
                  style={{
                    display:
                      scenario === 'footerHiddenField' ? 'none' : undefined,
                    visibility:
                      scenario === 'footerInvisibleField'
                        ? 'hidden'
                        : undefined,
                  }}
                />
              </div>
            }
          />
          <input aria-label="next field" />
        </>
      );
    case 'rightToLeft':
      return (
        <div dir="rtl" style={{ height: 260, margin: '0 24px' }}>
          <TestSelect items={createItems(5)} />
        </div>
      );
    case 'closed':
      return <TestSelect items={createItems(5)} isOpenedByDefault={false} />;
    case 'footerFirst':
      return (
        <div style={{ height: 260, margin: '0 24px' }}>
          <TestSelect
            items={longItems}
            isFooterFirst
            footer={<div style={{ padding: 8 }}>Search</div>}
          />
        </div>
      );
    case 'emptyFooter':
    case 'emptyFooterFirst':
      return (
        <div style={{ height: 260, margin: '0 24px' }}>
          <TestSelect
            items={longItems}
            isFooterFirst={scenario === 'emptyFooterFirst'}
            footer={<EmptyFooter />}
          />
        </div>
      );
    case 'pageBottomWithoutFlip':
      return (
        <AtPageBottom>
          <TestSelect items={createItems(5)} isFlipAllowed={false} />
        </AtPageBottom>
      );
    default:
      return null;
  }
};

export const SelectListPlaygroundItem = (
  props: ComponentPlaygroundProps<SelectListTestProps>
) => {
  const { appearance, props: itemProps } = props;

  return (
    <ComponentPlayground<SelectListTestProps>
      appearance={appearance}
      props={itemProps}
    >
      {({ scenario }) => renderScenario(scenario)}
    </ComponentPlayground>
  );
};
