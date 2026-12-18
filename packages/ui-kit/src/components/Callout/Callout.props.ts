import { CalloutThemeType } from './Callout.themes';

type DivProps = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
>;

export interface CalloutProps extends DivProps {
  /**
   * Message text. A link goes inside the text flow.
   */
  children: React.ReactNode;
  /**
   * Object with CSS properties of the theme: `CalloutInfoTheme`,
   * `CalloutSuccessTheme`, `CalloutWarningTheme` or `CalloutErrorTheme`.
   * The theme also sets the icon.
   */
  theme: CalloutThemeType;
  /**
   * Shows the icon of the theme. Turn it off only where the space is narrow:
   * the text gets 28 px more width.
   * @default true
   */
  isIconAvailable?: boolean;
  /**
   * Close handler. When it is passed, a close button is rendered in the top
   * right corner. Use it only for a non-blocking message that becomes
   * irrelevant after reading.
   */
  onClose?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}
