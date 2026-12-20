# ForkGroup

Import `ForkGroup` and `ForkGroupPrimaryTheme` from `@kommo-crm/crm-react-ui-kit/ForkGroup`. The root is a vertical list of independent actions.

| Part        | Element              | Purpose                                                                                              |
| ----------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| ForkGroup   | ul                   | Applies the required theme to all items.                                                             |
| Item        | li containing button | Receives native button props, className and ref on the button. Set isDisabled to prevent activation. |
| Icon        | span                 | Optional decorative graphic in a fixed-size field.                                                   |
| Title       | span                 | Labels the action and can also contain a non-interactive badge.                                      |
| Description | span                 | Optional supporting text that wraps below the title.                                                 |

The theme is inherited through CSS. Root spacing applies to the list. Item tokens control the card, border, typography and keyboard outline. Icon, Title and Description tokens control their respective parts.

Tab and Shift+Tab move between enabled buttons. Enter and Space activate the focused button. Pointer hover and active press highlight the border. Keyboard focus has a separate outline. Each button defaults to type="button". Handle navigation in its onClick handler. The group stores no selection.
