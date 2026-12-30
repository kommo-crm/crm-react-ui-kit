# ForkGroup

A vertical list of independent actions.

```tsx
import {
  ForkGroup,
  ForkGroupDescriptionTheme,
  ForkGroupIconTheme,
  ForkGroupItemTheme,
  ForkGroupPrimaryTheme,
  ForkGroupTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/ForkGroup';

<ForkGroup theme={ForkGroupPrimaryTheme} aria-label="Create a reminder">
  <ForkGroup.Item theme={ForkGroupItemTheme} onClick={createReminder}>
    <ForkGroup.Icon theme={ForkGroupIconTheme}>
      <CalendarIcon />
    </ForkGroup.Icon>
    <ForkGroup.Title theme={ForkGroupTitleTheme}>New reminder</ForkGroup.Title>
    <ForkGroup.Description theme={ForkGroupDescriptionTheme}>
      Choose a date on your calendar.
    </ForkGroup.Description>
  </ForkGroup.Item>
</ForkGroup>;
```

| Part        | Element              | Purpose                                                                                              |
| ----------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| ForkGroup   | ul                   | List of the actions.                                                                                 |
| Item        | li containing button | Receives native button props, className and ref on the button. Set isDisabled to prevent activation. |
| Icon        | span                 | Optional decorative graphic in a fixed-size field.                                                   |
| Title       | span                 | Labels the action. Accepts text and non-interactive elements.                                        |
| Description | span                 | Optional supporting text that wraps below the title.                                                 |

Put the parts of a card in the order Icon, Title, Description.

Each part takes its own required `theme` and reads only the variables of that theme:

- `ForkGroupPrimaryTheme` sets the space between the cards
- `ForkGroupItemTheme` sets the card: the space between the title and the description, the padding, border, background, text color, font and keyboard outline
- `ForkGroupIconTheme` sets the size of the icon field and the space after it
- `ForkGroupTitleTheme` sets the font weight of the title
- `ForkGroupDescriptionTheme` sets the font weight of the description

Title and Description take the text color, the font and its size from Item.

Text and elements in Title flow inline, and the consumer sets the spacing between them. For example, a badge 8px after the text:

```tsx
<ForkGroup.Title theme={ForkGroupTitleTheme}>
  <span style={{ marginRight: 8 }}>Schedule a reminder</span>
  <Badge theme={BadgeNeutralTheme}>Recommended</Badge>
</ForkGroup.Title>
```

Tab and Shift+Tab move between enabled buttons. Enter and Space activate the focused button. Pointer hover and active press highlight the border. Keyboard focus has a separate outline. Each button defaults to type="button". Handle navigation in its onClick handler. The group stores no selection.

## Decisions

- `isDisabled` sets the native `disabled` attribute: an unavailable action leaves the Tab order and ignores clicks, and a disabled `fieldset` disables the cards the same way.
- Touch feedback is tracked per card in JS: the highlight stays while any finger rests on the card and clears on the last `touchend` or `touchcancel`.
- Item sets the space between Title and Description, so a card with only one of them keeps no empty space.
- The border on hover and press uses its own palette key, `--crm-ui-kit-palette-fork-group-hover-border-color`, so the dark theme follows the mockup without changing shared colours.
