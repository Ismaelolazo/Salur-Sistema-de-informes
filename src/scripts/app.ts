import { seedData, type DemoRow, type DemoState } from '../data/demo';

type ViewName = 'dashboard' | 'equipment' | 'maintenance' | 'reports' | 'acts' | 'warehouse' | 'quotes' | 'calendar';
type FormField = { name: string; label: string; type?: 'text' | 'date' | 'number' | 'tel' | 'textarea' | 'select'; required?: boolean; wide?: boolean; placeholder?: string; options?: string[]; value?: string };

const STORAGE_KEY = 'salur-prototype-demo-v1';
const labels: Record<ViewName, string> = {
  dashboard: 'Resumen', equipment: 'Equipos', maintenance: 'Mantenimientos', reports: 'Informes técnicos',
  acts: 'Actas y certificados', warehouse: 'Revisión en almacén', quotes: 'Cotizaciones', calendar: 'Calendario semanal'
};
const viewActions: Partial<Record<ViewName, { label: string; action: string }>> = {
  equipment: { label: 'Registrar equipo', action: 'equipment-create' },
  maintenance: { label: 'Programar servicio', action: 'maintenance-create' },
  reports: { label: 'Nuevo informe', action: 'report-create' },
  acts: { label: 'Nueva acta', action: 'act-create' },
  warehouse: { label: 'Registrar revisión', action: 'warehouse-create' },
  quotes: { label: 'Solicitar cotización', action: 'quote-create' },
  calendar: { label: 'Programar actividad', action: 'maintenance-create' }
};
const rowCollections: Record<string, keyof DemoState> = {
  equipment: 'equipment', maintenance: 'maintenance', reports: 'reports', acts: 'acts', warehouse: 'warehouse', quotes: 'quotes'
};
const collectionLabels: Record<string, string> = {
  equipment: 'equipo', maintenance: 'servicio', reports: 'informe técnico', acts: 'acta / certificado', warehouse: 'revisión de almacén', quotes: 'cotización'
};
let state: DemoState = loadState();
let currentView: ViewName = 'dashboard';
let calendarOffset = 0;
let globalSearch = '';
let toastTimer = 0;

function cloneSeed(): DemoState {
  return JSON.parse(JSON.stringify(seedData)) as DemoState;
}

function loadState(): DemoState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return cloneSeed();
    const parsed = JSON.parse(saved) as Partial<DemoState>;
    const seed = cloneSeed();
    return {
      equipment: Array.isArray(parsed.equipment) ? parsed.equipment : seed.equipment,
      maintenance: Array.isArray(parsed.maintenance) ? parsed.maintenance : seed.maintenance,
      reports: Array.isArray(parsed.reports) ? parsed.reports : seed.reports,
      acts: Array.isArray(parsed.acts) ? parsed.acts : seed.acts,
      warehouse: Array.isArray(parsed.warehouse) ? parsed.warehouse : seed.warehouse,
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : seed.quotes
    };
  } catch {
    return cloneSeed();
  }
}

function saveState(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast('El navegador no pudo guardar el cambio.');
  }
}

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
}

function todayISO(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function formatDate(value: string | undefined, options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }): string {
  if (!value) return '—';
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? escapeHtml(value) : new Intl.DateTimeFormat('es-BO', options).format(date);
}

function formatCurrency(value: string | undefined): string {
  if (!value || value === '—') return 'Por definir';
  const numeric = Number(value.replace(/[^\d,.-]/g, '').replace(',', '.'));
  return Number.isFinite(numeric) ? new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB', maximumFractionDigits: 0 }).format(numeric) : escapeHtml(value);
}

function statusClass(value: string | undefined): string {
  const v = (value ?? '').toLowerCase();
  if (/(entregado|realizado|archivad|aceptad|revisado|registrad|operativo)/.test(v)) return 'status--green';
  if (/(pendiente|espera|programado|revisi[oó]n|borrador)/.test(v)) return 'status--amber';
  if (/(requiere|atrasad|vencid|rechaz|no acept)/.test(v)) return 'status--red';
  return 'status--blue';
}

function badge(value: string | undefined): string {
  const safe = escapeHtml(value || 'Sin estado');
  return `<span class="status-pill ${statusClass(value)}"><span class="status-pill__dot"></span>${safe}</span>`;
}

function icon(name: string): string {
  const paths: Record<string, string> = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    printer: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z"/>',
    chart: '<path d="M3 3v18h18M7 14l4-4 4 3 6-7"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.file}</svg>`;
}

function actionButton(label: string, action: string, kind = 'secondary', extra = ''): string {
  return `<button class="button button--${kind} ${extra}" type="button" data-action="${escapeHtml(action)}">${kind === 'primary' ? `<span class="button__icon">${icon('plus')}</span>` : ''}${escapeHtml(label)}</button>`;
}

function pageHeading(title: string, description: string, action?: { label: string; action: string }): string {
  const button = action ? actionButton(action.label, action.action, 'primary') : '';
  return `<div class="page-heading"><div><div class="eyebrow"><span class="eyebrow__line"></span> SALUR · OPERACIONES</div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></div><div class="page-heading__actions">${button}</div></div>`;
}

function searchTools(placeholder = 'Buscar en los registros…', filterOptions: string[] = []): string {
  const options = filterOptions.length ? `<label class="select-wrap"><span class="sr-only">Filtrar por estado</span><select id="table-status-filter"><option value="">Todos los estados</option>${filterOptions.map((x) => `<option value="${escapeHtml(x.toLowerCase())}">${escapeHtml(x)}</option>`).join('')}</select><span class="select-chevron">⌄</span></label>` : '';
  return `<div class="table-tools"><label class="table-search">${icon('search')}<input id="table-search" type="search" placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(globalSearch)}"/><kbd>⌕</kbd></label>${options}<button class="button button--quiet" type="button" data-action="export-csv">${icon('download')}<span>Exportar CSV</span></button></div>`;
}

function emptyState(title: string, body: string): string {
  return `<div class="empty-state"><span class="empty-state__icon">${icon('file')}</span><strong>${escapeHtml(title)}</strong><p>${escapeHtml(body)}</p></div>`;
}

function recordRow(kind: string, row: DemoRow, cells: string[], status: string): string {
  const search = Object.values(row).join(' ').toLowerCase();
  return `<tr data-record-row data-status="${escapeHtml(status.toLowerCase())}" data-search="${escapeHtml(search)}"><td><span class="table-id">${escapeHtml(row.id)}</span></td>${cells.map((cell) => `<td>${cell}</td>`).join('')}<td>${badge(status)}</td><td class="table-action"><button class="icon-button icon-button--row" type="button" title="Ver ${escapeHtml(collectionLabels[kind])}" aria-label="Ver ${escapeHtml(collectionLabels[kind])} ${escapeHtml(row.id)}" data-action="view-record" data-kind="${escapeHtml(kind)}" data-id="${escapeHtml(row.id)}">${icon('chevron')}</button></td></tr>`;
}

function tableShell(headers: string[], rows: string[], emptyTitle: string, emptyBody: string): string {
  return `<div class="table-scroll"><table class="data-table"><thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.join('') : `<tr><td colspan="${headers.length}">${emptyState(emptyTitle, emptyBody)}</td></tr>`}</tbody></table></div>`;
}

function renderDashboard(): string {
  const pendingMaintenance = state.maintenance.filter((r) => !['realizado', 'completado'].includes((r.status ?? '').toLowerCase())).length;
  const openReports = state.reports.filter((r) => !['entregado', 'archivado'].includes((r.status ?? '').toLowerCase())).length;
  const dueToday = state.maintenance.filter((r) => r.plannedDate === todayISO() && r.status !== 'Realizado').length;
  const cityCounts = ['La Paz', 'Cochabamba', 'Santa Cruz', 'Oruro'].map((city) => ({ city, total: state.equipment.filter((r) => r.city === city).length }));
  const maxCity = Math.max(...cityCounts.map((x) => x.total), 1);
  const upcoming = [...state.maintenance].filter((r) => r.status !== 'Realizado').sort((a, b) => (a.plannedDate ?? '').localeCompare(b.plannedDate ?? '')).slice(0, 4);
  const recent = [...state.reports].slice(0, 4);
  return `${pageHeading('Servicio técnico, bajo control', 'Una vista clara del ciclo de vida de cada equipo: agenda, atención e informes.', { label: 'Crear informe', action: 'report-create' })}
    <section class="welcome-panel"><div class="welcome-panel__copy"><span class="welcome-panel__tag">SISTEMA DE GESTIÓN TÉCNICA</span><h2>Del equipo al informe, <em>sin perder el hilo.</em></h2><p>Consulta historiales, coordina mantenimientos y genera documentación técnica desde un solo lugar.</p><div class="welcome-panel__actions">${actionButton('Registrar servicio', 'maintenance-create', 'white') }<button type="button" class="text-link" data-view="equipment">Explorar equipos ${icon('arrow')}</button></div></div><div class="welcome-panel__art" aria-hidden="true"><div class="orbit orbit--outer"></div><div class="orbit orbit--inner"></div><div class="device-card"><span class="device-card__top"><i></i><i></i><i></i></span><span class="device-card__screen"><b></b><i></i><i></i><strong>98.6</strong><small>mmHg · DEMO</small></span><span class="device-card__base"></span></div><span class="art-chip art-chip--one">✓ Historial listo</span><span class="art-chip art-chip--two">+ Informe técnico</span></div><span class="welcome-panel__index">01 <i>/</i> GESTIÓN</span></section>
    <div class="kpi-grid"><article class="kpi-card kpi-card--blue"><div class="kpi-card__top"><span>Equipos registrados</span><span class="kpi-icon">${icon('file')}</span></div><strong>${state.equipment.length.toString().padStart(2, '0')}</strong><small>en la demostración</small><div class="kpi-card__footer"><span class="kpi-trend">${icon('check')} Catálogo activo</span><span class="micro-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div></article>
      <article class="kpi-card kpi-card--teal"><div class="kpi-card__top"><span>Servicios pendientes</span><span class="kpi-icon">${icon('calendar')}</span></div><strong>${pendingMaintenance.toString().padStart(2, '0')}</strong><small>programados o por atender</small><div class="kpi-card__footer"><span class="kpi-trend">${icon('clock')} ${dueToday ? `${dueToday} para hoy` : 'Agenda al día'}</span><span class="micro-bars micro-bars--teal"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div></article>
      <article class="kpi-card kpi-card--purple"><div class="kpi-card__top"><span>Informes por cerrar</span><span class="kpi-icon">${icon('file')}</span></div><strong>${openReports.toString().padStart(2, '0')}</strong><small>requieren revisión o entrega</small><div class="kpi-card__footer"><span class="kpi-trend">${icon('arrow')} Revisar bandeja</span><span class="micro-bars micro-bars--purple"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div></article>
      <article class="kpi-card kpi-card--amber"><div class="kpi-card__top"><span>Cotizaciones abiertas</span><span class="kpi-icon">${icon('file')}</span></div><strong>${state.quotes.filter((r) => !/aceptad|cerrad|rechazad/i.test(r.status ?? '')).length.toString().padStart(2, '0')}</strong><small>solicitudes en seguimiento</small><div class="kpi-card__footer"><span class="kpi-trend">${icon('clock')} Flujo de aprobación</span><span class="micro-bars micro-bars--amber"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div></article></div>
    <div class="dashboard-grid"><section class="panel panel--schedule"><div class="panel-heading"><div><span class="panel-kicker">PLANIFICACIÓN</span><h2>Próximos servicios</h2></div><button class="link-button" type="button" data-view="maintenance">Ver agenda ${icon('arrow')}</button></div><div class="mini-schedule">${upcoming.map((r) => `<button class="schedule-item" type="button" data-action="view-record" data-kind="maintenance" data-id="${escapeHtml(r.id)}"><span class="schedule-date"><strong>${formatDate(r.plannedDate, { day: '2-digit' })}</strong><small>${formatDate(r.plannedDate, { month: 'short' })}</small></span><span class="schedule-mark ${r.type === 'Correctivo' ? 'schedule-mark--orange' : ''}"></span><span class="schedule-copy"><strong>${escapeHtml(r.equipment)}</strong><small>${escapeHtml(r.client)} · ${escapeHtml(r.city)}</small></span>${badge(r.status)}</button>`).join('')}</div></section>
    <section class="panel panel--coverage"><div class="panel-heading"><div><span class="panel-kicker">COBERTURA</span><h2>Equipos por ciudad</h2></div><span class="panel-icon">${icon('chart')}</span></div><div class="city-bars">${cityCounts.map((x, i) => `<div class="city-bar"><div class="city-bar__label"><span>${escapeHtml(x.city)}</span><strong>${x.total}</strong></div><div class="city-bar__track"><span class="city-bar__fill city-bar__fill--${i}" style="width:${Math.max(8, x.total / maxCity * 100)}%"></span></div></div>`).join('')}</div><div class="coverage-foot"><span class="coverage-dot"></span> Distribución de equipos · datos de demostración</div></section></div>
    <section class="panel panel--recent"><div class="panel-heading"><div><span class="panel-kicker">TRAZABILIDAD</span><h2>Informes recientes</h2></div><button class="link-button" type="button" data-view="reports">Ver todos ${icon('arrow')}</button></div><div class="table-scroll table-scroll--recent"><table class="data-table"><thead><tr><th>Correlativo</th><th>Cliente / equipo</th><th>Tipo de acción</th><th>Fecha</th><th>Estado</th><th></th></tr></thead><tbody>${recent.map((r) => `<tr data-record-row data-search="${escapeHtml(Object.values(r).join(' ').toLowerCase())}"><td><span class="table-id">${escapeHtml(r.id)}</span></td><td><strong class="table-primary">${escapeHtml(r.client)}</strong><small class="table-secondary">${escapeHtml(r.equipment)} · ${escapeHtml(r.serial)}</small></td><td>${escapeHtml(r.action)}</td><td>${formatDate(r.date)}</td><td>${badge(r.status)}</td><td class="table-action"><button class="icon-button icon-button--row" type="button" aria-label="Ver informe ${escapeHtml(r.id)}" data-action="view-record" data-kind="reports" data-id="${escapeHtml(r.id)}">${icon('chevron')}</button></td></tr>`).join('')}</tbody></table></div></section>`;
}

function renderEquipment(): string {
  const rows = state.equipment.map((r) => recordRow('equipment', r, [
    `<strong class="table-primary">${escapeHtml(r.client)}</strong><small class="table-secondary">${escapeHtml(r.city)}</small>`,
    `<strong class="table-primary">${escapeHtml(r.equipment)}</strong><small class="table-secondary">${escapeHtml(r.brand)} · ${escapeHtml(r.model)}</small>`,
    `<span class="serial-chip">${escapeHtml(r.serial)}</span>`, formatDate(r.nextService), badge(r.warranty)
  ], r.status ?? 'Operativo'));
  return `${pageHeading('Equipos e historial', 'Localiza activos por cliente, serie o modelo y consulta su trazabilidad.', viewActions.equipment)}<div class="content-callout content-callout--blue"><span class="callout-icon">${icon('search')}</span><div><strong>Ficha técnica unificada</strong><p>La ficha de cada equipo reúne actas, garantía, accesorios, cronograma e informes vinculados.</p></div><span class="callout-meta">${state.equipment.length} activos de muestra</span></div>${searchTools('Cliente, equipo, marca, modelo o número de serie…',['Operativo','Requiere revisión','En mantenimiento'])}<section class="panel panel--table">${tableShell(['N.º de registro','Cliente / ubicación','Equipo / modelo','N.º de serie','Próximo servicio','Garantía','Estado',''], rows, 'No hay equipos para mostrar', 'Registra un equipo para construir su historial.')}</section>`;
}

function renderMaintenance(): string {
  const rows = [...state.maintenance].sort((a, b) => (a.plannedDate ?? '').localeCompare(b.plannedDate ?? '')).map((r) => recordRow('maintenance', r, [
    `<strong class="table-primary">${escapeHtml(r.client)}</strong><small class="table-secondary">${escapeHtml(r.city)}</small>`,
    `<strong class="table-primary">${escapeHtml(r.equipment)}</strong><small class="table-secondary">${escapeHtml(r.serial)}</small>`, `<span class="type-chip ${r.type === 'Correctivo' ? 'type-chip--coral' : 'type-chip--teal'}">${escapeHtml(r.type)}</span>`, formatDate(r.plannedDate), escapeHtml(r.technician || 'Sin asignar'), badge(r.reportStatus)
  ], r.status ?? 'Programado'));
  const open = state.maintenance.filter((r) => r.status !== 'Realizado').length;
  return `${pageHeading('Mantenimientos', 'Planifica servicios preventivos y atiende solicitudes correctivas.', viewActions.maintenance)}<div class="summary-ribbon"><div><span class="summary-ribbon__icon summary-ribbon__icon--teal">${icon('calendar')}</span><span><small>Servicios en agenda</small><strong>${open}</strong></span></div><div><span class="summary-ribbon__icon summary-ribbon__icon--amber">${icon('clock')}</span><span><small>Informes por entregar</small><strong>${state.maintenance.filter((r) => r.reportStatus === 'Pendiente').length}</strong></span></div><div><span class="summary-ribbon__icon summary-ribbon__icon--purple">${icon('check')}</span><span><small>Realizados en muestra</small><strong>${state.maintenance.filter((r) => r.status === 'Realizado').length}</strong></span></div><button type="button" class="link-button" data-view="calendar">Abrir calendario ${icon('arrow')}</button></div>${searchTools('Cliente, serie, equipo o técnico…',['Programado','Requiere atención','Realizado'])}<section class="panel panel--table">${tableShell(['N.º de servicio','Cliente / ciudad','Equipo / serie','Tipo','Fecha tentativa','Responsable','Estado del informe','Estado',''], rows, 'No hay servicios programados', 'Programa un mantenimiento para iniciar la agenda.')}</section>`;
}

function renderReports(): string {
  const rows = [...state.reports].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).map((r) => recordRow('reports', r, [
    `<strong class="table-primary">${escapeHtml(r.client)}</strong><small class="table-secondary">${escapeHtml(r.equipment)} · ${escapeHtml(r.serial)}</small>`, `<span class="type-chip type-chip--blue">${escapeHtml(r.action)}</span>`, escapeHtml(r.engineer), formatDate(r.date), `<span class="tracking-list">Entrega <b>${escapeHtml(r.delivered ?? 'No')}</b><br/>En sistema <b>${escapeHtml(r.inSystem ?? 'Sí')}</b><br/>Archivo <b>${escapeHtml(r.archived ?? 'No')}</b></span>`
  ], r.status ?? 'Borrador'));
  return `${pageHeading('Informes técnicos', 'Registra la asistencia, documenta el trabajo y sigue la entrega y archivo del informe.', viewActions.reports)}<div class="content-callout content-callout--purple"><span class="callout-icon callout-icon--purple">${icon('file')}</span><div><strong>Del registro al documento</strong><p>Los campos del prototipo siguen el libro de informes: correlativo, fechas de asistencia/entrega, equipo, acción y descripción del trabajo.</p></div><span class="callout-meta">${state.reports.length} informes de muestra</span></div>${searchTools('Buscar por correlativo, cliente, equipo o serie…',['Borrador','En revisión','Entregado','Archivado'])}<section class="panel panel--table">${tableShell(['Correlativo','Cliente / equipo','Tipo de acción','Ingeniero','Fecha','Seguimiento','Estado',''], rows, 'No hay informes registrados', 'Crea un informe técnico para que aparezca aquí.')}</section><div class="note-line"><span>i</span><p>En esta maqueta, <b>Imprimir / Guardar PDF</b> abre el diálogo de impresión del navegador. La generación con plantilla corporativa se conectará al backend en la siguiente fase.</p></div>`;
}

function renderActs(): string {
  const rows = [...state.acts].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).map((r) => recordRow('acts', r, [
    `<strong class="table-primary">${escapeHtml(r.client)}</strong><small class="table-secondary">${escapeHtml(r.city)}</small>`, `<strong class="table-primary">${escapeHtml(r.equipment)}</strong><small class="table-secondary">${escapeHtml(r.brand)} · ${escapeHtml(r.model)}</small>`, `<span class="type-chip type-chip--purple">${escapeHtml(r.kind)}</span>`, `<span class="serial-chip">${escapeHtml(r.serial)}</span>`, escapeHtml(r.responsible), formatDate(r.date)
  ], r.status ?? 'Registrada'));
  return `${pageHeading('Actas y certificados', 'Documenta entregas, garantías, provisión de repuestos y capacitaciones.', viewActions.acts)}<div class="summary-ribbon summary-ribbon--acts"><div><span class="summary-ribbon__icon summary-ribbon__icon--purple">${icon('file')}</span><span><small>Actas y certificados</small><strong>${state.acts.length}</strong></span></div><div><span class="summary-ribbon__icon summary-ribbon__icon--teal">${icon('check')}</span><span><small>Con estado registrado</small><strong>${state.acts.filter((r) => r.status).length}</strong></span></div><p class="summary-ribbon__hint">El detalle de accesorios y cronograma queda ligado a la ficha del equipo.</p></div>${searchTools('Cliente, acta, equipo o número de serie…',['Registrada','Archivada'])}<section class="panel panel--table">${tableShell(['Correlativo','Cliente / ciudad','Equipo','Documento','N.º de serie','Responsable','Fecha','Estado',''], rows, 'No hay actas o certificados', 'Registra el documento generado para una entrega o servicio.')}</section>`;
}

function renderWarehouse(): string {
  const rows = [...state.warehouse].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).map((r) => recordRow('warehouse', r, [
    formatDate(r.date), escapeHtml(r.city), `<strong class="table-primary">${escapeHtml(r.equipment)}</strong><small class="table-secondary">${escapeHtml(r.brand)} · Cant. ${escapeHtml(r.quantity)}</small>`, `<span class="serial-chip">${escapeHtml(r.serial)}</span>`, escapeHtml(r.warehouseResponsible), formatDate(r.receivedDate), escapeHtml(r.newEquipment)
  ], r.status ?? 'Pendiente'));
  return `${pageHeading('Revisión en almacén', 'Controla recepción, estado inicial e identificación de los equipos antes de asignarlos.', viewActions.warehouse)}<div class="content-callout content-callout--amber"><span class="callout-icon callout-icon--amber">${icon('check')}</span><div><strong>Recepción con trazabilidad</strong><p>La revisión conserva fecha, ciudad, responsable, equipo, cantidad, serie y si corresponde a un equipo nuevo.</p></div><span class="callout-meta">${state.warehouse.length} revisiones de muestra</span></div>${searchTools('Equipo, serie, ciudad o responsable…',['Revisado','Pendiente'])}<section class="panel panel--table">${tableShell(['N.º de revisión','Fecha','Ciudad','Equipo / cantidad','N.º de serie','Responsable de almacén','Recepción','Equipo nuevo','Estado',''], rows, 'No hay revisiones registradas', 'Registra la inspección de un equipo recibido.')}</section>`;
}

function renderQuotes(): string {
  const rows = [...state.quotes].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).map((r) => recordRow('quotes', r, [
    formatDate(r.date), `<strong class="table-primary">${escapeHtml(r.client)}</strong><small class="table-secondary">${escapeHtml(r.city)}</small>`, `<strong class="table-primary">${escapeHtml(r.equipment)}</strong><small class="table-secondary">${escapeHtml(r.service)}</small>`, `${escapeHtml(r.itemCount)} ítem(s)`, `<strong class="amount-value">${formatCurrency(r.amount)}</strong>`, `${escapeHtml(r.validity)} días`, escapeHtml(r.responsible)
  ], r.status ?? 'Pendiente'));
  return `${pageHeading('Cotizaciones', 'Registra solicitudes y consulta el estado de aprobación de cada propuesta.', viewActions.quotes)}<div class="content-callout content-callout--blue"><span class="callout-icon">${icon('file')}</span><div><strong>Seguimiento de solicitudes</strong><p>La maqueta representa los campos del registro actual. La aprobación, precios y PDF de cotización se conectarán al backend.</p></div><span class="callout-meta">${state.quotes.length} solicitudes de muestra</span></div>${searchTools('Correlativo, cliente, equipo o estado…',['Pendiente de aprobación','En espera','Aceptada'])}<section class="panel panel--table">${tableShell(['Correlativo','Fecha','Cliente / ciudad','Equipo / servicio','Ítems','Monto','Validez','Responsable','Estado',''], rows, 'No hay solicitudes de cotización', 'Registra una solicitud para iniciar el flujo.')}</section>`;
}

function shiftIso(dateText: string, days: number): string {
  const date = new Date(`${dateText}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function renderCalendar(): string {
  const monday = shiftIso('2026-12-14', calendarOffset * 7);
  const weekDates = Array.from({ length: 5 }, (_, i) => shiftIso(monday, i));
  const weekTitle = `${formatDate(weekDates[0], { day: '2-digit', month: 'long' })} — ${formatDate(weekDates[4], { day: '2-digit', month: 'long', year: 'numeric' })}`;
  const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  const cards = weekDates.map((date, i) => {
    const events = state.maintenance.filter((r) => r.plannedDate === date);
    return `<article class="day-card ${date === todayISO() ? 'day-card--today' : ''}"><div class="day-card__head"><div><span>${dayNames[i]}</span><strong>${formatDate(date, { day: '2-digit' })}</strong></div><small>${events.length} actividad${events.length === 1 ? '' : 'es'}</small></div><div class="day-card__events">${events.length ? events.map((r) => `<button class="calendar-event ${r.type === 'Correctivo' ? 'calendar-event--coral' : ''}" type="button" data-action="view-record" data-kind="maintenance" data-id="${escapeHtml(r.id)}"><span class="calendar-event__time">${r.type === 'Correctivo' ? 'URGENTE' : '09:00'}</span><strong>${escapeHtml(r.equipment)}</strong><small>${escapeHtml(r.client)}</small><span class="calendar-event__city">${escapeHtml(r.city)} · ${escapeHtml(r.technician)}</span></button>`).join('') : `<div class="day-empty">Sin actividad<br/>programada</div>`}</div></article>`;
  }).join('');
  return `${pageHeading('Calendario de actividades', 'Organiza mantenimientos y visitas técnicas por semana, ciudad y responsable.', viewActions.calendar)}<section class="calendar-toolbar"><div><span class="panel-kicker">SEMANA DE TRABAJO</span><h2>${weekTitle}</h2></div><div class="calendar-toolbar__actions"><button class="icon-button" type="button" aria-label="Semana anterior" data-action="calendar-prev">‹</button><button class="button button--secondary" type="button" data-action="calendar-today">Semana de muestra</button><button class="icon-button" type="button" aria-label="Semana siguiente" data-action="calendar-next">›</button></div></section><div class="calendar-grid">${cards}</div><div class="calendar-legend"><span><i class="legend-dot legend-dot--teal"></i>Preventivo</span><span><i class="legend-dot legend-dot--coral"></i>Correctivo / atención</span><span class="calendar-legend__note">Vista semanal · datos ficticios</span></div>`;
}

function render(): void {
  const content = document.getElementById('page-content');
  if (!content) return;
  const views: Record<ViewName, () => string> = {
    dashboard: renderDashboard, equipment: renderEquipment, maintenance: renderMaintenance,
    reports: renderReports, acts: renderActs, warehouse: renderWarehouse, quotes: renderQuotes, calendar: renderCalendar
  };
  content.innerHTML = views[currentView]();
  const topbarSection = document.getElementById('topbar-section');
  if (topbarSection) topbarSection.textContent = labels[currentView];
  document.querySelectorAll<HTMLButtonElement>('.nav-link[data-view]').forEach((button) => {
    const active = button.dataset.view === currentView;
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  applyTableFilters();
  document.getElementById('sidebar')?.classList.remove('sidebar--open');
  document.querySelector('[data-action="toggle-menu"]')?.setAttribute('aria-expanded', 'false');
}

const forms: Record<string, { kind: string; title: string; intro: string; fields: FormField[] }> = {
  'equipment-create': { kind: 'equipment', title: 'Registrar equipo', intro: 'Crea una ficha de demostración para consultar historial y próximos servicios.', fields: [
    { name: 'client', label: 'Cliente / institución', required: true }, { name: 'city', label: 'Ciudad', required: true },
    { name: 'equipment', label: 'Equipo', required: true }, { name: 'brand', label: 'Marca' }, { name: 'model', label: 'Modelo' },
    { name: 'serial', label: 'Número de serie', required: true }, { name: 'warranty', label: 'Estado de garantía', type: 'select', options: ['Vigente', 'Por vencer', 'Vencida'] },
    { name: 'nextService', label: 'Próximo mantenimiento', type: 'date' }
  ] },
  'maintenance-create': { kind: 'maintenance', title: 'Programar servicio', intro: 'Agrega una actividad al plan de mantenimiento y al calendario semanal.', fields: [
    { name: 'type', label: 'Tipo de acción', type: 'select', options: ['Preventivo', 'Correctivo'] }, { name: 'status', label: 'Estado', type: 'select', options: ['Programado', 'Requiere atención', 'Realizado'] },
    { name: 'client', label: 'Cliente / institución', required: true }, { name: 'city', label: 'Ciudad', required: true },
    { name: 'equipment', label: 'Equipo', required: true }, { name: 'serial', label: 'Número de serie', required: true },
    { name: 'technician', label: 'Responsable / técnico' }, { name: 'plannedDate', label: 'Fecha tentativa', type: 'date', required: true },
    { name: 'completedDate', label: 'Fecha realizada', type: 'date' }, { name: 'reportStatus', label: 'Estado del informe', type: 'select', options: ['Pendiente', 'En revisión', 'Entregado'] }
  ] },
  'report-create': { kind: 'reports', title: 'Nuevo informe técnico', intro: 'Registra la visita y el trabajo realizado. La plantilla PDF final se definirá con la empresa.', fields: [
    { name: 'engineer', label: 'Ingeniero responsable', required: true }, { name: 'client', label: 'Cliente / institución', required: true },
    { name: 'address', label: 'Dirección del cliente' }, { name: 'institutionContact', label: 'Encargado de la institución' },
    { name: 'contactPhone', label: 'Teléfono / celular del encargado', type: 'tel' },
    { name: 'city', label: 'Ciudad' }, { name: 'date', label: 'Fecha de asistencia', type: 'date', required: true },
    { name: 'deliveryDate', label: 'Fecha de entrega del informe', type: 'date' }, { name: 'equipment', label: 'Equipo', required: true },
    { name: 'brand', label: 'Marca' }, { name: 'model', label: 'Modelo' }, { name: 'serial', label: 'Número de serie', required: true },
    { name: 'action', label: 'Tipo de acción', type: 'select', options: ['Mantenimiento preventivo', 'Mantenimiento correctivo', 'Diagnóstico / revisión', 'Instalación', 'Capacitación'] },
    { name: 'serviceTime', label: 'Tiempo de servicio', placeholder: 'Ej.: 2 h 30 min' },
    { name: 'summary', label: 'Descripción breve', required: true, wide: true },
    { name: 'details', label: 'Descripción del trabajo realizado', type: 'textarea', required: true, wide: true, placeholder: 'Inspecciones, tareas, mediciones, repuestos y resultados…' },
    { name: 'conclusions', label: 'Conclusiones y/o recomendaciones', type: 'textarea', wide: true },
    { name: 'preventiveObservations', label: 'Observaciones en mantenimiento preventivo', type: 'textarea', wide: true },
    { name: 'annexes', label: 'Anexos / evidencias (referencia)', type: 'text', wide: true, placeholder: 'Ej.: fotografías de revisión, lecturas o documento adjunto' },
    { name: 'dueDays', label: 'Días para entregar el reporte', type: 'number', value: '2' }
  ] },
  'act-create': { kind: 'acts', title: 'Registrar acta o certificado', intro: 'Registra la entrega, garantía, provisión o capacitación vinculada al equipo.', fields: [
    { name: 'kind', label: 'Tipo de documento', type: 'select', options: ['Acta de entrega', 'Certificado de garantía', 'Certificado de provisión de repuestos', 'Acta de capacitación técnica', 'Acta de capacitación médica'] },
    { name: 'date', label: 'Fecha de entrega', type: 'date', required: true }, { name: 'client', label: 'Entidad / institución / cliente', required: true, wide: true },
    { name: 'contact', label: 'Encargado de la institución' }, { name: 'phone', label: 'Celular de contacto' },
    { name: 'modality', label: 'Modalidad de compra' }, { name: 'cuce', label: 'CUCE / código' },
    { name: 'object', label: 'Objeto de contratación', wide: true }, { name: 'equipment', label: 'Equipo', required: true },
    { name: 'brand', label: 'Marca' }, { name: 'model', label: 'Modelo' }, { name: 'reference', label: 'Referencia' },
    { name: 'origin', label: 'País de origen' }, { name: 'serial', label: 'Número de serie', required: true },
    { name: 'quantity', label: 'Cantidad de equipos', type: 'number', value: '1' }, { name: 'accessories', label: 'Cantidad de accesorios', type: 'number', value: '0' },
    { name: 'warranty', label: 'Tiempo de garantía' }, { name: 'warrantyUnit', label: 'Unidad', type: 'select', options: ['Meses', 'Años'] },
    { name: 'maintenanceCount', label: 'Mantenimientos programados', type: 'number', value: '0' }, { name: 'deliveryPlace', label: 'Lugar de entrega' },
    { name: 'city', label: 'Ciudad' }, { name: 'responsible', label: 'Responsable SALUR' }
  ] },
  'warehouse-create': { kind: 'warehouse', title: 'Registrar revisión en almacén', intro: 'Documenta la recepción y revisión de un equipo o accesorio.', fields: [
    { name: 'date', label: 'Fecha de revisión', type: 'date', required: true }, { name: 'city', label: 'Ciudad', required: true },
    { name: 'responsible', label: 'Encargado de revisión' }, { name: 'warehouseResponsible', label: 'Encargado de almacén' },
    { name: 'equipment', label: 'Equipo', required: true }, { name: 'quantity', label: 'Cantidad', type: 'number', value: '1' },
    { name: 'serial', label: 'Número de serie' }, { name: 'brand', label: 'Marca' },
    { name: 'receivedDate', label: 'Fecha de recepción', type: 'date' }, { name: 'newEquipment', label: 'Equipo nuevo', type: 'select', options: ['Sí', 'No'] },
    { name: 'status', label: 'Estado de revisión', type: 'select', options: ['Pendiente', 'Revisado'] }
  ] },
  'quote-create': { kind: 'quotes', title: 'Solicitar cotización', intro: 'Registra los datos de la solicitud. No se asignan precios en esta maqueta.', fields: [
    { name: 'date', label: 'Fecha', type: 'date', required: true }, { name: 'client', label: 'Cliente', required: true },
    { name: 'service', label: 'Servicio solicitado', required: true }, { name: 'city', label: 'Ciudad' },
    { name: 'equipment', label: 'Equipo', required: true }, { name: 'brand', label: 'Marca' },
    { name: 'model', label: 'Modelo' }, { name: 'serial', label: 'Número de serie' },
    { name: 'itemCount', label: 'Cantidad de ítems', type: 'number', value: '1' }, { name: 'validity', label: 'Validez propuesta (días)', type: 'number', value: '15' },
    { name: 'responsible', label: 'Encargado solicitante' }
  ] }
};

function renderField(field: FormField): string {
  const required = field.required ? 'required' : '';
  const value = field.value ?? (field.type === 'date' && field.name !== 'deliveryDate' && field.name !== 'completedDate' ? todayISO() : '');
  const classes = field.wide ? 'form-field form-field--wide' : 'form-field';
  if (field.type === 'textarea') return `<label class="${classes}"><span>${escapeHtml(field.label)}${field.required ? ' <i>*</i>' : ''}</span><textarea name="${escapeHtml(field.name)}" rows="4" placeholder="${escapeHtml(field.placeholder ?? '')}" ${required}></textarea></label>`;
  if (field.type === 'select') return `<label class="${classes}"><span>${escapeHtml(field.label)}${field.required ? ' <i>*</i>' : ''}</span><select name="${escapeHtml(field.name)}" ${required}>${(field.options ?? []).map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join('')}</select></label>`;
  const inputType = field.type ?? 'text';
  return `<label class="${classes}"><span>${escapeHtml(field.label)}${field.required ? ' <i>*</i>' : ''}</span><input type="${inputType}" name="${escapeHtml(field.name)}" ${value ? `value="${escapeHtml(value)}"` : ''} ${field.placeholder ? `placeholder="${escapeHtml(field.placeholder)}"` : ''} ${inputType === 'number' ? 'min="0" step="1"' : ''} ${required}/></label>`;
}

function openForm(action: string): void {
  const form = forms[action];
  const dialog = document.getElementById('record-dialog') as HTMLDialogElement | null;
  const host = document.getElementById('dialog-content');
  if (!form || !dialog || !host) return;
  host.innerHTML = `<div class="dialog-kicker">NUEVO REGISTRO · DEMO</div><h2 id="dialog-title">${escapeHtml(form.title)}</h2><p class="dialog-intro">${escapeHtml(form.intro)}</p><form class="record-form" id="record-form" data-kind="${escapeHtml(form.kind)}"><div class="form-grid">${form.fields.map(renderField).join('')}</div><div class="form-actions"><button class="button button--secondary" type="button" data-action="close-dialog">Cancelar</button><button class="button button--primary" type="submit">Guardar en esta demo ${icon('arrow')}</button></div><p class="form-footnote">Este registro se guarda localmente en este navegador; no se envía a un servidor.</p></form>`;
  dialog.showModal();
  host.querySelector<HTMLInputElement>('input')?.focus();
}

function humanLabel(key: string): string {
  const known: Record<string, string> = {
    id: 'Correlativo', client: 'Cliente / institución', city: 'Ciudad', equipment: 'Equipo', brand: 'Marca', model: 'Modelo', serial: 'Número de serie',
    warranty: 'Estado / tiempo de garantía', nextService: 'Próximo servicio', status: 'Estado', type: 'Tipo de acción', technician: 'Responsable / ingeniero',
    plannedDate: 'Fecha tentativa', completedDate: 'Fecha realizada', reportStatus: 'Estado del informe', engineer: 'Ingeniero responsable', date: 'Fecha de asistencia',
    deliveryDate: 'Fecha de entrega del informe', action: 'Tipo de acción', summary: 'Descripción breve', details: 'Trabajo realizado', dueDays: 'Días para entregar',
    address: 'Dirección del cliente', institutionContact: 'Encargado de la institución', contactPhone: 'Teléfono / celular del encargado', serviceTime: 'Tiempo de servicio',
    conclusions: 'Conclusiones y/o recomendaciones', preventiveObservations: 'Observaciones en mantenimiento preventivo',
    archived: 'Informe archivado', delivered: 'Informe entregado', inSystem: 'Informe en sistema', kind: 'Documento', modality: 'Modalidad', contact: 'Encargado de institución', phone: 'Celular de contacto', cuce: 'CUCE / código', object: 'Objeto de contratación',
    reference: 'Referencia', origin: 'País de origen', quantity: 'Cantidad', accessories: 'Cantidad de accesorios', warrantyUnit: 'Unidad de garantía', maintenanceCount: 'Mantenimientos programados',
    deliveryPlace: 'Lugar de entrega', responsible: 'Responsable', receivedDate: 'Fecha de recepción', warehouseResponsible: 'Encargado de almacén', newEquipment: 'Equipo nuevo',
    service: 'Servicio solicitado', itemCount: 'Cantidad de ítems', amount: 'Monto', validity: 'Validez (días)'
  };
  return known[key] ?? key.replace(/([A-Z])/g, ' $1').replace(/^./, (m) => m.toUpperCase());
}

function openRecord(kind: string, id: string): void {
  const collectionKey = rowCollections[kind];
  const row = collectionKey ? state[collectionKey].find((x) => x.id === id) : undefined;
  const dialog = document.getElementById('record-dialog') as HTMLDialogElement | null;
  const host = document.getElementById('dialog-content');
  if (!row || !dialog || !host) return;
  const display = Object.entries(row).filter(([key, value]) => key !== 'id' && value !== '').map(([key, value]) => `<div class="detail-pair"><dt>${escapeHtml(humanLabel(key))}</dt><dd>${escapeHtml(key.toLowerCase().includes('date') ? formatDate(value) : value)}</dd></div>`).join('');
  let equipmentHistory = '';
  if (kind === 'equipment') {
    const serial = row.serial;
    const history = [
      ...state.maintenance.filter((item) => item.serial === serial).map((item) => ({ date: item.completedDate || item.plannedDate || '', title: `${item.type ?? 'Mantenimiento'} · ${item.equipment ?? row.equipment}`, detail: `${item.city ?? row.city} · ${item.technician || 'Sin técnico asignado'}`, status: item.status ?? 'Programado' })),
      ...state.reports.filter((item) => item.serial === serial).map((item) => ({ date: item.date ?? '', title: `Informe · ${item.action ?? 'Servicio técnico'}`, detail: item.summary ?? item.engineer ?? 'Informe registrado', status: item.status ?? 'Borrador' })),
      ...state.acts.filter((item) => item.serial === serial).map((item) => ({ date: item.date ?? '', title: item.kind ?? 'Acta / certificado', detail: item.client ?? row.client, status: item.status ?? 'Registrada' }))
    ].sort((a, b) => b.date.localeCompare(a.date));
    equipmentHistory = `<section class="equipment-history"><div class="equipment-history__heading"><div><span>TRAZABILIDAD</span><h3>Historial del equipo</h3></div><strong>${history.length.toString().padStart(2, '0')} registros</strong></div>${history.length ? `<ol class="history-list">${history.map((item) => `<li><span class="history-marker"></span><div class="history-entry"><div class="history-entry__top"><strong>${escapeHtml(item.title)}</strong><time>${formatDate(item.date)}</time></div><p>${escapeHtml(item.detail)}</p></div>${badge(item.status)}</li>`).join('')}</ol>` : `<div class="history-empty">Aún no hay mantenimientos, informes ni actas vinculados a esta serie.</div>`}</section>`;
  }
  const workflow = kind === 'reports' ? `<section class="workflow-actions"><span>SEGUIMIENTO DEL INFORME</span><div><button type="button" data-action="set-report-status" data-id="${escapeHtml(id)}" data-status="En revisión">En revisión</button><button type="button" data-action="set-report-status" data-id="${escapeHtml(id)}" data-status="Entregado">Marcar entregado</button><button type="button" data-action="set-report-status" data-id="${escapeHtml(id)}" data-status="Archivado">Archivar</button></div></section>` : '';
  host.innerHTML = `<div class="dialog-kicker">FICHA DE DEMOSTRACIÓN · ${escapeHtml(collectionLabels[kind] ?? 'registro')}</div><h2 id="dialog-title">${escapeHtml(row.id)}</h2><p class="dialog-intro">${escapeHtml(row.client ?? row.equipment ?? row.id)} ${row.status ? `· ${escapeHtml(row.status)}` : ''}</p><dl class="detail-grid">${display}</dl>${equipmentHistory}${workflow}<div class="form-actions"><button class="button button--secondary" type="button" data-action="close-dialog">Cerrar</button><button class="button button--primary" type="button" data-action="print-record" data-kind="${escapeHtml(kind)}" data-id="${escapeHtml(id)}">${icon('printer')} Imprimir / Guardar PDF</button></div><p class="form-footnote">Vista de prueba: verifica el diseño antes de definir la plantilla oficial con la empresa.</p>`;
  dialog.showModal();
}

function printableRecord(kind: string, id: string): void {
  const collectionKey = rowCollections[kind];
  const row = collectionKey ? state[collectionKey].find((x) => x.id === id) : undefined;
  const area = document.getElementById('print-area');
  if (!row || !area) return;
  const title = kind === 'reports' ? 'INFORME TÉCNICO' : kind === 'acts' ? escapeHtml(row.kind ?? 'ACTA / CERTIFICADO') : `REGISTRO DE ${escapeHtml(collectionLabels[kind] ?? 'SERVICIO').toUpperCase()}`;
  const pairs = Object.entries(row).filter(([key, value]) => key !== 'id' && value !== '').map(([key, value]) => `<div class="print-field"><strong>${escapeHtml(humanLabel(key))}</strong><span>${escapeHtml(key.toLowerCase().includes('date') ? formatDate(value) : value)}</span></div>`).join('');
  area.innerHTML = `<article class="print-document"><header class="print-header"><div class="print-brand"><span class="print-mark">S</span><span><b>SALUR</b><small>SERVICIO TÉCNICO</small></span></div><div class="print-reference"><small>DOCUMENTO DEMOSTRATIVO</small><strong>${escapeHtml(row.id)}</strong></div></header><h1>${title}</h1><p class="print-subtitle">Registro generado desde el prototipo de gestión técnica.</p><section class="print-fields">${pairs}</section><section class="print-work"><h2>Observaciones y cierre</h2><p>${escapeHtml(row.details ?? row.summary ?? 'Registro de demostración. Completar según el formato validado por la empresa.')}</p></section><div class="print-signatures"><div><span></span><small>Responsable técnico</small></div><div><span></span><small>Conformidad del cliente</small></div></div><footer class="print-footer">SALUR · Prototipo demostrativo · Datos ficticios</footer></article>`;
  area.classList.add('print-area--active');
  const cleanup = (): void => { area.classList.remove('print-area--active'); area.innerHTML = ''; window.removeEventListener('afterprint', cleanup); };
  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
}

function showToast(message: string): void {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('toast--visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('toast--visible'), 3000);
}

function applyTableFilters(): void {
  const query = (document.getElementById('table-search') as HTMLInputElement | null)?.value.trim().toLowerCase() ?? '';
  const status = (document.getElementById('table-status-filter') as HTMLSelectElement | null)?.value ?? '';
  document.querySelectorAll<HTMLTableRowElement>('[data-record-row]').forEach((row) => {
    const queryMatch = !query || (row.dataset.search ?? row.textContent ?? '').toLowerCase().includes(query);
    const statusMatch = !status || (row.dataset.status ?? '').includes(status);
    row.hidden = !(queryMatch && statusMatch);
  });
}

function csvCell(value: unknown): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function exportCsv(): void {
  const collectionKey = rowCollections[currentView];
  if (!collectionKey) { showToast('No hay registros para exportar en esta vista.'); return; }
  const rows = state[collectionKey];
  if (!rows.length) { showToast('No hay filas para exportar.'); return; }
  const keys = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  const csv = [keys.map((key) => csvCell(humanLabel(key))).join(';'), ...rows.map((row) => keys.map((key) => csvCell(row[key] ?? '')).join(';'))].join('\r\n');
  const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `salur-demo-${currentView}-${todayISO()}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Se descargó el CSV de demostración.');
}

function nextId(kind: string): string {
  const prefix: Record<string, string> = { equipment: 'EQ', maintenance: 'ST', reports: 'INF', acts: 'ACT', warehouse: 'REV', quotes: 'COT' };
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix[kind] ?? 'REG'}-DEMO-${suffix}`;
}

function createRecord(formElement: HTMLFormElement): void {
  if (!formElement.reportValidity()) return;
  const kind = formElement.dataset.kind ?? '';
  const collectionKey = rowCollections[kind];
  if (!collectionKey) return;
  const values: Record<string, string> = {};
  new FormData(formElement).forEach((value, key) => { values[key] = String(value).trim(); });
  const record: DemoRow = { id: nextId(kind), ...values };
  if (kind === 'reports') {
    record.status = 'Borrador';
    record.delivered = 'No';
    record.inSystem = 'Sí';
    record.archived = 'No';
  } else if (kind === 'maintenance') {
    record.reportStatus ||= 'Pendiente';
    record.status ||= 'Programado';
    record.completedDate ||= '';
  } else if (kind === 'acts') {
    record.status = 'Registrada';
  } else if (kind === 'quotes') {
    record.amount = '—';
    record.status = 'Pendiente de aprobación';
  } else if (kind === 'equipment') {
    record.status = 'Operativo';
  } else if (kind === 'warehouse') {
    record.status ||= 'Pendiente';
  }
  state[collectionKey].unshift(record);
  saveState();
  const dialog = document.getElementById('record-dialog') as HTMLDialogElement | null;
  dialog?.close();
  currentView = kind === 'equipment' ? 'equipment' : kind as ViewName;
  globalSearch = '';
  render();
  showToast(`${collectionLabels[kind] ?? 'Registro'} guardado en esta demo.`);
}

function resetDemo(): void {
  if (!window.confirm('¿Restablecer la demostración y borrar los registros guardados en este navegador?')) return;
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* el estado en memoria se reinicia igual */ }
  state = cloneSeed();
  currentView = 'dashboard';
  globalSearch = '';
  calendarOffset = 0;
  render();
  showToast('Demo restablecida con los datos de muestra.');
}

function routeTo(view: string): void {
  if (!(view in labels)) return;
  currentView = view as ViewName;
  globalSearch = '';
  render();
}

function handleClick(event: MouseEvent): void {
  const target = event.target as HTMLElement;
  const viewButton = target.closest<HTMLElement>('[data-view]');
  if (viewButton?.dataset.view) { event.preventDefault(); routeTo(viewButton.dataset.view); return; }
  const button = target.closest<HTMLButtonElement>('[data-action]');
  if (!button) return;
  const action = button.dataset.action ?? '';
  if (action in forms) { openForm(action); return; }
  if (action === 'close-dialog') { (document.getElementById('record-dialog') as HTMLDialogElement | null)?.close(); return; }
  if (action === 'toggle-menu') {
    const sidebar = document.getElementById('sidebar');
    const open = sidebar?.classList.toggle('sidebar--open') ?? false;
    button.setAttribute('aria-expanded', String(open));
    return;
  }
  if (action === 'reset-demo') { resetDemo(); return; }
  if (action === 'notifications') { showToast('Hay 3 avisos de ejemplo: servicios próximos e informes por revisar.'); return; }
  if (action === 'user-menu') { showToast('Sesión de demostración · sin autenticación real.'); return; }
  if (action === 'export-csv') { exportCsv(); return; }
  if (action === 'calendar-prev') { calendarOffset -= 1; render(); return; }
  if (action === 'calendar-next') { calendarOffset += 1; render(); return; }
  if (action === 'calendar-today') { calendarOffset = 0; render(); return; }
  if (action === 'view-record') { openRecord(button.dataset.kind ?? '', button.dataset.id ?? ''); return; }
  if (action === 'print-record') { printableRecord(button.dataset.kind ?? '', button.dataset.id ?? ''); return; }
  if (action === 'set-report-status') {
    const report = state.reports.find((row) => row.id === button.dataset.id);
    if (!report) return;
    const nextStatus = button.dataset.status ?? 'En revisión';
    report.status = nextStatus;
    report.delivered = ['Entregado', 'Archivado'].includes(nextStatus) ? 'Sí' : 'No';
    report.inSystem = 'Sí';
    report.archived = nextStatus === 'Archivado' ? 'Sí' : 'No';
    saveState();
    (document.getElementById('record-dialog') as HTMLDialogElement | null)?.close();
    render();
    showToast(`Informe actualizado: ${nextStatus}.`);
    return;
  }
}

export function initApp(): void {
  render();
  document.addEventListener('click', handleClick);
  document.addEventListener('input', (event) => {
    if ((event.target as HTMLElement).id === 'table-search') applyTableFilters();
  });
  document.addEventListener('change', (event) => {
    if ((event.target as HTMLElement).id === 'table-status-filter') applyTableFilters();
  });
  document.addEventListener('submit', (event) => {
    const target = event.target as HTMLElement;
    if (target.id === 'global-search-form') {
      event.preventDefault();
      globalSearch = (document.getElementById('global-search') as HTMLInputElement | null)?.value.trim() ?? '';
      currentView = 'equipment';
      render();
      const input = document.getElementById('table-search') as HTMLInputElement | null;
      if (input) { input.value = globalSearch; applyTableFilters(); }
      document.getElementById('page-content')?.focus();
      return;
    }
    if (target.id === 'record-form') {
      event.preventDefault();
      createRecord(target as HTMLFormElement);
    }
  });
  document.getElementById('record-dialog')?.addEventListener('click', (event) => {
    if (event.target === event.currentTarget) (event.currentTarget as HTMLDialogElement).close();
  });
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      document.getElementById('global-search')?.focus();
    }
    if (event.key === 'Escape') document.getElementById('sidebar')?.classList.remove('sidebar--open');
  });
}
