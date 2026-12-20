# DatePicker

Compose a text field and an inline calendar under one root. The root owns the selection and theme. Mount the calendar on its own under the same root for a calendar-only editor.

```tsx
import {
  DatePicker,
  DatePickerTheme,
} from '@kommo-crm/crm-react-ui-kit/DatePicker';

<DatePicker theme={DatePickerTheme} mode="range" defaultValue={null}>
  <DatePicker.Input aria-label="Travel dates" />
  <DatePicker.Calendar aria-label="Travel calendar" />
</DatePicker>;
```

Single selection uses a Gregorian date string in YYYY-MM-DD format. A range has inclusive start and end dates. Null clears the selection. Supply value and onChange for a controlled editor or defaultValue to initialize an uncontrolled editor. A range is reported after the second selection, including when both ends are the same day.

The field displays DD.MM.YYYY dates. Enter or leaving the editor applies valid input. Escape discards unfinished input. The calendar begins its week on Monday. Its lang attribute sets the language of month and weekday labels. Arrow keys move by day or week. Home and End move to the ends of the week. Page Up and Page Down move by month. Escape cancels a pending range.

| Part                | Ref and native attributes            | Applies to                                   |
| ------------------- | ------------------------------------ | -------------------------------------------- |
| DatePicker          | Wrapper div                          | Theme and selection for the subtree          |
| DatePicker.Input    | Text input, className on its wrapper | Field, icon and entered date                 |
| DatePicker.Calendar | Calendar div                         | Caption, weekdays, days and range highlights |
