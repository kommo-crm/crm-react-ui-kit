import React from 'react';

import {
  CheckboxesDropdown,
  CheckboxesDropdownButtonTheme,
  CheckboxesDropdownItemTheme,
  CheckboxesDropdownListTheme,
  CheckboxesDropdownValueTheme,
} from '@ui-kit/components/CheckboxesDropdown';
import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
} from '@ui-kit/components/DatePicker';
import {
  Select,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
} from '@ui-kit/components/Select';
import { SideModal, SideModalDialogTheme } from '@ui-kit/components/SideModal';

import '@ui-kit/stylesheets/theme.css';

import { BaseModal, BaseModalDialogTheme } from '..';

const LABELS = {
  months: Array.from({ length: 12 }, (_, index) => `Month ${index + 1}`),
  weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
};

/**
 * The variables of an application with a menu on the left and a panel on the
 * right.
 */
const PAGE_STYLE = `
  body {
    --crm-ui-kit-modal-inset-left: 64px;
    --crm-ui-kit-modal-inset-right: 200px;
    --crm-ui-kit-modal-z-index: 9999999;
  }
`;

/**
 * Lists that leave the window for the start of the body.
 */
const LISTS = (
  <>
    <Select theme={SelectRootTheme}>
      <Select.Button theme={SelectButtonLightTheme}>
        <Select.Value placeholder="Bot" />
      </Select.Button>
      <Select.List theme={SelectListTheme} container={document.body}>
        <Select.Item
          theme={SelectItemTheme}
          item={{ value: 1, option: 'Sales bot' }}
        />
      </Select.List>
    </Select>

    <CheckboxesDropdown>
      <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
        <CheckboxesDropdown.Value
          theme={CheckboxesDropdownValueTheme}
          labels={{ none: 'Cities', all: 'All', more: String }}
        />
      </CheckboxesDropdown.Button>
      <CheckboxesDropdown.List
        theme={CheckboxesDropdownListTheme}
        container={document.body}
      >
        <CheckboxesDropdown.Options>
          <CheckboxesDropdown.Item
            theme={CheckboxesDropdownItemTheme}
            item={{ value: 1, option: 'Chicago' }}
          >
            <CheckboxesDropdown.Option>Chicago</CheckboxesDropdown.Option>
          </CheckboxesDropdown.Item>
        </CheckboxesDropdown.Options>
      </CheckboxesDropdown.List>
    </CheckboxesDropdown>
  </>
);

interface OnPagePlaygroundProps {
  name: 'BaseModal' | 'SideModal';
  hasPageStyle?: boolean;
}

/**
 * Windows with the default themes, a calendar and lists inside.
 */
export const OnPagePlayground = (props: OnPagePlaygroundProps) => {
  const { name, hasPageStyle = false } = props;

  const content = (
    <>
      <DatePicker defaultValue="2026-10-06">
        <DatePicker.Trigger asChild>
          <DatePicker.Button theme={DatePickerButtonTheme} aria-label="Date">
            <DatePicker.Value format="MM/DD/YYYY" />
          </DatePicker.Button>
        </DatePicker.Trigger>
        <DatePicker.Content
          theme={DatePickerContentTheme}
          aria-label="Calendar"
        >
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={LABELS}
          />
        </DatePicker.Content>
      </DatePicker>
      {LISTS}
    </>
  );

  return (
    <>
      {hasPageStyle ? <style>{PAGE_STYLE}</style> : null}

      {name === 'BaseModal' ? (
        <BaseModal.Root isDefaultOpen>
          <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Window">
            {content}
          </BaseModal.Dialog>
        </BaseModal.Root>
      ) : (
        <SideModal.Root isDefaultOpen>
          <SideModal.Dialog theme={SideModalDialogTheme} aria-label="Window">
            {content}
          </SideModal.Dialog>
        </SideModal.Root>
      )}
    </>
  );
};
