import React, { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { InlineInputPrimaryTheme } from '@ui-kit/components/InlineInput';
import { InputLightTheme } from '@ui-kit/components/Input';
import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';

import {
  Suggest,
  type SuggestItem,
  SuggestPrimaryTheme,
  type SuggestProps,
} from '..';

const themeMap = {
  SuggestPrimaryTheme,
};

const FIELD_WIDTH = 300;

const COMPANIES: SuggestItem[] = [
  { value: 1, option: 'Northwind Traders' },
  { value: 2, option: 'Blue Harbor' },
  { value: 3, option: 'Nova Logistics' },
  { value: 4, option: 'Harbor & Sons' },
  { value: 5, option: 'Acme Inc' },
  { value: 6, option: 'Green Valley Farms' },
  { value: 7, option: 'Contoso' },
  { value: 8, option: 'Sunrise Bakery' },
  { value: 9, option: 'Silver Line Construction and Engineering Group' },
  { value: 10, option: 'Fabrikam' },
];

const GROUPS: { title: string; items: SuggestItem[] }[] = [
  {
    title: i18n.t('Leads'),
    items: [
      { value: 'lead_date', option: i18n.t('Date') },
      { value: 'lead_stage', option: i18n.t('Stage') },
      { value: 'lead_source', option: i18n.t('Source') },
    ],
  },
  {
    title: i18n.t('Contact'),
    items: [
      { value: 'contact_name', option: i18n.t('Contact name') },
      { value: 'contact_phone', option: i18n.t('Phone') },
      { value: 'contact_email', option: i18n.t('Email') },
    ],
  },
  {
    title: i18n.t('Company'),
    items: [
      { value: 'company_name', option: i18n.t('Company name') },
      { value: 'company_website', option: i18n.t('Website') },
      { value: 'company_address', option: i18n.t('Address') },
    ],
  },
];

const USAGE = `
import { useState } from 'react';
import {
  Suggest,
  type SuggestItem,
  SuggestPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Suggest';
import { InputLightTheme } from '@kommo-crm/crm-react-ui-kit/Input';

const companies: SuggestItem[] = [
${COMPANIES.map(({ value, option }) => `  { value: ${value}, option: '${String(option)}' },`).join('\n')}
];

function App() {
  const [value, setValue] = useState<SuggestItem | null>(null);

  return (
    <Suggest theme={SuggestPrimaryTheme} value={value} onChange={setValue}>
      <Suggest.Input
        theme={InputLightTheme}
        aria-label="${i18n.t('Company')}"
        placeholder="${i18n.t('Company')}"
      />
      <Suggest.List>
        {companies.map((item) => (
          <Suggest.Item key={item.value} item={item} />
        ))}
        <Suggest.Empty>${i18n.t('No options found')}</Suggest.Empty>
      </Suggest.List>
    </Suggest>
  );
}
`;

const INLINE_INPUT_USAGE = `
<Suggest theme={SuggestPrimaryTheme} value={value} onChange={setValue}>
  <Suggest.InlineInput
    theme={InlineInputPrimaryTheme}
    aria-label="${i18n.t('Company')}"
    placeholder="${i18n.t('Company')}"
  />
  <Suggest.List>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} />
    ))}
    <Suggest.Empty>${i18n.t('No options found')}</Suggest.Empty>
  </Suggest.List>
</Suggest>
`;

const AUTOCOMPLETE_USAGE = `
<Suggest
  theme={SuggestPrimaryTheme}
  value={value}
  onChange={setValue}
  isAutocompleteEnabled
  isHighlightEnabled
>
  <Suggest.Input theme={InputLightTheme} aria-label="${i18n.t('Company')}" />
  <Suggest.List>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} />
    ))}
    <Suggest.Empty>${i18n.t('No options found')}</Suggest.Empty>
  </Suggest.List>
</Suggest>
`;

const DISABLED_USAGE = `
<Suggest theme={SuggestPrimaryTheme} value={value} onChange={setValue}>
  <Suggest.Input
    theme={InputLightTheme}
    aria-label="${i18n.t('Company')}"
    isDisabled
  />
  <Suggest.List>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} />
    ))}
  </Suggest.List>
</Suggest>
`;

const GROUPS_USAGE = `
<Suggest theme={SuggestPrimaryTheme} value={value} onChange={setValue}>
  <Suggest.Input theme={InputLightTheme} aria-label="${i18n.t('Field')}" />
  <Suggest.List stickyTitles="single">
    {groups.map(({ title, items }) => (
      <Suggest.Group key={title} title={title}>
        {items.map((item) => (
          <Suggest.Item key={item.value} item={item} />
        ))}
      </Suggest.Group>
    ))}
  </Suggest.List>
</Suggest>
`;

const SERVER_USAGE = `
<Suggest
  theme={SuggestPrimaryTheme}
  value={value}
  onChange={setValue}
  filter={null}
  minQueryLength={3}
  onSearch={loadCompanies}
  searchDelay={700}
  isLoading={isLoading}
>
  <Suggest.Input theme={InputLightTheme} aria-label="${i18n.t('Company')}" />
  <Suggest.List>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} />
    ))}
    {isFailed && (
      <Suggest.Error>
        ${i18n.t('Failed to load options')}{' '}
        <Link theme={LinkPrimaryTheme} href="#" onClick={retry}>${i18n.t('Try again')}</Link>
      </Suggest.Error>
    )}
    <Suggest.Empty>${i18n.t('No options found')}</Suggest.Empty>
  </Suggest.List>
</Suggest>
`;

const CREATE_USAGE = `
const CREATE = 'create';

const canCreate =
  text.trim() !== '' && !companies.some(({ option }) => option === text.trim());

const handleChange = async (item: SuggestItem | null) => {
  if (item?.value !== CREATE) {
    setValue(item);
    return;
  }

  setValue(null);
  setIsCreating(true);

  try {
    const created = await createCompany(text.trim());

    setValue(created);
    setText(created.option);
  } catch {
    showError();
  } finally {
    setIsCreating(false);
  }
};

<Suggest
  theme={SuggestPrimaryTheme}
  value={value}
  onChange={handleChange}
  inputValue={text}
  onInputValueChange={setText}
  isLoading={isCreating}
>
  <Suggest.Input
    theme={InputLightTheme}
    aria-label="${i18n.t('Company')}"
    isDisabled={isCreating}
  />
  <Suggest.List>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} />
    ))}
    {canCreate && (
      <Suggest.Item
        item={{ value: CREATE, option: \`${i18n.t('Create company')} \${text}\`, title: text }}
      />
    )}
  </Suggest.List>
</Suggest>
`;

const renderItems = (items: SuggestItem[]) =>
  items.map((item) => <Suggest.Item key={item.value} item={item} />);

const COMPANY_LIST = (
  <Suggest.List>
    {renderItems(COMPANIES)}
    <Suggest.Empty>{i18n.t('No options found')}</Suggest.Empty>
  </Suggest.List>
);

const COMPANY_FIELD = (
  <Suggest.Input
    theme={InputLightTheme}
    aria-label={i18n.t('Company')}
    placeholder={i18n.t('Company')}
  />
);

/**
 * Keeps the value of the story, as an application does.
 */
const ControlledSuggest = (props: SuggestProps) => {
  const { value: initialValue = null, onChange, ...rest } = props;
  const [value, setValue] = useState(initialValue);

  const handleChange = (item: SuggestItem | null) => {
    onChange?.(item);
    setValue(item);
  };

  return (
    <div style={{ width: FIELD_WIDTH }}>
      <Suggest
        {...(rest as SuggestProps)}
        value={value}
        onChange={handleChange}
      />
    </div>
  );
};

type Status = 'ready' | 'loading' | 'failed';

const SERVER_DELAY = 800;

/**
 * Every search for this word fails, to show the row with an error.
 */
const FAILING_QUERY = 'error';

const ServerSuggest = (props: SuggestProps) => {
  const [items, setItems] = useState<SuggestItem[]>([]);
  const [status, setStatus] = useState<Status>('ready');
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const queryRef = useRef('');

  const handleSearch = (query: string) => {
    queryRef.current = query;
    clearTimeout(timerRef.current);
    setStatus('loading');

    timerRef.current = setTimeout(() => {
      const isFailed = query.toLowerCase() === FAILING_QUERY;

      setItems(
        COMPANIES.filter(({ option }) =>
          String(option).toLowerCase().includes(query.toLowerCase())
        )
      );
      setStatus(isFailed ? 'failed' : 'ready');
    }, SERVER_DELAY);
  };

  return (
    <ControlledSuggest
      {...(props as SuggestProps)}
      filter={null}
      minQueryLength={3}
      onSearch={handleSearch}
      searchDelay={700}
      isLoading={status === 'loading'}
    >
      {COMPANY_FIELD}
      <Suggest.List>
        {renderItems(items)}
        {status === 'failed' && (
          <Suggest.Error>
            {i18n.t('Failed to load options')}{' '}
            <Link
              theme={LinkPrimaryTheme}
              href="#"
              onClick={(event) => {
                event.preventDefault();
                handleSearch(queryRef.current);
              }}
            >
              {i18n.t('Try again')}
            </Link>
          </Suggest.Error>
        )}
        <Suggest.Empty>{i18n.t('No options found')}</Suggest.Empty>
      </Suggest.List>
    </ControlledSuggest>
  );
};

const CREATE = 'create';

const CreatingSuggest = (props: SuggestProps) => {
  const [items, setItems] = useState(COMPANIES);
  const [value, setValue] = useState<SuggestItem | null>(null);
  const [text, setText] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleChange = (item: SuggestItem | null) => {
    props.onChange?.(item);

    if (item?.value !== CREATE) {
      setValue(item);

      return;
    }

    setValue(null);
    setIsCreating(true);

    setTimeout(() => {
      const created = { value: `new_${text}`, option: text.trim() };

      setItems((current) => [...current, created]);
      setValue(created);
      setText(created.option);
      setIsCreating(false);
    }, SERVER_DELAY);
  };

  const handleTextChange = (next: string) => setText(next);

  const canCreate =
    text.trim() !== '' && !items.some(({ option }) => option === text.trim());

  return (
    <div style={{ width: FIELD_WIDTH }}>
      <Suggest
        theme={props.theme}
        value={value}
        onChange={handleChange}
        inputValue={text}
        onInputValueChange={handleTextChange}
        isLoading={isCreating}
      >
        <Suggest.Input
          theme={InputLightTheme}
          aria-label={i18n.t('Company')}
          placeholder={i18n.t('Company')}
          isDisabled={isCreating}
        />
        <Suggest.List>
          {renderItems(items)}
          {canCreate && (
            <Suggest.Item
              item={{
                value: CREATE,
                option: `${i18n.t('Create company')} ${text}`,
                title: text,
              }}
            />
          )}
        </Suggest.List>
      </Suggest>
    </div>
  );
};

const renderGroups = () =>
  GROUPS.map(({ title, items }) => (
    <Suggest.Group key={title} title={title}>
      {renderItems(items)}
    </Suggest.Group>
  ));

const GROUP_FIELD = (
  <Suggest.Input
    theme={InputLightTheme}
    aria-label={i18n.t('Field')}
    placeholder={i18n.t('Field')}
  />
);

const meta = {
  title: 'Components/Suggest',
  component: Suggest,
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    value: { control: false },
    defaultValue: { control: false },
    filter: { control: false },
    onSearch: { control: false },
    searchDelay: {
      description:
        'Pause after the last change of the query before `onSearch`, in milliseconds. Without it `onSearch` is called on each change. It does not delay `filter`. With `filter={null}` the field shows a spinner during the pause.',
    },
    children: { control: false },
  },
  args: {
    theme: SuggestPrimaryTheme,
    onChange: action('onChange'),
    onInputValueChange: action('onInputValueChange'),
    children: (
      <>
        {COMPANY_FIELD}
        {COMPANY_LIST}
      </>
    ),
  },
  render: (props) => <ControlledSuggest {...(props as SuggestProps)} />,
} satisfies Meta<typeof Suggest>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithInlineInput: Story = {
  args: {
    value: COMPANIES[0],
    children: (
      <>
        <Suggest.InlineInput
          theme={InlineInputPrimaryTheme}
          aria-label={i18n.t('Company')}
          placeholder={i18n.t('Company')}
        />
        {COMPANY_LIST}
      </>
    ),
  },
  parameters: {
    docs: { source: { code: INLINE_INPUT_USAGE, language: 'jsx' } },
  },
};

export const AutocompleteAndHighlight: Story = {
  args: {
    isAutocompleteEnabled: true,
    isHighlightEnabled: true,
  },
  parameters: {
    docs: { source: { code: AUTOCOMPLETE_USAGE, language: 'jsx' } },
  },
};

export const Groups: Story = {
  args: {
    children: (
      <>
        {GROUP_FIELD}
        <Suggest.List>{renderGroups()}</Suggest.List>
      </>
    ),
  },
  parameters: {
    docs: { source: { code: GROUPS_USAGE, language: 'jsx' } },
  },
};

export const StackedGroupTitles: Story = {
  args: {
    children: (
      <>
        {GROUP_FIELD}
        <Suggest.List stickyTitles="stack">{renderGroups()}</Suggest.List>
      </>
    ),
  },
  parameters: {
    docs: {
      source: {
        code: GROUPS_USAGE.replace('"single"', '"stack"'),
        language: 'jsx',
      },
    },
  },
};

export const ServerSearch: Story = {
  render: (props) => <ServerSuggest {...(props as SuggestProps)} />,
  parameters: {
    docs: { source: { code: SERVER_USAGE, language: 'jsx' } },
  },
};

export const CreateOption: Story = {
  render: (props) => <CreatingSuggest {...(props as SuggestProps)} />,
  parameters: {
    docs: { source: { code: CREATE_USAGE, language: 'jsx' } },
  },
};

export const Disabled: Story = {
  args: {
    value: COMPANIES[0],
    children: (
      <>
        <Suggest.Input
          theme={InputLightTheme}
          aria-label={i18n.t('Company')}
          isDisabled
        />
        {COMPANY_LIST}
      </>
    ),
  },
  parameters: {
    docs: { source: { code: DISABLED_USAGE, language: 'jsx' } },
  },
};

export const SuggestPrimary: Story = {
  tags: ['!dev'],
};
