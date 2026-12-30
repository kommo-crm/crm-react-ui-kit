import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';
import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';

import { noop, omit } from '@ui-kit/utils';

import { Callout, type CalloutProps, type CalloutThemeType } from '..';

import {
  CalloutInfoTheme,
  CalloutSuccessTheme,
  CalloutWarningTheme,
  CalloutErrorTheme,
} from '../Callout.themes';

export type CalloutTestProps = Omit<CalloutProps, 'children' | 'onClose'> & {
  /**
   * Synthetic flag used by e2e tests to toggle the close button.
   * When `true`, an `onClose` handler is wired to the component
   * so the close button is rendered.
   */
  isClosable?: boolean;
  /**
   * Synthetic flag used by e2e tests to toggle between single-line and
   * multi-line content. When `true`, a short single-line text is rendered.
   * Covers the case where text height (20px) is less than close button (24px).
   */
  shortContent?: boolean;
};

const MultiLineContent = (
  <Text theme={TextPrimaryTheme} size="l">
    Lorem ipsum dolor sit amet consectetur adipisicing elit. Doloribus ipsam
    ducimus inventore minima optio error unde incidunt atque. Minima, maxime?
    Lorem ipsum dolor sit amet consectetur adipisicing elit. Doloribus ipsam
    ducimus inventore minima optio error unde incidunt atque. Minima, maxime?
    Lorem ipsum dolor sit amet consectetur adipisicing elit. Doloribus ipsam
    ducimus inventore minima optio error unde incidunt atque. Minima, maxime?
  </Text>
);

const SingleLineContent = (
  <Text theme={TextPrimaryTheme} size="l">
    Short text
  </Text>
);

export const CalloutInfoPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<CalloutTestProps>) => (
  <ComponentPlayground<CalloutTestProps> appearance={appearance} props={props}>
    {({ isClosable, shortContent, ...p }) => {
      const handleClose = isClosable ? noop : undefined;

      return (
        <Callout {...p} theme={CalloutInfoTheme} onClose={handleClose}>
          {shortContent ? SingleLineContent : MultiLineContent}
        </Callout>
      );
    }}
  </ComponentPlayground>
);

export const CalloutSuccessPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<CalloutTestProps>) => (
  <ComponentPlayground<CalloutTestProps> appearance={appearance} props={props}>
    {({ isClosable, shortContent, ...p }) => {
      const handleClose = isClosable ? noop : undefined;

      return (
        <Callout {...p} theme={CalloutSuccessTheme} onClose={handleClose}>
          {shortContent ? SingleLineContent : MultiLineContent}
        </Callout>
      );
    }}
  </ComponentPlayground>
);

export const CalloutWarningPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<CalloutTestProps>) => (
  <ComponentPlayground<CalloutTestProps> appearance={appearance} props={props}>
    {({ isClosable, shortContent, ...p }) => {
      const handleClose = isClosable ? noop : undefined;

      return (
        <Callout {...p} theme={CalloutWarningTheme} onClose={handleClose}>
          {shortContent ? SingleLineContent : MultiLineContent}
        </Callout>
      );
    }}
  </ComponentPlayground>
);

export const CalloutErrorPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<CalloutTestProps>) => (
  <ComponentPlayground<CalloutTestProps> appearance={appearance} props={props}>
    {({ isClosable, shortContent, ...p }) => {
      const handleClose = isClosable ? noop : undefined;

      return (
        <Callout {...p} theme={CalloutErrorTheme} onClose={handleClose}>
          {shortContent ? SingleLineContent : MultiLineContent}
        </Callout>
      );
    }}
  </ComponentPlayground>
);

/**
 * Consumer theme that does not set the close icon color key.
 */
const ConsumerThemeWithoutCloseIconColor: CalloutThemeType = omit(
  CalloutInfoTheme,
  ['--crm-ui-kit-callout-close-icon-color']
);

/**
 * Consumer theme that sets its own close icon color.
 */
const ConsumerThemeWithCloseIconColor: CalloutThemeType = {
  ...CalloutInfoTheme,
  '--crm-ui-kit-callout-close-icon-color': 'rgb(1, 2, 3)',
};

/**
 * Consumer theme that does not set the keys of the text.
 */
const ConsumerThemeWithoutTextKeys: CalloutThemeType = omit(CalloutInfoTheme, [
  '--crm-ui-kit-callout-font',
  '--crm-ui-kit-callout-font-size',
  '--crm-ui-kit-callout-line-height',
]);

export const CALLOUT_THEMES = {
  CalloutInfoTheme,
  CalloutSuccessTheme,
  CalloutWarningTheme,
  CalloutErrorTheme,
  ConsumerThemeWithoutCloseIconColor,
  ConsumerThemeWithCloseIconColor,
  ConsumerThemeWithoutTextKeys,
};

export type CalloutThemeName = keyof typeof CALLOUT_THEMES;

export const CALLOUT_CONTENT = {
  multiLine: (
    <Text theme={TextPrimaryTheme} size="l">
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Doloribus ipsam
      ducimus inventore minima optio error unde incidunt atque. Minima, maxime?
      Lorem ipsum dolor sit amet consectetur adipisicing elit.{' '}
      <Link theme={LinkPrimaryTheme} href="#">
        Doloribus ipsam
      </Link>{' '}
      ducimus inventore minima optio error unde incidunt atque.
    </Text>
  ),
  singleLine: (
    <Text theme={TextPrimaryTheme} size="l">
      Short text
    </Text>
  ),
  plainText: 'Short text',
  largeText: (
    <div style={{ fontSize: 24 }}>
      Short
      <br />
      text
    </div>
  ),
  longSpanish: (
    <Text theme={TextPrimaryTheme} size="l">
      Las conversaciones de este canal ahora llegan a la bandeja de entrada
      compartida del equipo comercial y del soporte técnico.
    </Text>
  ),
  empty: null,
};

export type CalloutContentName = keyof typeof CALLOUT_CONTENT;

export type CalloutCaseTestProps = Pick<
  CalloutProps,
  'isIconAvailable' | 'style'
> & {
  /**
   * Name of the theme: a theme holds a component, which `mount` cannot pass.
   */
  themeName: CalloutThemeName;
  /**
   * Content of the callout.
   */
  content: CalloutContentName;
  /**
   * Passes `onClose`, so the close button is rendered.
   */
  isClosable?: boolean;
  /**
   * Width of the parent in pixels; the parent is as wide as the page without it.
   */
  parentWidth?: number;
  /**
   * Line height of the parent, such as `24px`; the callout inherits it.
   */
  parentLineHeight?: string;
};

export const CalloutCasePlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<CalloutCaseTestProps>) => (
  <ComponentPlayground<CalloutCaseTestProps>
    appearance={appearance}
    props={props}
  >
    {({
      themeName,
      content,
      isClosable,
      parentWidth,
      parentLineHeight,
      ...p
    }) => {
      const handleClose = isClosable ? noop : undefined;

      return (
        <div style={{ width: parentWidth, lineHeight: parentLineHeight }}>
          <Callout
            {...p}
            data-testid="callout"
            theme={CALLOUT_THEMES[themeName]}
            onClose={handleClose}
          >
            {CALLOUT_CONTENT[content]}
          </Callout>
        </div>
      );
    }}
  </ComponentPlayground>
);
