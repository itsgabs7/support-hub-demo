import { MODULES, createDemoStore, makeDemoDocument, simulateAssistant, statusLabel } from "/demo-data.js";

const icons = {
  hub: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M7 12h10M12 7v10"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  theme: '<path d="M20.5 15a8.5 8.5 0 0 1-11.5-11.5A8.5 8.5 0 1 0 20.5 15Z"/>',
  generator: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  requests: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2m-6 6h6m-6 5h6"/>',
  history: '<path d="M4 7h16v14H4zM3 3h18v4H3zM9 12h6"/>',
  messages: '<path d="M3 5h18v12H8l-5 4zM7 9h10m-10 4h7"/>',
  support: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  returns: '<path d="M4 9h12a4 4 0 0 1 0 8H6m2-12L4 9l4 4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4m-8 7h2m4 0h2m-8 3h2"/>',
  activity: '<path d="M3 20h18M6 16v-4m6 4V7m6 9V4"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',
  print: '<path d="M7 8V3h10v5M7 17H3V8h18v9h-4m-10-3h10v7H7z"/>',
  filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
  assistant: '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10ZM19 2v4m-2-2h4"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 5V4H4v12h1"/>',
};
const pages = {
  generator: "Gerador de fichas", requests: "Pendências de fichas", history: "Fichas salvas",
  messages: "Mensagens rápidas", support: "Pendências do suporte", returns: "Devoluções",
  calendar: "Calendário", activity: "Acompanhamento da equipe",
};
const subtitles = {
  requests: "Organize solicitações e acompanhe a preparação de fichas.",
  history: "Consulte, edite e exporte as fichas técnicas da demonstração.",
  messages: "Prepare e copie modelos de resposta. A demo não envia mensagens.",
  support: "Acompanhe as atividades de triagem e revisão da equipe.",
  calendar: "Consulte as próximas atividades e agende eventos fictícios.",
  activity: "Acompanhe entregas e pendências da equipe demonstrativa.",
};
const store = createDemoStore();
const main = document.querySelector("main");
const editor = document.querySelector("#editor");
const assistant = document.querySelector("#assistant");
const sidebar = document.querySelector("#sidebar");
const shade = document.querySelector(".shade");
const menuButton = document.querySelector(".menu-toggle");
const dock = document.querySelector(".mobile-nav");
const notice = document.querySelector("#notice");
const compactForm = window.matchMedia("(max-width: 850px), (pointer: coarse)");
const today = () => localDay(0);
const initialReturns = { tab: "dashboard", details: false, filters: false, days: 30, status: "", query: "" };
const returnView = { ...initialReturns };
let current = "returns";
let noticeTimeout;
let drawerTrigger;

const htmlEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => htmlEntities[character]);
}

function icon(name) {
  return `<svg class="icon" width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function action(label, name, { iconName, className = "", value = "", pressed, expanded } = {}) {
  return `<button type="button" class="button ${className}" data-action="${name}" data-value="${escape(value)}" ${pressed === undefined ? "" : 'aria-pressed="' + pressed + '"'} ${expanded === undefined ? "" : 'aria-expanded="' + expanded + '"'}>${iconName ? icon(iconName) : ""}${label}</button>`;
}

function localDay(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function onDate(value, options = {}) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", ...options, timeZone: "UTC" }).format(new Date(value + "T00:00:00Z"));
}

function chip(status) {
  return `<span class="chip" data-status="${escape(status)}">${escape(statusLabel(status))}</span>`;
}

function pageHeading(kicker, title, subtitle, buttons = "") {
  return `<div class="page-heading"><div><p class="kicker">${kicker}</p><h1>${title}</h1><p class="subtitle">${subtitle}</p></div><div class="actions">${buttons}</div></div>`;
}

function announce(message) {
  window.clearTimeout(noticeTimeout);
  notice.textContent = message;
  notice.hidden = false;
  noticeTimeout = window.setTimeout(() => { notice.hidden = true; }, 3600);
}

function setMenu(open, trigger) {
  if (open) drawerTrigger = trigger;
  sidebar.dataset.open = String(open);
  shade.hidden = !open;
  for (const button of document.querySelectorAll('[data-action="menu"]')) button.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar navegação" : "Abrir navegação");
  if (open) sidebar.querySelector("a").focus();
}

function newestFirst(records) {
  return [...records].sort((a, b) => b.date.localeCompare(a.date));
}

function table(kind, records) {
  if (!records.length) return '<p class="empty">Nenhum registro nesta seleção.</p>';
  return `<div class="table-wrap"><table aria-label="Registros"><thead><tr><th scope="col">${MODULES[kind].singular}</th><th scope="col">Categoria</th><th scope="col">Situação</th><th scope="col">Data</th><th scope="col">Responsável</th><th scope="col">Ações</th></tr></thead><tbody>
    ${records.map(record => `<tr><td>${escape(record.title)}</td><td>${escape(record.category)}</td><td>${chip(record.status)}</td><td><time datetime="${record.date}">${onDate(record.date)}</time></td><td>${escape(record.assignee)}</td><td><div class="actions">
      ${action("Editar", "edit", { value: record.id, className: "table-action" })}
      ${kind === "history" ? action("Baixar ficha", "document", { value: record.id, className: "table-action", iconName: "download" }) : ""}
    </div></td></tr>`).join("")}</tbody></table></div>`;
}

function newButton(kind) {
  const labels = { returns: "Novo processo", requests: "Nova solicitação", history: "Nova ficha", messages: "Novo modelo", support: "Nova tarefa", calendar: "Novo evento", activity: "Nova atividade" };
  return action(labels[kind], "new", { className: "primary", iconName: "plus" });
}

function dataPage(kind) {
  const records = newestFirst(store.list(kind));
  const header = pageHeading(
    ["requests", "history"].includes(kind) ? "Documentos" : kind === "activity" ? "Equipe" : "Atendimento",
    pages[kind], subtitles[kind], newButton(kind),
  );
  if (kind === "messages" || kind === "calendar") {
    const rows = kind === "calendar" ? [...records].reverse() : records;
    const cards = rows.map(record => `<article class="tile"><div class="section-heading">
      ${kind === "calendar" ? `<time class="chip" datetime="${record.date}">${onDate(record.date, { month: "short" })}</time>` : `<span class="chip">${escape(record.category)}</span>`}
      ${chip(record.status)}</div><h3>${escape(record.title)}</h3><p>${escape(record.description)}</p>
      <div class="actions">${kind === "messages" ? action("Copiar mensagem", "copy", { iconName: "copy", value: record.id, className: "table-action" }) : ""}
      ${action("Editar", "edit", { value: record.id, className: "table-action" })}</div></article>`).join("");
    return header + (cards ? `<div class="tile-grid">${cards}</div>` : '<p class="empty">Nenhum registro disponível.</p>');
  }
  return header + `<section class="card content-card"><h2>${MODULES[kind].label}</h2>${table(kind, records)}</section>`;
}

function getReturns() {
  const term = returnView.query.toLocaleLowerCase("pt-BR");
  const earliest = localDay(1 - returnView.days);
  return newestFirst(store.list("returns").filter(record =>
    (!returnView.days || record.date >= earliest && record.date <= today()) &&
    (!returnView.status || record.status === returnView.status) &&
    (!term || [record.title, record.category, record.assignee].some(value => value.toLocaleLowerCase("pt-BR").includes(term))),
  ));
}

function returnMetrics(records) {
  const pending = records.filter(record => record.status === "pending").length;
  const progress = records.filter(record => record.status === "in-progress").length;
  const completed = records.length - pending - progress;
  const entries = [
    ["Total de processos", records.length, "Na seleção atual", "returns"],
    ["Pendentes", pending, "Aguardando triagem", "requests"],
    ["Em andamento", progress, "Em análise pela equipe", "support"],
    ["Concluídos", completed, "Processos finalizados", "check"],
  ];
  return `<div class="metric-grid">${entries.map(([label, value, detail, symbol]) => `<article class="card metric"><span class="metric-icon">${icon(symbol)}</span><p class="metric-label">${label}</p><strong>${value}</strong><small>${detail}</small></article>`).join("")}</div>`;
}

function trend(records) {
  const periods = 6;
  const latest = records[0]?.date || today();
  const oldest = records.at(-1)?.date || today();
  const daysFromToday = day => Math.round((Date.parse(day) - Date.parse(today())) / 86_400_000);
  const endOffset = Math.max(0, daysFromToday(latest));
  const span = endOffset - Math.min(0, daysFromToday(oldest)) + 1;
  const interval = Math.ceil((returnView.days || Math.max(30, span)) / periods);
  const starts = Array.from({ length: periods }, (_, index) => localDay(endOffset + 1 - (periods - index) * interval));
  const values = starts.map((day, index) => records.filter(record => record.date >= day && (!starts[index + 1] || record.date < starts[index + 1])).length);
  const max = Math.max(1, ...values);
  const points = values.map((value, i) => [30 + i * 68, 116 - (88 * value / max)]);
  const path = points.map(([x, y]) => `${x},${y}`).join(" ");
  const title = starts.map((day, index) => `${onDate(day)}: ${values[index]}`).join(", ");
  return `<article class="card chart"><p class="kicker">Evolução</p><h2>Processos ao longo do tempo</h2>
    <p class="subtitle">Volume dos processos por período.</p>
    <svg class="chart-svg" viewBox="0 0 400 127" role="img" aria-label="${escape(title)}">
      ${[28, 50, 72, 94, 116].map(y => `<line class="chart-grid" x1="15" y1="${y}" x2="385" y2="${y}"/>`).join("")}
      <polygon class="chart-fill" points="30,116 ${path} 370,116"/>
      <polyline class="chart-line" points="${path}"/>
      ${points.map(([x, y]) => `<circle class="chart-point" cx="${x}" cy="${y}" r="4"/>`).join("")}
    </svg><div class="chart-labels" aria-hidden="true">${starts.map(day => `<span>${onDate(day)}</span>`).join("")}</div></article>`;
}

function ranking(records) {
  const counts = new Map();
  for (const record of records) {
    const category = record.category || "Sem categoria";
    counts.set(category, (counts.get(category) || 0) + 1);
  }
  const list = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
  return `<article class="card detail"><p class="kicker">Distribuição</p><h2>Processos por categoria</h2><p class="subtitle">Categorias com mais registros na seleção.</p>
  ${list.length ? `<ul class="rank">${list.map(([label, count]) => `<li><span>${escape(label)}</span><strong class="chip">${count}</strong></li>`).join("")}</ul>` : '<p class="empty">Sem registros.</p>'}</article>`;
}

function statusOptions(kind, selected) {
  return MODULES[kind].statuses.map(status => `<option value="${status}" ${selected === status ? "selected" : ""}>${statusLabel(status)}</option>`).join("");
}

function returnFilters() {
  const pills = `<span class="chip">${returnView.days ? "Últimos " + returnView.days + " dias" : "Todos os períodos"}</span>`;
  return `<div class="filterbar"><div class="tabset" aria-label="Visão do dashboard">
      ${action("Resumo", "return-details", { className: "tab", pressed: !returnView.details, value: "summary" })}
      ${action("Detalhes", "return-details", { className: "tab", pressed: returnView.details, value: "details" })}
    </div><div class="actions">${pills}${action("Filtros", "filters", { iconName: "filter", expanded: returnView.filters })}</div></div>
    ${returnView.filters ? `<form id="filters" class="controls">
      <label class="control">Período<select name="days">${[[30, "Últimos 30 dias"], [7, "Últimos 7 dias"], [0, "Todos os períodos"]].map(([value, label]) => `<option value="${value}" ${returnView.days === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
      <label class="control">Situação<select name="status"><option value="">Todas</option>${statusOptions("returns", returnView.status)}</select></label>
      <label class="control">Busca<input name="query" type="search" maxlength="120" value="${escape(returnView.query)}" placeholder="Nome, categoria ou equipe"></label>
      <button class="button primary filter-submit" type="submit">Aplicar filtros</button>
    </form>` : ""}`;
}

function returnsPage() {
  const tabs = [["dashboard", "Dashboard", "dashboard"], ["board", "Por status", "board"], ["all", "Todos os processos", "requests"]];
  const title = { dashboard: "Resumo de devoluções", board: "Devoluções por status", all: "Todos os processos" };
  const top = `<div class="tabset return-tabs" aria-label="Visões de devoluções">${tabs.map(([tab, label, symbol]) => action(label, "return-tab", { className: "tab", value: tab, iconName: symbol, pressed: returnView.tab === tab })).join("")}</div>`;
  const buttons = action("Baixar dados (CSV)", "csv", { iconName: "download" }) + action("Apresentar relatório", "print", { iconName: "print" }) + newButton("returns");
  const filters = returnView.tab === "dashboard" ? returnFilters() : "";
  const shown = returnView.tab === "dashboard" ? getReturns() : newestFirst(store.list("returns"));
  const summary = returnView.tab === "dashboard" && !returnView.details;
  const listing = `<article class="card content-card"><h2>${summary ? "Processos recentes" : "Processos de devolução"}</h2>${table("returns", summary ? shown.slice(0, 4) : shown)}</article>`;
  let body = listing;
  if (returnView.tab === "board") {
    body = `<div class="board">${MODULES.returns.statuses.map(status => {
      const list = shown.filter(record => record.status === status);
      return `<section class="card"><div class="section-heading"><h2>${statusLabel(status)}</h2><span class="chip">${list.length}</span></div>
        ${list.length ? list.map(record => `<article class="board-row"><h3>${escape(record.title)}</h3><p>${escape(record.category)}</p>${action("Editar", "edit", { value: record.id, className: "table-action" })}</article>`).join("") : '<p class="empty">Nenhum processo.</p>'}</section>`;
    }).join("")}</div>`;
  } else if (returnView.tab === "dashboard") {
    body = returnMetrics(shown) + (summary ? `<section class="dashboard-grid" aria-label="Indicadores de devoluções">${trend(shown)}${ranking(shown)}</section>` : "") + listing;
  }
  return top + pageHeading("Devoluções / Visão geral", title[returnView.tab], "Monitore o volume e a situação dos processos de devolução.", buttons) + filters + body;
}

function generatorPage() {
  return `<section class="card generator-hero"><div><p class="kicker">Gerador de fichas</p><h1>Informação técnica.<span>Em uma ficha.</span></h1><p class="subtitle">Monte, visualize e baixe uma ficha de produto com especificações fictícias.</p></div>
      <div class="hero-visual"><article class="paper" aria-label="Prévia da ficha"><p class="kicker">Ficha técnica / Prévia</p><h3 id="preview-title">Leitor Aurora A1</h3><div class="paper-rule"></div>
        <div class="paper-grid"><div><span>Categoria</span><strong id="preview-category">Leitores</strong></div><div><span>Responsável</span><strong id="preview-assignee">Equipe Demo</strong></div></div><p id="preview-description">Modelo de bancada com conexão USB-C, alimentação de 5 V e indicador visual por LED.</p>
      </article></div>
    </section>
    <section class="card content-card form-card"><h2>Dados da ficha</h2><form id="generator" class="form-grid">
      <label>Produto ou equipamento<input name="title" maxlength="120" required placeholder="Ex.: Leitor Aurora A1"></label>
      <label>Categoria<input name="category" maxlength="60" placeholder="Ex.: Leitores"></label>
      <label>Responsável fictício<input name="assignee" maxlength="60" placeholder="Ex.: Equipe Demo"></label>
      <label>Data<input name="date" type="date" value="${today()}" required></label>
      <label class="wide">Especificações<textarea name="description" maxlength="1200" placeholder="Descreva as características fictícias do equipamento."></textarea></label>
      <div class="actions wide"><button class="button primary" type="submit">${icon("download")}Gerar e baixar ficha</button><a href="#history" class="button">Ver fichas salvas</a></div>
    </form></section>`;
}

function render({ focusAction, focusValue } = {}) {
  document.querySelector("#breadcrumb").textContent = pages[current];
  document.title = pages[current] + " | Support Hub Demo";
  for (const link of document.querySelectorAll("[data-page]")) {
    if (link.dataset.page === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  main.dataset.view = current;
  main.innerHTML = current === "returns" ? returnsPage() : current === "generator" ? generatorPage() : dataPage(current);
  if (focusAction) {
    const button = [...main.querySelectorAll("[data-action]")].find(node => node.dataset.action === focusAction && node.dataset.value === focusValue);
    button?.focus();
  }
}

function route() {
  if (location.hash === "#content" && main.dataset.view) return;
  const page = location.hash.slice(1);
  current = Object.hasOwn(pages, page) ? page : "returns";
  setMenu(false);
  render();
  window.scrollTo({ top: 0 });
  main.focus({ preventScroll: true });
}

function editorHeading(title) {
  return `<div class="section-heading"><h2 id="editor-title">${title}</h2><button type="button" class="icon-button" data-action="close" aria-label="Fechar">${icon("close")}</button></div>`;
}

function showEditor(kind, record) {
  editor.dataset.kind = kind;
  editor.dataset.record = record?.id || "";
  editor.innerHTML = editorHeading(record ? "Editar registro" : "Novo registro") + `<p class="subtitle">Use apenas dados fictícios nesta demonstração.</p>
  <form id="record" class="form-grid">
    <label class="wide">Título<input name="title" maxlength="120" value="${escape(record?.title)}" required></label>
    <label>Categoria<input name="category" maxlength="60" value="${escape(record?.category ?? MODULES[kind].singular)}"></label>
    <label>Situação<select name="status">${statusOptions(kind, record?.status)}</select></label>
    <label>Data<input name="date" type="date" value="${record?.date || today()}" required></label>
    <label>Responsável fictício<input name="assignee" maxlength="60" value="${escape(record?.assignee ?? "Equipe Demo")}"></label>
    <label>Prioridade<select name="priority"><option value="normal">Normal</option><option value="high" ${record?.priority === "high" ? "selected" : ""}>Alta</option></select></label>
    <label class="wide">Descrição<textarea name="description" maxlength="1200">${escape(record?.description)}</textarea></label>
    <p class="wide empty form-error" role="alert" hidden></p>
    <menu class="wide">${record ? action("Excluir", "remove-prompt", { className: "danger" }) : ""}${action("Cancelar", "close")}
      <button class="button primary" type="submit">Salvar</button></menu>
  </form>`;
  if (!editor.open) editor.showModal();
  editor.querySelector(compactForm.matches ? '[data-action="close"]' : '[name="title"]').focus();
}

function showConfirm(operation) {
  const resetting = operation === "reset";
  editor.innerHTML = editorHeading(resetting ? "Restaurar dados da demo?" : "Excluir este registro?") +
    `<p>${resetting ? "Os registros criados ou alterados nesta aba voltarão aos exemplos iniciais." : "O registro será removido desta aba de demonstração."}</p>
      <menu>${action("Cancelar", resetting ? "close" : "remove-back")}
      ${action(resetting ? "Restaurar" : "Excluir registro", resetting ? "reset-confirm" : "remove", { className: "danger" })}</menu>`;
  if (!editor.open) editor.showModal();
  editor.querySelector("menu button").focus();
}

function showAssistant(initial = "", title = "Assistente demonstrativo") {
  assistant.innerHTML = `<div class="section-heading"><h2 id="assistant-title">${title}</h2><button type="button" class="icon-button" data-action="close" aria-label="Fechar">${icon("close")}</button></div>
  <p class="subtitle">Simulação local. Use somente dados fictícios.</p>
  <form id="assistant-form"><label>Como podemos ajudar?<textarea name="prompt" maxlength="600" required placeholder="Ex.: Como organizar uma ficha técnica?">${escape(initial)}</textarea></label>
    <menu><button class="button primary" type="submit">Gerar sugestão</button></menu></form>
  <p class="output" role="status" hidden></p>`;
  if (!assistant.open) assistant.showModal();
  assistant.querySelector(compactForm.matches ? '[data-action="close"]' : "textarea").focus();
}

function download({ filename, mime, text }) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadCsv() {
  const cell = value => {
    const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const records = returnView.tab === "dashboard" ? getReturns() : newestFirst(store.list("returns"));
  const header = ["Processo", "Categoria", "Situação", "Data", "Responsável"];
  const rows = records.map(record => [record.title, record.category, statusLabel(record.status), record.date, record.assignee]);
  download({ filename: "devolucoes-demo.csv", mime: "text/csv;charset=utf-8", text: "\uFEFF" + [header, ...rows].map(row => row.map(cell).join(";")).join("\r\n") });
}

async function copyMessage(record) {
  try {
    await navigator.clipboard.writeText(record.description);
    announce("Mensagem copiada.");
  } catch {
    editor.innerHTML = editorHeading("Copiar mensagem") + '<label class="control">Selecione o texto e copie<textarea readonly></textarea></label>';
    const field = editor.querySelector("textarea");
    field.value = record.description;
    if (!editor.open) editor.showModal();
    field.select();
  }
}

function find(kind, id) {
  return store.list(kind).find(record => record.id === id);
}

const commands = {
  menu(button) { setMenu(sidebar.dataset.open !== "true", button); },
  "menu-close"() { setMenu(false); drawerTrigger?.focus(); },
  theme(button) {
    const enabled = document.documentElement.dataset.theme !== "dark";
    if (enabled) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    button.setAttribute("aria-pressed", String(enabled));
  },
  reset() { showConfirm("reset"); },
  "reset-confirm"() {
    store.reset();
    Object.assign(returnView, initialReturns);
    editor.close();
    render();
    announce("Dados iniciais restaurados nesta aba.");
  },
  assistant() { showAssistant(); },
  close(button) { button.closest("dialog")?.close(); },
  "return-tab"(button) { returnView.tab = button.dataset.value; },
  "return-details"(button) { returnView.details = button.dataset.value === "details"; },
  filters() { returnView.filters = !returnView.filters; },
  csv() { downloadCsv(); },
  print() { window.print(); },
  new() { showEditor(current); },
  edit(button) {
    const record = find(current, button.dataset.value);
    if (record) showEditor(current, record);
  },
  "remove-prompt"() { showConfirm("remove"); },
  "remove-back"() { showEditor(editor.dataset.kind, find(editor.dataset.kind, editor.dataset.record)); },
  remove() {
    store.remove(editor.dataset.kind, editor.dataset.record);
    editor.close();
    render();
    announce("Registro excluído.");
  },
  document(button) {
    const record = find("history", button.dataset.value);
    if (record) download(makeDemoDocument(record));
  },
  copy(button) {
    const record = find("messages", button.dataset.value);
    if (record) void copyMessage(record);
  },
};
const refreshActions = ["return-tab", "return-details", "filters"];
document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const name = button.dataset.action;
  if (!Object.hasOwn(commands, name)) return;
  commands[name](button);
  if (refreshActions.includes(name)) render({ focusAction: name, focusValue: button.dataset.value });
});

document.addEventListener("submit", event => {
  const form = event.target;
  if (!["filters", "assistant-form", "record", "generator"].includes(form.id)) return;
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(form));
  if (form.id === "filters") {
    Object.assign(returnView, { days: Number(fields.days), status: fields.status, query: fields.query.trim() });
    render({ focusAction: "filters", focusValue: "" });
    return;
  }
  if (form.id === "assistant-form") {
    const output = assistant.querySelector(".output");
    try {
      output.textContent = simulateAssistant(fields.prompt);
    } catch (error) {
      output.textContent = error.message;
    }
    output.hidden = false;
    return;
  }
  try {
    if (form.id === "record") {
      const { kind, record } = editor.dataset;
      if (record) store.update(kind, record, fields);
      else store.create(kind, fields);
      editor.close();
      render();
      announce("Registro salvo nesta aba.");
    } else {
      fields.category ||= "Ficha técnica";
      fields.assignee ||= "Equipe Demo";
      fields.status = "completed";
      const record = store.create("history", fields);
      download(makeDemoDocument(record));
      announce("Ficha gerada e salva nesta aba.");
    }
  } catch (error) {
    const errorNode = form.querySelector(".form-error");
    if (errorNode) {
      errorNode.textContent = error.message;
      errorNode.hidden = false;
    } else {
      announce(error.message);
    }
  }
});

const previewDefaults = {
  title: "Leitor Aurora A1",
  category: "Leitores",
  assignee: "Equipe Demo",
  description: "Modelo de bancada com conexão USB-C, alimentação de 5 V e indicador visual por LED.",
};
main.addEventListener("input", event => {
  const field = event.target;
  if (field.form?.id !== "generator" || !Object.hasOwn(previewDefaults, field.name)) return;
  document.querySelector("#preview-" + field.name).textContent = field.value.trim() || previewDefaults[field.name];
});

document.querySelector(".brand-symbol").innerHTML = icon("hub");
for (const link of document.querySelectorAll("[data-page]")) link.insertAdjacentHTML("afterbegin", icon(link.dataset.page));
menuButton.innerHTML = icon("menu");
dock.querySelector("button").insertAdjacentHTML("afterbegin", icon("menu"));
document.querySelector('[data-action="theme"]').innerHTML = icon("theme");
document.querySelector(".assistant-trigger").innerHTML = icon("assistant");
document.querySelector(".reset-button").insertAdjacentHTML("afterbegin", icon("returns"));
document.addEventListener("keydown", event => {
  if (sidebar.dataset.open !== "true" || editor.open || assistant.open) return;
  if (event.key === "Escape") commands["menu-close"]();
  if (event.key === "Tab") {
    const links = sidebar.querySelectorAll("a, button");
    const first = links[0];
    const last = links[links.length - 1];
    if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }
});
sidebar.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (link && location.hash === link.hash && sidebar.dataset.open === "true") {
    setMenu(false);
    main.focus({ preventScroll: true });
  }
});
window.addEventListener("hashchange", route);
window.matchMedia("(min-width: 851px)").addEventListener("change", event => {
  if (event.matches) setMenu(false);
});
const viewport = window.visualViewport;
if (viewport) {
  const syncDialogViewport = () => {
    const { style } = document.documentElement;
    style.setProperty("--dialog-viewport-height", `${viewport.height}px`);
    style.setProperty("--dialog-viewport-top", `${viewport.offsetTop}px`);
  };
  viewport.addEventListener("resize", syncDialogViewport);
  viewport.addEventListener("scroll", syncDialogViewport);
  syncDialogViewport();
}
route();
if (!store.storageAvailable()) announce("O armazenamento da aba está indisponível. Os dados serão mantidos até recarregar a página.");
