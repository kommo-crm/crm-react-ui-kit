# DatePicker

Compose a text field and a calendar popup under one root. The root owns the selection and theme. Mount DatePicker.Calendar directly under the root for an always-visible editor.

```tsx
import {
  DatePicker,
  DatePickerTheme,
} from '@kommo-crm/crm-react-ui-kit/DatePicker';

<DatePicker theme={DatePickerTheme} mode="range" defaultValue={null}>
  <DatePicker.Input aria-label="Travel dates" />
  <DatePicker.Popup>
    <DatePicker.Calendar aria-label="Travel calendar" />
  </DatePicker.Popup>
</DatePicker>;
```

Click the field or use Alt+ArrowDown to open the popup. A day selection closes it. In range mode it stays open until both dates are selected. Escape dismisses unfinished selection and returns focus to the field. Supply isOpen and onOpen to control visibility or isDefaultOpen to start open.

Single selection uses a Gregorian date string in YYYY-MM-DD format. A range has inclusive start and end dates. Null clears the selection. Supply value and onChange for a controlled editor or defaultValue to initialize an uncontrolled editor. A range is reported after the second selection, including when both ends are the same day.

The field displays DD.MM.YYYY dates. Enter or leaving the editor applies valid input. Escape discards unfinished input. The calendar begins its week on Monday. Its lang attribute sets the language of month and weekday labels. Arrow keys move by day or week. Home and End move to the ends of the week. Page Up and Page Down move by month. Escape cancels a pending range.

| Part                | Ref and native attributes            | Applies to                                   |
| ------------------- | ------------------------------------ | -------------------------------------------- |
| DatePicker          | Wrapper div                          | Theme and selection for the subtree          |
| DatePicker.Input    | Text input, className on its wrapper | Field, icon and entered date                 |
| DatePicker.Popup    | Portalled dialog                     | Calendar position and dismissal              |
| DatePicker.Calendar | Calendar div                         | Caption, weekdays, days and range highlights |
