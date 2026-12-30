export default {
  /**
   * Used in sidebar
   */
  'Docs': 'Documentos',
  'Usage': 'Uso',
  'Themes': 'Temas',
  'Typography': 'Tipografia',
  'Components': 'Componentes',
  'Layout': 'Layout',
  'Default': 'Padrão',
  'Method': 'Método',
  'Sizes': 'Tamanhos',
  'Ellipsis': 'Reticências',
  'Loading': 'Carregando',
  'Icons': 'Ícones',
  'Refs': 'Referências',
  'Uncontrolled': 'Não controlado',
  'Checked Styles': 'Estilos verificados',
  'States': 'Estados',
  'Vertical': 'Vertical',
  'Multi Select': 'Seleção múltipla',
  'Invalid Placement': 'Posicionamento inválido',
  'Group': 'Grupo',
  'With Description': 'Com descrição',
  'With Icons': 'Com ícones',
  'Centered': 'Centralizado',
  'Custom Themes': 'Temas personalizados',
  'Autosize': 'Dimensionamento automático',
  'Directions': 'Direções',
  'Modes': 'Modos',
  'Vertical Menu': 'Menu vertical',
  'Stage Colors': 'Cores das etapas',
  'Areas': 'Áreas',
  'Collision': 'Colisão',
  'Controlled': 'Controlado',
  'Type': 'Tipo',

  /**
   * Used in docs
   */
  'Design tokens': 'Tokens de design',
  'Numeric values': 'Valores numéricos',
  'Name': 'Nome',
  'Description': 'Descrição',
  'Value': 'Valor',
  'Props': 'Propriedades',
  'Parameters': 'Parâmetros',
  'Component logic': 'Lógica do componente',
  'Page markup': 'Marcação da página',
  'Theme details': 'Detalhes do tema',

  /**
   * Components
   */

  /**
   * Text
   */
  'Plain text': 'Texto simples',
  'Long text that will be truncated.': 'Texto longo que será truncado.',

  /**
   * Button
   */
  'Go to Dashboard': 'Ir para o painel',
  'Success Ref': 'Referência de sucesso',
  'Invalid Ref': 'Referência inválida',
  'Data Attributes (Public API)': 'Atributos de dados (API pública)',
  'button-data-highlighted-description':
    'O botão utiliza o atributo `data-highlighted` como uma API pública para controlar seu estado destacado externamente. Quando esse atributo é adicionado ao elemento `<button>`, o botão será exibido em seu **estado de hover** (aplicando as variáveis de tema `--crm-ui-kit-button-hover-*`), mesmo que o cursor não esteja sobre ele.',
  'button-data-highlighted-usage':
    'Isso é útil quando o botão faz parte de um componente composto (por exemplo, um gatilho de menu dropdown) e precisa permanecer visualmente destacado enquanto seu painel associado estiver aberto.',

  /**
   * Checkbox
   */
  'Mark': 'Marcar',
  'Indeterminate': 'Indeterminado',
  'Disabled': 'Desabilitado',
  'Invalid': 'Inválido',
  'Check': 'Verificar',

  /**
   * CheckboxGroup
   */
  'Select All': 'Selecionar tudo',
  'Left': 'Esquerda',
  'Top': 'Topo',
  'Right': 'Direita',

  /**
   * FilterTabs
   */
  'One': 'Um',
  'Two': 'Dois',
  'Three': 'Três',
  'Four': 'Quatro',

  /**
   * Label
   */
  'How can our partners help you?': 'Como nossos parceiros podem te ajudar?',
  'Tell us about yourself': 'Fale sobre você',
  'Provide more information': 'Forneça mais informações',
  'Label text': 'Texto do rótulo',
  'Minimize chat apps within a single button':
    'Minimize os aplicativos de chat com um único botão',

  /**
   * Select
   */
  'Really very long option':
    'Uma opção muito looooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooonga',
  'Custom items with icons': 'Itens personalizados com ícones',
  'With preselected item': 'Com item pré-selecionado',
  'With Placeholder': 'Com placeholder',
  'Option': 'Opção',
  'Select an option': 'Selecione uma opção',
  'Search': 'Pesquisar',
  'Bot': 'Bot',
  'Currency': 'Moeda',
  "Couldn't load data.": 'Não foi possível carregar os dados.',
  'No bot selected': 'Nenhum bot selecionado',
  'No options found': 'Nenhuma opção encontrada',
  'Try again': 'Tentar novamente',
  'Currency used for international transfers':
    'Moeda utilizada para transferências internacionais',
  'Leads': 'Leads',
  'Date': 'Data',
  'Stage': 'Etapa',
  'Source': 'Fonte',
  'Contact': 'Contato',
  'Contact name': 'Nome do contato',
  'Phone': 'Telefone',
  'Email': 'E-mail',
  'Company': 'Empresa',
  'Company name': 'Nome da empresa',
  'Website': 'Site',
  'Address': 'Endereço',
  'Products': 'Produtos',
  'Product name': 'Nome do produto',
  'Price': 'Preço',
  'Quantity': 'Quantidade',
  'Customers': 'Clientes',
  'Next purchase': 'Próxima compra',
  'Purchase amount': 'Valor da compra',
  'Field': 'Campo',
  'No field selected': 'Nenhum campo selecionado',
  'Fields of the contact linked to the lead':
    'Campos do contato vinculado ao lead',
  'Groups': 'Grupos',
  'Sticky Group Titles': 'Títulos de grupo fixos',
  'Stacked Group Titles': 'Títulos de grupo empilhados',
  'Groups Without Search': 'Grupos sem pesquisa',
  'Option Before Groups': 'Opção antes dos grupos',
  'Long Group Titles': 'Títulos de grupo longos',
  'Group Titles With Badges': 'Títulos de grupo com emblemas',

  /**
   * Switcher
   */
  'Checked': 'Marcado',
  'Click me': 'Clique aqui',

  /**
   * TextArea
   */
  'Required field': 'Campo obrigatório',

  /**
   * ContextMenu
   */
  'contextmenu-data-attrs-intro':
    'O ContextMenu expõe diversos atributos `data-*` em seus elementos DOM renderizados. Esses atributos funcionam como uma API pública, permitindo que códigos externos os utilizem para estilização, testes e integração com outros componentes.',
  'contextmenu-trigger-highlighted-presence':
    'Quando o menu estiver **aberto** ou o gatilho estiver em **hover**',
  'contextmenu-trigger-highlighted-desc':
    'Indica que o gatilho está em um estado ativo, o que é útil para mantê-lo visualmente destacado enquanto o menu está aberto. Quando um `Button` é usado como filho com a prop `asChild`, os estilos de `:hover ou [data-highlighted]` do próprio botão são aplicados automaticamente.',
  'contextmenu-presence-always': '**Sempre**',
  'contextmenu-item-data-item-desc':
    'Atributo marcador presente em todos os itens do menu. Ele é usado internamente para navegação via teclado e lógica de posicionamento automático. Também pode ser utilizado em testes e seletores para direcionar itens específicos do menu.',
  'contextmenu-presence-focused-or-submenu':
    'Quando o item estiver em **foco/hover** ou quando seu **submenu estiver aberto**',
  'contextmenu-item-highlighted-desc':
    'Atributo padrão de destaque do Radix. Indica que o item está atualmente ativo — acionado por hover do mouse, foco via teclado ou pela abertura de um submenu filho (`SubRoot`).',
  'contextmenu-presence-non-selectable': 'Quando `isSelectable={false}`',
  'contextmenu-item-non-selectable-desc':
    'Presente em itens não selecionáveis. Esses itens são excluídos do ciclo de navegação por teclado e dos cálculos de posicionamento automático, e não fecham o menu quando clicados.',
  'contextmenu-checkbox-data-item-desc':
    'Mesmo marcador de `Item`. Presente em todos os itens de checkbox para navegação por teclado e posicionamento.',
  'contextmenu-checkbox-highlighted-desc':
    'Mesmo comportamento de `Item`. Fica ativo quando está em destaque ou quando um `SubRoot` filho está aberto dentro deste item de checkbox.',
  'contextmenu-radio-data-item-desc':
    'Mesmo marcador de `Item`. Presente em todos os itens de rádio para navegação por teclado e posicionamento.',
  'contextmenu-radio-highlighted-desc':
    'Mesmo comportamento de `Item`. Fica ativo quando está em destaque ou quando um `SubRoot` filho está aberto dentro deste item de rádio.',
  'contextmenu-subtrigger-data-item-desc':
    'Atributo marcador, igual ao de `Item`. Permite que o SubTrigger participe do ciclo de navegação por teclado.',
  'contextmenu-subtrigger-highlighted-presence':
    'Quando o **submenu estiver aberto** ou o item estiver em **destaque**',
  'contextmenu-subtrigger-highlighted-desc':
    'Mantém o gatilho visualmente ativo enquanto seu submenu estiver aberto, ou quando estiver em hover ou com foco.',
  'contextmenu-subtrigger-submenu-trigger-desc':
    'Marcador interno que identifica este elemento como um gatilho de submenu. Usado por `ItemRightSlot` e `useSubMenu` para detectar submenus aninhados.',
  'contextmenu-subroot-highlighted-presence':
    'Quando o **SubRoot** estiver aberto ou o item estiver em **destaque**',
  'contextmenu-subroot-highlighted-desc':
    'Mantém o gatilho visualmente ativo enquanto o menu SubRoot estiver exibido.',
  'contextmenu-subroot-submenu-trigger-desc':
    'Mesmo marcador de `SubTrigger`. Identifica este elemento como um gatilho de submenu para detecção interna por `ItemRightSlot` e `useSubMenu`.',
  'contextmenu-content-menu-level-value':
    'Número (`1` para raiz, `2+` para níveis aninhados)',
  'contextmenu-content-menu-level-desc':
    'Indica a profundidade de aninhamento do menu. O conteúdo raiz é nível `1`, e cada `SubContent` ou `SubRoot.Content` incrementa esse valor em um. É usado internamente para detecção de perda de foco, a fim de determinar quais menus estão abertos.',
  'Profile': 'Perfil',
  'User ID': 'ID do usuário',
  'Settings': 'Configurações',
  'Theme': 'Tema',
  'Light': 'Claro',
  'Dark': 'Escuro',
  'Lead': 'Lead',
  'Edit': 'Editar',
  'Delete': 'Excluir',
  'Export to PDF': 'Exportar para PDF',
  'Enable notifications': 'Ativar notificações',
  'Hover me': 'Passe o cursor',

  /**
   * Separator
   */
  '...LightTheme for light background': '...LightTheme para fundo claro',
  '...DarkTheme for dark background': '...DarkTheme para fundo escuro',

  /**
   * List
   */
  'Bulleted': 'Com marcadores',
  'Numbered': 'Numerada',
  'List level': 'Lista nível',
  'Bulleted List level': 'Lista com marcadores nível',
  'Numbered List level': 'Lista numerada nível',
  'Theming with Text component': 'Personalização com o componente Text',
  'List theming description':
    '`List` herda os tokens de tema do seu componente pai `Text`. Passe `theme` para `Text` — o `List` interno o recebe automaticamente sem precisar de sua própria prop `theme`.',

  /**
   * Tabs
   */
  'General': 'Geral',
  'Team': 'Equipe',
  'Automation': 'Automação',
  'Tabs general content':
    'Nome, idioma, fuso horário e formato de data do espaço de trabalho. Essas configurações se aplicam a todos os usuários do espaço de trabalho.',
  'Tabs team content':
    'Gerencie usuários, grupos e permissões de acesso. Convide os membros da equipe e controle o que eles podem ver e editar.',
  'Tabs automation content':
    'Gatilhos e bots que movem leads e criam tarefas automaticamente.',

  /**
   * StagePill
   */
  'Sales': 'Vendas',
  'Customer onboarding and support': 'Integração e apoio ao cliente',
  'Waiting for the contract to be signed':
    'A aguardar a assinatura do contrato',
  'New': 'Novo',

  /**
   * ColorPill
   */
  'ColorPill': 'ColorPill',
  'Contract discussion': 'Discussão do contrato',
  'Initial contact': 'Contacto inicial',
  'Closed - won': 'Fechado - ganho',
  'Paid': 'Pago',
  'Draft': 'Rascunho',
  'Rejected': 'Rejeitado',
  'Possible duplicate': 'Possível duplicado',

  /**
   * CheckboxesDropdown
   */
  'Without Search': 'Sem pesquisa',
  'With Label': 'Com rótulo',
  'Load More': 'Carregar mais',
  'Custom Option': 'Opção personalizada',
  'None selected': 'Nada selecionado',
  'All': 'Todos',
  'options': 'opções',
  'Select all': 'Selecionar tudo',
  'Select none': 'Desmarcar tudo',
  'Cities': 'Cidades',
  'Select at least one city': 'Selecione pelo menos uma cidade',
  'Custom time': 'Hora personalizada',
  'Hours': 'Horas',
  'Minutes': 'Minutos',
  '0 h': '0 h',
  '0 m': '0 min',
  'New York': 'Nova Iorque',
  'Los Angeles': 'Los Angeles',
  'Chicago': 'Chicago',
  'Houston': 'Houston',
  'Phoenix': 'Phoenix',
  'Philadelphia': 'Filadélfia',
  'San Antonio': 'Santo Antônio',
  'San Diego': 'San Diego',
  'Dallas': 'Dallas',
  'Austin': 'Austin',

  /**
   * ScrollArea
   */
  'Long text': 'Texto longo',

  /**
   * Pill
   */
  'Focus on click': 'Foco ao clicar',
  'Tag color': 'Cor da etiqueta',

  /**
   * ForkGroup
   */
  'Create a reminder': 'Criar um lembrete',
  'Schedule a reminder': 'Agendar um lembrete',
  'Recommended': 'Recomendado',
  'Choose a date on your calendar.': 'Escolha uma data no seu calendário.',
  'Duplicate a reminder': 'Duplicar um lembrete',
  'Start with an existing reminder.': 'Use um lembrete existente.',

  /**
   * Stepper
   */
  'Setup steps': 'Etapas de configuração',
  'General information': 'Informações gerais',
  'Review team preferences': 'Rever as preferências da equipe',
  'Confirm the final details': 'Confirmar os detalhes finais',

  /**
   * Suggest
   */
  'Create company': 'Criar empresa',
  "Couldn't load the options.": 'Não foi possível carregar as opções.',
  'With Inline Input': 'Com campo em linha',
  'With Text Area': 'Com área de texto',
  'Own Field': 'Campo próprio',
  'Autocomplete And Highlight': 'Preenchimento automático e destaque',
  'Server Search': 'Pesquisa no servidor',
  'Create Option': 'Criar opção',

  /**
   * DatePicker
   */
  'Choose a travel date': 'Selecionar uma data de viagem',
  'Uses one focusable child that forwards its props and ref. By default, the trigger renders a button.':
    'Usa um único filho que recebe o foco e encaminha as props e a ref. Por predefinição, o acionador é apresentado como um botão.',
  'Content of the field, typically `DatePicker.Icon` and `DatePicker.Value`.':
    'Conteúdo do campo, normalmente `DatePicker.Icon` e `DatePicker.Value`.',
  'Icon to show instead of the calendar icon.':
    'Ícone apresentado em vez do ícone de calendário.',
  'Text to show instead of the formatted selection.':
    'Texto apresentado em vez da seleção formatada.',
  'Display format for the selected date and both endpoints of a range. Selection values stay in YYYY-MM-DD format.':
    'Formato de apresentação da data selecionada e de ambas as datas de um intervalo. Os valores da seleção mantêm o formato YYYY-MM-DD.',
  'Accessible name of the dialog. Required.':
    'Nome acessível da caixa de diálogo. Obrigatório.',
  'Dialog content, typically `DatePicker.Calendar`.':
    'Conteúdo da caixa de diálogo, normalmente `DatePicker.Calendar`.',
  'Texts of the calendar: month names from January, short weekday names from Sunday and the names of the two month arrows. Required.':
    'Textos do calendário: nomes dos meses a partir de janeiro, nomes curtos dos dias a partir de domingo e nomes das duas setas do mês. Obrigatório.',
  'First weekday, from 0 for Sunday to 6 for Saturday.':
    'Primeiro dia da semana, de 0 para domingo a 6 para sábado.',
  'Shows the month and year or just the month. The accessible name of the grid includes the year in both formats.':
    'Apresenta o mês e o ano ou apenas o mês. O nome acessível da grelha inclui o ano em ambos os formatos.',
  'Day to open on while nothing is selected, in YYYY-MM-DD format. Sets the visible month and the day that takes focus, without selecting it. A popup reads it on every opening.':
    'Dia em que o calendário abre enquanto nada está selecionado, no formato YYYY-MM-DD. Define o mês visível e o dia que recebe o foco, sem o selecionar. A janela pop-up lê-o em cada abertura.',
  'Reports the month on screen in YYYY-MM format. Runs when the calendar mounts, for a popup on every opening, and whenever another month is shown.':
    'Indica o mês visível no formato YYYY-MM. É chamada quando o calendário é montado, numa janela pop-up em cada abertura, e sempre que é apresentado outro mês.',
  'Today': 'Hoje',
  'Date range': 'Intervalo de datas',
  'Travel calendar': 'Calendário da viagem',
  'Reschedule meeting': 'Reagendar a reunião',
  'Choose a meeting date': 'Escolha a data da reunião',
  'Date format': 'Formato da data',
  'Travel date': 'Data da viagem',

  /**
   * Modals
   */
  'Long Content': 'Conteúdo longo',
  'Image': 'Imagem',
  'Header Actions': 'Ações do cabeçalho',
  'Nested Modal': 'Modal aninhado',
  'Parts': 'Partes',
  'Dropdowns': 'Listas suspensas',
  'Ready window': 'Janela pronta a usar',
  'For a standard window: the content comes as props, the state is kept by your component.':
    'Para uma janela padrão: o conteúdo é passado por props e o estado é guardado pelo seu componente.',
  'Opening with showModal': 'Abertura com showModal',
  'For a window opened from an event handler or from code without React: it needs neither JSX nor a state.':
    'Para uma janela aberta a partir de um manipulador de eventos ou de código sem React: não precisa de JSX nem de estado.',
  'Building from parts': 'Composição por partes',
  'For a window with other contents or with a theme of your own on one of the parts.':
    'Para uma janela com outro conteúdo ou com um tema próprio numa das partes.',
  'Open window': 'Abrir janela',
  'Close': 'Fechar',
  'Cancel': 'Cancelar',
  'Save': 'Salvar',
  'New task': 'Nova tarefa',
  'Lead #24817': 'Lead #24817',
  'The assignee will get a notification.':
    'O responsável receberá uma notificação.',
  'Task text': 'Texto da tarefa',
  'Dropdowns in a window': 'Listas suspensas numa janela',
  'Theme of the window: its size, background, paddings, overlay and scrollbar.':
    'Tema da janela: o seu tamanho, fundo, margens internas, sobreposição e barra de deslocamento.',
  'Escape or a click outside closes only what is on top.':
    'Escape ou um clique fora fecha apenas o que está por cima.',
  'Import contacts': 'Importar contatos',
  'Upload a file, match the columns and check the result.':
    'Envie um arquivo, associe as colunas e confira o resultado.',
  'Scheduling': 'Agendamento',
  'Clients choose a free time on the booking page, and the meeting appears in the calendar.':
    'Os clientes escolhem um horário livre na página de reservas e a reunião aparece no calendário.',
  'Delete the pipeline?': 'Excluir o funil?',
  'All 24 leads will move to the archive.': 'Os 24 leads irão para o arquivo.',
  'The new menu is on': 'O novo menu está ativado',
  'You can switch back to the classic menu at any time.':
    'Você pode voltar ao menu clássico a qualquer momento.',
  'Got it': 'Entendi',
  'Oops! Something went wrong': 'Ops! Algo deu errado',
  'Successfully submitted': 'Enviado com sucesso',
  'The bot will start in a minute.': 'O bot começará em um minuto.',
  'Go to Salesbot': 'Ir para o Salesbot',
  'Limit reached': 'Limite atingido',
  'You are using 2 of 2 available connections.':
    'Você está usando 2 de 2 conexões disponíveis.',
  'Go to billing': 'Ir para o faturamento',
  'Pro plan': 'Plano Pro',

  /**
   * ColorPicker
   */
  'Accent color': 'Cor de destaque',
  'Color code': 'Código da cor',

  /**
   * Tooltip
   */
  'Side of the trigger the tooltip opens on. The opposite one is used when there is no room.':
    'Lado do elemento em que o tooltip abre. Se não houver espaço, é usado o oposto.',

  /**
   * DataList
   */
  'Printed on invoices and delivery notes. Check the floor and the postal code before you save the address.':
    'É impressa nas faturas e guias de remessa. Verifique o andar e o código postal antes de guardar a morada.',
  'Avenida da Liberdade 110, second floor, 1250-096 Lisbon, Portugal':
    'Avenida da Liberdade 110, segundo andar, 1250-096 Lisboa, Portugal',

  /**
   * InlineTabs
   */
  'Access rights and integrations of the workspace.':
    'Direitos de acesso e integrações do espaço de trabalho.',
  'More tabs': 'Mais abas',
  'Sections': 'Seções',
};
