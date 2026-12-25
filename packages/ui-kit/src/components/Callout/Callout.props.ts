import { CalloutThemeType } from './Callout.themes';

type DivProps = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
>;

/**
 * `ref`, `className` and the rest of the attributes go to the root `<div>`.
 */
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
   * Shows the icon of the theme. Without the icon the text gets 28 px more
   * width.
   * @default true
   */
  isIconAvailable?: boolean;
  /**
   * Close handler. When it is passed, a close button is rendered in the top
   * right corner.
   */
  onClose?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}
