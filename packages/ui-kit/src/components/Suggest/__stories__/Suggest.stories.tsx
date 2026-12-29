import React, { useMemo, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { InlineInputPrimaryTheme } from '@ui-kit/components/InlineInput';
import { InputLightTheme } from '@ui-kit/components/Input';
import { Link, LinkPrimaryTheme } from '@ui-kit/components/Link';
import { TextareaLightTheme } from '@ui-kit/components/TextArea';

import {
  Suggest,
  SuggestEmptyTheme,
  SuggestErrorTheme,
  SuggestFieldTheme,
  SuggestGroupTitleTheme,
  type SuggestItem,
  SuggestItemTheme,
  SuggestListTheme,
  SuggestLoadingMoreTheme,
  type SuggestProps,
} from '..';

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
  SuggestEmptyTheme,
  SuggestFieldTheme,
  type SuggestItem,
  SuggestItemTheme,
  SuggestListTheme,
} from '@kommo-crm/crm-react-ui-kit/Suggest';
import { InputLightTheme } from '@kommo-crm/crm-react-ui-kit/Input';

const companies: SuggestItem[] = [
${COMPANIES.map(({ value, option }) => `  { value: ${value}, option: '${String(option)}' },`).join('\n')}
];

function App() {
  const [value, setValue] = useState<SuggestItem | null>(null);

  return (
    <Suggest value={value} onChange={setValue}>
      <Suggest.Field theme={SuggestFieldTheme}>
        <Suggest.Input
          theme={InputLightTheme}
          aria-label="${i18n.t('Company')}"
          placeholder="${i18n.t('Company')}"
        />
      </Suggest.Field>
      <Suggest.List theme={SuggestListTheme}>
        {companies.map((item) => (
          <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
        ))}
        <Suggest.Empty theme={SuggestEmptyTheme}>
          ${i18n.t('No options found')}
        </Suggest.Empty>
      </Suggest.List>
    </Suggest>
  );
}
`;

const INLINE_INPUT_USAGE = `
<Suggest value={value} onChange={setValue}>
  <Suggest.Field theme={SuggestFieldTheme}>
    <Suggest.InlineInput
      theme={InlineInputPrimaryTheme}
      aria-label="${i18n.t('Company')}"
      placeholder="${i18n.t('Company')}"
    />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme}>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
    <Suggest.Empty theme={SuggestEmptyTheme}>
      ${i18n.t('No options found')}
    </Suggest.Empty>
  </Suggest.List>
</Suggest>
`;

const TEXT_AREA_USAGE = `
<Suggest value={value} onChange={setValue}>
  <Suggest.Field theme={SuggestFieldTheme}>
    <Suggest.TextArea
      theme={TextareaLightTheme}
      aria-label="${i18n.t('Company')}"
      placeholder="${i18n.t('Company')}"
      isAutosized
    />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme}>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
    <Suggest.Empty theme={SuggestEmptyTheme}>
      ${i18n.t('No options found')}
    </Suggest.Empty>
  </Suggest.List>
</Suggest>
`;

const OWN_FIELD_USAGE = `
<Suggest value={value} onChange={setValue}>
  <Suggest.Field theme={SuggestFieldTheme} isAutocompleteEnabled>
    <input
      aria-label="${i18n.t('Company')}"
      placeholder="${i18n.t('Company')}"
    />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme}>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
    <Suggest.Empty theme={SuggestEmptyTheme}>
      ${i18n.t('No options found')}
    </Suggest.Empty>
  </Suggest.List>
</Suggest>
`;

const LOAD_MORE_USAGE = `
<Suggest value={value} onChange={setValue}>
  <Suggest.Field
    theme={SuggestFieldTheme}
    filter={null}
    onSearch={search}
    searchDelay={300}
  >
    <Suggest.Input theme={InputLightTheme} aria-label="${i18n.t('Company')}" />
  </Suggest.Field>
  <Suggest.List
    theme={SuggestListTheme}
    onLoadMore={hasNext ? loadNext : undefined}
  >
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
    {isNextLoading && <Suggest.LoadingMore theme={SuggestLoadingMoreTheme} />}
  </Suggest.List>
</Suggest>
`;

const AUTOCOMPLETE_USAGE = `
<Suggest value={value} onChange={setValue}>
  <Suggest.Field theme={SuggestFieldTheme} isAutocompleteEnabled>
    <Suggest.Input theme={InputLightTheme} aria-label="${i18n.t('Company')}" />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme} isHighlightEnabled>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
    <Suggest.Empty theme={SuggestEmptyTheme}>
      ${i18n.t('No options found')}
    </Suggest.Empty>
  </Suggest.List>
</Suggest>
`;

const DISABLED_USAGE = `
<Suggest value={value} onChange={setValue}>
  <Suggest.Field theme={SuggestFieldTheme}>
    <Suggest.Input
      theme={InputLightTheme}
      aria-label="${i18n.t('Company')}"
      isDisabled
    />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme}>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
  </Suggest.List>
</Suggest>
`;

const GROUPS_USAGE = `
<Suggest value={value} onChange={setValue}>
  <Suggest.Field theme={SuggestFieldTheme}>
    <Suggest.Input theme={InputLightTheme} aria-label="${i18n.t('Field')}" />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme} stickyTitles="single">
    {groups.map(({ title, items }) => (
      <Suggest.Group key={title}>
        <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
          {title}
        </Suggest.GroupTitle>
        {items.map((item) => (
          <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
        ))}
      </Suggest.Group>
    ))}
  </Suggest.List>
</Suggest>
`;

const SERVER_USAGE = `
<Suggest value={value} onChange={setValue} isLoading={isLoading}>
  <Suggest.Field
    theme={SuggestFieldTheme}
    filter={null}
    minQueryLength={3}
    onSearch={loadCompanies}
    searchDelay={700}
  >
    <Suggest.Input theme={InputLightTheme} aria-label="${i18n.t('Company')}" />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme}>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
    {isFailed && (
      <Suggest.Error theme={SuggestErrorTheme}>
        ${i18n.t("Couldn't load the options.")}{' '}
        <Link theme={LinkPrimaryTheme} href="#" onClick={retry}>${i18n.t('Try again')}</Link>
      </Suggest.Error>
    )}
    <Suggest.Empty theme={SuggestEmptyTheme}>
      ${i18n.t('No options found')}
    </Suggest.Empty>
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

<Suggest value={value} onChange={handleChange} isLoading={isCreating}>
  <Suggest.Field theme={SuggestFieldTheme} value={text} onChange={setText}>
    <Suggest.Input
      theme={InputLightTheme}
      aria-label="${i18n.t('Company')}"
      isDisabled={isCreating}
    />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme}>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
    {canCreate && (
      <Suggest.Item
        item={{ value: CREATE, option: \`${i18n.t('Create company')} \${text}\`, title: text }}
        theme={SuggestItemTheme}
      />
    )}
  </Suggest.List>
</Suggest>
`;

const renderItems = (items: SuggestItem[]) =>
  items.map((item) => (
    <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
  ));

const COMPANY_LIST = (
  <Suggest.List theme={SuggestListTheme}>
    {renderItems(COMPANIES)}
    <Suggest.Empty theme={SuggestEmptyTheme}>
      {i18n.t('No options found')}
    </Suggest.Empty>
  </Suggest.List>
);

const COMPANY_INPUT = (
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
      <Suggest {...rest} value={value} onChange={handleChange} />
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
    <ControlledSuggest {...props} isLoading={status === 'loading'}>
      <Suggest.Field
        theme={SuggestFieldTheme}
        filter={null}
        minQueryLength={3}
        onSearch={handleSearch}
        searchDelay={700}
      >
        {COMPANY_INPUT}
      </Suggest.Field>
      <Suggest.List theme={SuggestListTheme}>
        {renderItems(items)}
        {status === 'failed' && (
          <Suggest.Error theme={SuggestErrorTheme}>
            {i18n.t("Couldn't load the options.")}{' '}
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
        <Suggest.Empty theme={SuggestEmptyTheme}>
          {i18n.t('No options found')}
        </Suggest.Empty>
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
      <Suggest value={value} onChange={handleChange} isLoading={isCreating}>
        <Suggest.Field
          theme={SuggestFieldTheme}
          value={text}
          onChange={handleTextChange}
        >
          <Suggest.Input
            theme={InputLightTheme}
            aria-label={i18n.t('Company')}
            placeholder={i18n.t('Company')}
            isDisabled={isCreating}
          />
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme}>
          {renderItems(items)}
          {canCreate && (
            <Suggest.Item
              item={{
                value: CREATE,
                option: `${i18n.t('Create company')} ${text}`,
                title: text,
              }}
              theme={SuggestItemTheme}
            />
          )}
        </Suggest.List>
      </Suggest>
    </div>
  );
};

const PORTION = 15;

const PORTIONS_COUNT = 4;

const LoadMoreSuggest = (props: SuggestProps) => {
  const [query, setQuery] = useState('');
  const [count, setCount] = useState(PORTION);
  const [isNextLoading, setIsNextLoading] = useState(false);

  /**
   * Stands for the server: it searches among all options, not only the loaded
   * ones.
   */
  const found = useMemo(
    () =>
      Array.from({ length: PORTION * PORTIONS_COUNT }, (_, index) => ({
        value: index + 1,
        option: `${i18n.t('Company')} ${index + 1}`,
      })).filter(({ option }) =>
        option.toLowerCase().includes(query.toLowerCase())
      ),
    [query]
  );

  const hasNext = count < found.length;

  const handleSearch = (nextQuery: string) => {
    setQuery(nextQuery);
    setCount(PORTION);
  };

  const handleLoadMore = () => {
    if (!hasNext) {
      return;
    }

    setIsNextLoading(true);
    setTimeout(() => {
      setCount((current) => current + PORTION);
      setIsNextLoading(false);
    }, SERVER_DELAY);
  };

  return (
    <ControlledSuggest {...props}>
      <Suggest.Field
        theme={SuggestFieldTheme}
        filter={null}
        onSearch={handleSearch}
        searchDelay={300}
      >
        {COMPANY_INPUT}
      </Suggest.Field>
      <Suggest.List theme={SuggestListTheme} onLoadMore={handleLoadMore}>
        {renderItems(found.slice(0, count))}
        {isNextLoading && (
          <Suggest.LoadingMore theme={SuggestLoadingMoreTheme} />
        )}
      </Suggest.List>
    </ControlledSuggest>
  );
};

const renderGroups = () =>
  GROUPS.map(({ title, items }) => (
    <Suggest.Group key={title}>
      <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
        {title}
      </Suggest.GroupTitle>
      {renderItems(items)}
    </Suggest.Group>
  ));

const GROUP_FIELD = (
  <Suggest.Field theme={SuggestFieldTheme}>
    <Suggest.Input
      theme={InputLightTheme}
      aria-label={i18n.t('Field')}
      placeholder={i18n.t('Field')}
    />
  </Suggest.Field>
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
    value: { control: false },
    defaultValue: { control: false },
    children: { control: false },
  },
  args: {
    onChange: action('onChange'),
    onOpenChange: action('onOpenChange'),
    children: (
      <>
        <Suggest.Field theme={SuggestFieldTheme}>{COMPANY_INPUT}</Suggest.Field>
        {COMPANY_LIST}
      </>
    ),
  },
  render: (props) => <ControlledSuggest {...props} />,
} satisfies Meta<typeof Suggest>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithInlineInput: Story = {
  args: {
    value: COMPANIES[0],
    children: (
      <>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.InlineInput
            theme={InlineInputPrimaryTheme}
            aria-label={i18n.t('Company')}
            placeholder={i18n.t('Company')}
          />
        </Suggest.Field>
        {COMPANY_LIST}
      </>
    ),
  },
  parameters: {
    docs: { source: { code: INLINE_INPUT_USAGE, language: 'jsx' } },
  },
};

export const WithTextArea: Story = {
  args: {
    children: (
      <>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.TextArea
            theme={TextareaLightTheme}
            aria-label={i18n.t('Company')}
            placeholder={i18n.t('Company')}
            isAutosized
          />
        </Suggest.Field>
        {COMPANY_LIST}
      </>
    ),
  },
  parameters: {
    docs: { source: { code: TEXT_AREA_USAGE, language: 'jsx' } },
  },
};

export const OwnField: Story = {
  args: {
    children: (
      <>
        <Suggest.Field theme={SuggestFieldTheme} isAutocompleteEnabled>
          <input
            aria-label={i18n.t('Company')}
            placeholder={i18n.t('Company')}
          />
        </Suggest.Field>
        {COMPANY_LIST}
      </>
    ),
  },
  parameters: {
    docs: { source: { code: OWN_FIELD_USAGE, language: 'jsx' } },
  },
};

export const AutocompleteAndHighlight: Story = {
  args: {
    children: (
      <>
        <Suggest.Field theme={SuggestFieldTheme} isAutocompleteEnabled>
          {COMPANY_INPUT}
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme} isHighlightEnabled>
          {renderItems(COMPANIES)}
          <Suggest.Empty theme={SuggestEmptyTheme}>
            {i18n.t('No options found')}
          </Suggest.Empty>
        </Suggest.List>
      </>
    ),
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
        <Suggest.List theme={SuggestListTheme}>{renderGroups()}</Suggest.List>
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
        <Suggest.List theme={SuggestListTheme} stickyTitles="stack">
          {renderGroups()}
        </Suggest.List>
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
  render: (props) => <ServerSuggest {...props} />,
  parameters: {
    docs: { source: { code: SERVER_USAGE, language: 'jsx' } },
  },
};

export const LoadMore: Story = {
  render: (props) => <LoadMoreSuggest {...props} />,
  parameters: {
    docs: { source: { code: LOAD_MORE_USAGE, language: 'jsx' } },
  },
};

export const CreateOption: Story = {
  render: (props) => <CreatingSuggest {...props} />,
  parameters: {
    docs: { source: { code: CREATE_USAGE, language: 'jsx' } },
  },
};

export const Disabled: Story = {
  args: {
    value: COMPANIES[0],
    children: (
      <>
        <Suggest.Field theme={SuggestFieldTheme}>
          <Suggest.Input
            theme={InputLightTheme}
            aria-label={i18n.t('Company')}
            isDisabled
          />
        </Suggest.Field>
        {COMPANY_LIST}
      </>
    ),
  },
  parameters: {
    docs: { source: { code: DISABLED_USAGE, language: 'jsx' } },
  },
};
