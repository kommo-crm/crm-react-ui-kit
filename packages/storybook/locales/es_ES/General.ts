export default {
  /**
   * Used in sidebar
   */
  'Docs': 'Documentos',
  'Usage': 'Uso',
  'Themes': 'Temas',
  'Typography': 'Tipografía',
  'Components': 'Componentes',
  'Layout': 'Distribución',
  'Default': 'Predeterminado',
  'Method': 'Método',
  'Sizes': 'Tamaños',
  'Ellipsis': 'Elipsis',
  'Loading': 'Cargando',
  'Icons': 'Íconos',
  'Refs': 'Referencias',
  'Uncontrolled': 'No controlado',
  'Checked Styles': 'Estilos verificados',
  'States': 'Estados',
  'Vertical': 'Vertical',
  'Multi Select': 'Deshabilitado',
  'Invalid Placement': 'Selección múltiple',
  'Group': 'Grupo',
  'With Description': 'Con descripción',
  'With Icons': 'Con íconos',
  'Centered': 'Centrado',
  'Custom Themes': 'Temas personalizados',
  'Autosize': 'Ajuste automático',
  'Directions': 'Direcciones',
  'Modes': 'Modos',
  'Vertical Menu': 'Menú vertical',
  'Stage Colors': 'Colores de etapas',
  'Areas': 'Áreas',
  'Collision': 'Colisión',
  'Controlled': 'Controlado',
  'Type': 'Tipo',

  /**
   * Used in docs
   */
  'Design tokens': 'Tokens de diseño',
  'Numeric values': 'Valores numéricos',
  'Name': 'Nombre',
  'Description': 'Descripción',
  'Value': 'Valor',
  'Props': 'Propiedades',
  'Parameters': 'Parámetros',
  'Component logic': 'Lógica del componente',
  'Page markup': 'Marcador de página',
  'Theme details': 'Detalles del tema',

  /**
   * Components
   */

  /**
   * Text
   */
  'Plain text': 'Texto simple',
  'Long text that will be truncated.': 'Texto largo que será truncado.',

  /**
   * Button
   */
  'Go to Dashboard': 'Ir al Panel',
  'Success Ref': 'Referencia de éxito',
  'Invalid Ref': 'Referencia no válida',
  'Data Attributes (Public API)': 'Atributos de datos (API pública)',
  'button-data-highlighted-description':
    'El botón utiliza el atributo `data-highlighted` como una API pública para controlar su estado resaltado de forma externa. Cuando se agrega este atributo al elemento `<button>`, el botón se mostrará en su **estado hover** (aplicando las variables de tema `--crm-ui-kit-button-hover-*`), incluso si el cursor no se encuentra sobre él.',
  'button-data-highlighted-usage':
    'Esto es útil cuando el botón forma parte de un componente compuesto (por ejemplo, un disparador de menú desplegable) y necesita permanecer visualmente resaltado mientras su panel asociado se encuentra abierto.',

  /**
   * Checkbox
   */
  'Mark': 'Marcar',
  'Indeterminate': 'Indeterminado',
  'Disabled': 'Deshabilitado',
  'Invalid': 'No válido',
  'Check': 'Verificar',

  /**
   * CheckboxGroup
   */
  'Select All': 'Seleccionar todo',
  'Left': 'Izquierda',
  'Top': 'Arriba',
  'Right': 'Derecha',

  /**
   * FilterTabs
   */
  'One': 'Uno',
  'Two': 'Dos',
  'Three': 'Tres',
  'Four': 'Cuatro',

  /**
   * Label
   */
  'How can our partners help you?': '¿Cómo pueden ayudarte nuestros socios?',
  'Tell us about yourself': 'Cuéntanos sobre ti',
  'Provide more information': 'Proporciona más información',
  'Label text': 'Texto de la etiqueta',
  'Minimize chat apps within a single button':
    'Minimiza las aplicaciones de chat con un solo botón',

  /**
   * Select
   */
  'Really very long option':
    'Una opción muy laaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaarga opción',
  'Custom items with icons': 'Elementos personalizados con íconos',
  'With preselected item': 'Con ítem preseleccionado',
  'With Placeholder': 'Con placeholder',
  'Option': 'Opción',
  'Select an option': 'Selecciona una opción',
  'Search': 'Buscar',
  'Bot': 'Bot',
  'Currency': 'Moneda',
  "Couldn't load data.": 'No se pudieron cargar los datos.',
  'No bot selected': 'Ningún bot seleccionado',
  'No options found': 'No se encontraron opciones',
  'Try again': 'Volver a intentar',
  'Currency used for international transfers':
    'Moneda utilizada para transferencias internacionales',
  'Leads': 'Leads',
  'Date': 'Fecha',
  'Stage': 'Etapa',
  'Source': 'Fuente',
  'Contact': 'Contacto',
  'Contact name': 'Nombre del contacto',
  'Phone': 'Teléfono',
  'Email': 'Correo electrónico',
  'Company': 'Empresa',
  'Company name': 'Nombre de la empresa',
  'Website': 'Sitio web',
  'Address': 'Dirección',
  'Products': 'Productos',
  'Product name': 'Nombre del producto',
  'Price': 'Precio',
  'Quantity': 'Cantidad',
  'Customers': 'Clientes',
  'Next purchase': 'Próxima compra',
  'Purchase amount': 'Importe de la compra',
  'Field': 'Campo',
  'No field selected': 'Ningún campo seleccionado',
  'Fields of the contact linked to the lead':
    'Campos del contacto vinculado al lead',
  'Groups': 'Grupos',
  'Sticky Group Titles': 'Títulos de grupo fijos',
  'Stacked Group Titles': 'Títulos de grupo apilados',
  'Groups Without Search': 'Grupos sin búsqueda',
  'Option Before Groups': 'Opción antes de los grupos',
  'Long Group Titles': 'Títulos de grupo largos',
  'Group Titles With Badges': 'Títulos de grupo con insignias',

  /**
   * Switcher
   */
  'Checked': 'Marcado',
  'Click me': 'Haz clic aquí',

  /**
   * TextArea
   */
  'Required field': 'Campo requerido',

  /**
   * ContextMenu
   */
  'contextmenu-data-attrs-intro':
    'El ContextMenu expone varios atributos `data-*` en los elementos DOM que renderiza. Estos atributos funcionan como una API pública, lo que permite que el código externo los utilice para estilos, pruebas e integración con otros componentes.',
  'contextmenu-trigger-highlighted-presence':
    'Cuando el menú está **abierto** o el disparador está en **hover**',
  'contextmenu-trigger-highlighted-desc':
    'Indica que el disparador está en estado activo, lo cual es útil para mantenerlo resaltado visualmente mientras el menú está abierto. Cuando se usa un `Button` como elemento secundario con la propiedad `asChild`, los estilos propios del botón `:hover o [data-highlighted]` se aplican automáticamente.',
  'contextmenu-presence-always': '**Siempre**',
  'contextmenu-item-data-item-desc':
    'Atributo marcador presente en cada ítem del menú. Se utiliza internamente para la navegación por teclado y la lógica de posicionamiento automático. También puede usarse en pruebas y selectores para apuntar a ítems específicos del menú.',
  'contextmenu-presence-focused-or-submenu':
    'Cuando el ítem está **enfocado/en hover** o su **submenú está abierto**',
  'contextmenu-item-highlighted-desc':
    'Atributo de resaltado estándar de Radix. Indica que el elemento está activo en ese momento; se activa al pasar el cursor por encima, al recibir el foco del teclado o cuando hay un submenú secundario abierto (`SubRoot`).',
  'contextmenu-presence-non-selectable': 'Cuando `isSelectable={false}`',
  'contextmenu-item-non-selectable-desc':
    'Presente en ítems no seleccionables. Estos ítems quedan excluidos del ciclo de navegación por teclado y de los cálculos de posicionamiento automático, y no cierran el menú al hacer clic en ellos.',
  'contextmenu-checkbox-data-item-desc':
    'Mismo marcador que `Item`. Presente en cada casilla de verificación para el posicionamiento y la navegación por teclado.',
  'contextmenu-checkbox-highlighted-desc':
    'Mismo comportamiento que `Item`. Activo cuando está resaltado o cuando un elemento secundario `SubRoot` está abierto dentro de este elemento de casilla de verificación.',
  'contextmenu-radio-data-item-desc':
    'Mismo marcador que `Item`. Presente en todos los elementos de radio para el posicionamiento y la navegación por teclado.',
  'contextmenu-radio-highlighted-desc':
    'Mismo comportamiento que `Item`. Activo cuando está resaltado o cuando un elemento secundario `SubRoot` está abierto dentro de este elemento de radio.',
  'contextmenu-subtrigger-data-item-desc':
    'Atributo marcador, igual que `Item`. Permite que el SubTrigger participe en el ciclo de navegación por teclado.',
  'contextmenu-subtrigger-highlighted-presence':
    'Cuando el submenú está **abierto** o el ítem está **resaltado**',
  'contextmenu-subtrigger-highlighted-desc':
    'Mantiene el disparador visualmente activo mientras su submenú está abierto, o cuando está en hover o enfocado.',
  'contextmenu-subtrigger-submenu-trigger-desc':
    'Atributo interno que identifica este elemento como un disparador de submenú. Es utilizado por `ItemRightSlot` y `useSubMenu` para detectar submenús anidados.',
  'contextmenu-subroot-highlighted-presence':
    'Cuando el **SubRoot está abierto** o el ítem está **resaltado**',
  'contextmenu-subroot-highlighted-desc':
    'Mantiene el disparador visualmente activo mientras el menú SubRoot está visible.',
  'contextmenu-subroot-submenu-trigger-desc':
    'Mismo marcador que `SubTrigger`. Identifica este elemento como un disparador de submenú para su detección interna por `ItemRightSlot` y `useSubMenu`.',
  'contextmenu-content-menu-level-value':
    'Número (`1` para raíz, `2+` para anidados)',
  'contextmenu-content-menu-level-desc':
    'Indica la profundidad de anidación del menú. El contenido raíz es nivel `1`, y cada `SubContent` o `SubRoot.Content` incrementa el nivel en uno. Se utiliza internamente para detectar la pérdida de foco y determinar qué menús están abiertos.',
  'Profile': 'Perfil',
  'User ID': 'ID de usuario',
  'Settings': 'Configuración',
  'Theme': 'Tema',
  'Light': 'Claro',
  'Dark': 'Oscuro',
  'Lead': 'Lead',
  'Edit': 'Editar',
  'Delete': 'Eliminar',
  'Export to PDF': 'Exportar a PDF',
  'Enable notifications': 'Activar notificaciones',
  'Hover me': 'Pasa el cursor',

  /**
   * Separator
   */
  '...LightTheme for light background': '...LightTheme para fondo claro',
  '...DarkTheme for dark background': '...DarkTheme para fondo oscuro',

  /**
   * List
   */
  'Bulleted': 'Con viñetas',
  'Numbered': 'Numerada',
  'List level': 'Lista nivel',
  'Bulleted List level': 'Lista con viñetas nivel',
  'Numbered List level': 'Lista numerada nivel',
  'Theming with Text component': 'Personalización con el componente Text',
  'List theming description':
    '`List` hereda los tokens de tema de su componente padre `Text`. Pasa `theme` a `Text` — el `List` interior lo recoge automáticamente sin necesitar su propia prop `theme`.',

  /**
   * Tabs
   */
  'General': 'General',
  'Team': 'Equipo',
  'Automation': 'Automatización',
  'Tabs general content':
    'Nombre, idioma, zona horaria y formato de la fecha del espacio de trabajo. Esta configuración se aplica a todos los usuarios del espacio de trabajo.',
  'Tabs team content':
    'Gestiona usuarios, grupos y permisos de acceso. Invita a tu equipo y controla qué pueden ver y editar.',
  'Tabs automation content':
    'Disparadores y bots que mueven leads y crean tareas automáticamente.',

  /**
   * StagePill
   */
  'Sales': 'Ventas',
  'Customer onboarding and support': 'Incorporación y atención de clientes',
  'Waiting for the contract to be signed': 'Esperando la firma del contrato',
  'New': 'Nuevo',

  /**
   * ColorPill
   */
  'ColorPill': 'ColorPill',
  'Contract discussion': 'Discusión del contrato',
  'Initial contact': 'Contacto inicial',
  'Closed - won': 'Cerrado - ganado',
  'Paid': 'Pagado',
  'Draft': 'Borrador',
  'Rejected': 'Rechazado',
  'Possible duplicate': 'Posible duplicado',

  /**
   * CheckboxesDropdown
   */
  'Without Search': 'Sin búsqueda',
  'With Label': 'Con etiqueta',
  'Load More': 'Cargar más',
  'Custom Option': 'Opción personalizada',
  'None selected': 'Nada seleccionado',
  'All': 'Todos',
  'options': 'opciones',
  'Select all': 'Seleccionar todo',
  'Select none': 'No seleccionar nada',
  'Cities': 'Ciudades',
  'Select at least one city': 'Selecciona al menos una ciudad',
  'Custom time': 'Hora personalizada',
  'Hours': 'Horas',
  'Minutes': 'Minutos',
  '0 h': '0 h',
  '0 m': '0 min',
  'New York': 'Nueva York',
  'Los Angeles': 'Los Ángeles',
  'Chicago': 'Chicago',
  'Houston': 'Houston',
  'Phoenix': 'Phoenix',
  'Philadelphia': 'Filadelfia',
  'San Antonio': 'San Antonio',
  'San Diego': 'San Diego',
  'Dallas': 'Dallas',
  'Austin': 'Austin',

  /**
   * ScrollArea
   */
  'Long text': 'Texto largo',

  /**
   * Pill
   */
  'Focus on click': 'Foco al hacer clic',
  'Tag color': 'Color de la etiqueta',

  /**
   * ForkGroup
   */
  'Create a reminder': 'Crear un recordatorio',
  'Schedule a reminder': 'Programar un recordatorio',
  'Recommended': 'Recomendado',
  'Choose a date on your calendar.': 'Elige una fecha en tu calendario.',
  'Duplicate a reminder': 'Duplicar un recordatorio',
  'Start with an existing reminder.': 'Usa un recordatorio existente.',

  /**
   * Stepper
   */
  'Setup steps': 'Pasos de configuración',
  'General information': 'Información general',
  'Review team preferences': 'Revisar las preferencias del equipo',
  'Confirm the final details': 'Confirmar los detalles finales',

  /**
   * Suggest
   */
  'Create company': 'Crear empresa',
  "Couldn't load the options.": 'No se pudieron cargar las opciones.',
  'With Inline Input': 'Con campo en línea',
  'With Text Area': 'Con área de texto',
  'Own Field': 'Campo propio',
  'Autocomplete And Highlight': 'Autocompletado y resaltado',
  'Server Search': 'Búsqueda en el servidor',
  'Create Option': 'Crear opción',

  /**
   * DatePicker
   */
  'Choose a travel date': 'Seleccionar una fecha de viaje',
  'Uses one focusable child that forwards its props and ref. By default, the trigger renders a button.':
    'Usa un único hijo que admite el foco y reenvía sus props y su ref. Por defecto, el disparador se muestra como un botón.',
  'Content of the field, typically `DatePicker.Icon` and `DatePicker.Value`.':
    'Contenido del campo, habitualmente `DatePicker.Icon` y `DatePicker.Value`.',
  'Icon to show instead of the calendar icon.':
    'Icono que se muestra en lugar del icono de calendario.',
  'Text to show instead of the formatted selection.':
    'Texto que se muestra en lugar de la selección con formato.',
  'Display format for the selected date and both endpoints of a range. Selection values stay in YYYY-MM-DD format.':
    'Formato de visualización de la fecha seleccionada y de ambos extremos de un intervalo. Los valores de selección mantienen el formato YYYY-MM-DD.',
  'Accessible name of the dialog. Required.':
    'Nombre accesible del diálogo. Obligatorio.',
  'Dialog content, typically `DatePicker.Calendar`.':
    'Contenido del diálogo, habitualmente `DatePicker.Calendar`.',
  'Texts of the calendar: month names from January, short weekday names from Sunday and the names of the two month arrows. Required.':
    'Textos del calendario: nombres de los meses desde enero, nombres cortos de los días desde el domingo y nombres de las dos flechas de mes. Obligatorio.',
  'First weekday, from 0 for Sunday to 6 for Saturday.':
    'Primer día de la semana, de 0 para el domingo a 6 para el sábado.',
  'Shows the month and year or just the month. The accessible name of the grid includes the year in both formats.':
    'Muestra el mes y el año o solo el mes. El nombre accesible de la cuadrícula incluye el año en ambos formatos.',
  'Day to open on while nothing is selected, in YYYY-MM-DD format. Sets the visible month and the day that takes focus, without selecting it. A popup reads it on every opening.':
    'Día en el que se abre el calendario mientras no hay nada seleccionado, en formato YYYY-MM-DD. Define el mes visible y el día que recibe el foco, sin seleccionarlo. La ventana emergente lo lee en cada apertura.',
  'Reports the month on screen in YYYY-MM format. Runs when the calendar mounts, for a popup on every opening, and whenever another month is shown.':
    'Informa del mes visible en formato YYYY-MM. Se llama al montar el calendario, en una ventana emergente en cada apertura, y cada vez que se muestra otro mes.',
  'Today': 'Hoy',
  'Date range': 'Intervalo de fechas',
  'Travel calendar': 'Calendario del viaje',
  'Reschedule meeting': 'Reprogramar la reunión',
  'Choose a meeting date': 'Elige la fecha de la reunión',
  'Date format': 'Formato de fecha',
  'Travel date': 'Fecha del viaje',

  /**
   * Modals
   */
  'Long Content': 'Contenido largo',
  'Image': 'Imagen',
  'Header Actions': 'Acciones del encabezado',
  'Nested Modal': 'Modal anidado',
  'Parts': 'Partes',
  'Dropdowns': 'Listas desplegables',
  'Ready window': 'Ventana lista para usar',
  'For a standard window: the content comes as props, the state is kept by your component.':
    'Para una ventana estándar: el contenido se pasa por props y el estado lo guarda su componente.',
  'Opening with showModal': 'Apertura con showModal',
  'For a window opened from an event handler or from code without React: it needs neither JSX nor a state.':
    'Para una ventana que se abre desde un controlador de eventos o desde código sin React: no necesita JSX ni estado.',
  'Building from parts': 'Composición por partes',
  'For a window with other contents or with a theme of your own on one of the parts.':
    'Para una ventana con otro contenido o con un tema propio en alguna de las partes.',
  'Open window': 'Abrir ventana',
  'Close': 'Cerrar',
  'Cancel': 'Cancelar',
  'Save': 'Guardar',
  'New task': 'Nueva tarea',
  'Lead #24817': 'Lead #24817',
  'The assignee will get a notification.':
    'El responsable recibirá una notificación.',
  'Task text': 'Texto de la tarea',
  'Dropdowns in a window': 'Listas desplegables en una ventana',
  'Theme of the window: its size, background, paddings, overlay and scrollbar.':
    'Tema de la ventana: su tamaño, fondo, márgenes internos, capa de fondo y barra de desplazamiento.',
  'Escape or a click outside closes only what is on top.':
    'Escape o un clic fuera cierra solo lo que está encima.',
  'Import contacts': 'Importar contactos',
  'Upload a file, match the columns and check the result.':
    'Sube un archivo, relaciona las columnas y comprueba el resultado.',
  'Scheduling': 'Programación',
  'Clients choose a free time on the booking page, and the meeting appears in the calendar.':
    'Los clientes eligen una hora libre en la página de reservas y la reunión aparece en el calendario.',
  'Delete the pipeline?': '¿Eliminar el embudo?',
  'All 24 leads will move to the archive.': 'Los 24 leads pasarán al archivo.',
  'The new menu is on': 'El nuevo menú está activado',
  'You can switch back to the classic menu at any time.':
    'Puedes volver al menú clásico en cualquier momento.',
  'Got it': 'Entendido',
  'Oops! Something went wrong': '¡Vaya! Algo salió mal',
  'Successfully submitted': 'Enviado correctamente',
  'The bot will start in a minute.': 'El bot se iniciará en un minuto.',
  'Go to Salesbot': 'Ir a Salesbot',
  'Limit reached': 'Límite alcanzado',
  'You are using 2 of 2 available connections.':
    'Estás usando 2 de 2 conexiones disponibles.',
  'Go to billing': 'Ir a facturación',
  'Pro plan': 'Plan Pro',

  /**
   * ColorPicker
   */
  'Accent color': 'Color de acento',
  'Color code': 'Código de color',

  /**
   * Tooltip
   */
  'Side of the trigger the tooltip opens on. The opposite one is used when there is no room.':
    'Lado del elemento en el que se abre el tooltip. Si no hay espacio, se usa el opuesto.',

  /**
   * DataList
   */
  'Printed on invoices and delivery notes. Check the floor and the postal code before you save the address.':
    'Se imprime en facturas y albaranes. Comprueba el piso y el código postal antes de guardar la dirección.',
  'Avenida da Liberdade 110, second floor, 1250-096 Lisbon, Portugal':
    'Avenida da Liberdade 110, segundo piso, 1250-096 Lisboa, Portugal',

  /**
   * InlineTabs
   */
  'Access rights and integrations of the workspace.':
    'Derechos de acceso e integraciones del espacio de trabajo.',
  'More tabs': 'Más pestañas',
  'Sections': 'Secciones',
};
