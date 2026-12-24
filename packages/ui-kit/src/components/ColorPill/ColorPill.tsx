import React, { forwardRef, useRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { getPlainText } from '@ui-kit/lib/react';
import { mergeRefs } from '@ui-kit/lib/utils';

import { useIsDarkBackground } from './hooks/useIsDarkBackground';

import { type ColorPillProps } from './ColorPill.props';
import { type ColorPillThemeType } from './ColorPill.themes';

import s from './ColorPill.module.css';

/**
 * Status, such as a pipeline stage, on a colored background.
 */
export const ColorPill = forwardRef<HTMLElement, ColorPillProps>(
  (props, ref) => {
    const {
      as: Tag = 'span',
      type,
      theme,
      backgroundColor,
      children,
      title = getPlainText(children),
      className,
      style,
      hidden,
      ...rest
    } = props;

    const rootRef = useRef<HTMLElement>(null);
    const themeClassName = useThemeClassName<ColorPillThemeType>(theme);
    /**
     * Background on the screen and the source of the text color:
     * `background-color` in the `style` of the consumer wins over the prop.
     * An empty value and `null` from JS code or server data count as no color.
     */
    const { backgroundColor: styleBackground, ...restStyle } = style ?? {};
    const background = styleBackground || backgroundColor || '';
    const isDark = useIsDarkBackground(rootRef, background, {
      tag: Tag,
      className,
    });

    return (
      <Tag
        ref={mergeRefs(rootRef, ref) as React.Ref<never>}
        type={Tag === 'button' ? (type ?? 'button') : undefined}
        title={title}
        hidden={hidden}
        className={cx(s.color_pill, themeClassName, className, {
          [s.light]: isDark,
          [s.button]: Tag === 'button',
          [s.hidden]: hidden,
        })}
        style={
          /**
           * Writes the background last and only a non-empty one: the order of
           * the keys in the consumer style does not let the `background`
           * shorthand hide it.
           */
          background ? { ...restStyle, backgroundColor: background } : restStyle
        }
        {...rest}
      >
        <span className={s.label}>{children}</span>
      </Tag>
    );
  }
);

ColorPill.displayName = 'ColorPill';
