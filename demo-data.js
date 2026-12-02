const KEY = "support-hub-demo:v1";
const VERSION = 1;
const MAX_RECORDS = 80;
const MAX_SNAPSHOT_LENGTH = 2_500_000;

const statusNames = Object.freeze({
  pending: "Pendente",
  draft: "Rascunho",
  ready: "Pronta",
  "in-progress": "Em andamento",
  completed: "Concluída",
  scheduled: "Agendada",
});

export const MODULES = Object.freeze(Object.fromEntries([
  ["requests", "Pendências de fichas", "Solicitação", ["pending", "completed"]],
  ["history", "Fichas salvas", "Ficha técnica", ["draft", "completed"]],
  ["messages", "Base de mensagens", "Mensagem", ["draft", "ready"]],
  ["support", "Pendências do suporte", "Tarefa", ["pending", "in-progress", "completed"]],
  ["returns", "Processos de troca", "Processo", ["pending", "in-progress", "completed"]],
  ["calendar", "Calendário", "Evento", ["scheduled", "completed"]],
  ["activity", "Atividades", "Atividade", ["pending", "completed"]],
].map(([kind, label, singular, statuses]) => [
  kind, Object.freeze({ label, singular, statuses: Object.freeze(statuses) }),
])));

const kinds = Object.keys(MODULES);
const editable = ["title", "category", "status", "description", "date", "assignee", "priority"];

export function statusLabel(status) {
  return Object.hasOwn(statusNames, status) ? statusNames[status] : "Sem situação";
}

function dateAt(offset = 0, now = new Date()) {
  const day = new Date(now.getTime());
  day.setDate(day.getDate() + offset);
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join("-");
}

function configFor(kind) {
  if (!Object.hasOwn(MODULES, kind)) throw new TypeError("Módulo desconhecido.");
  return MODULES[kind];
}

function plainText(value, maximum, label, multiline = false) {
  if (typeof value !== "string" || value.length > maximum) {
    throw new TypeError(label + " precisa ter até " + maximum + " caracteres.");
  }
  if (multiline ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) : /[\u0000-\u001f\u007f]/.test(value)) {
    throw new TypeError(label + " contém caracteres inválidos.");
  }
  return value.trim();
}

function readDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError("Use uma data válida.");
  }
  const date = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new TypeError("Use uma data válida.");
  }
  return value;
}

function normalizeRecord(kind, fields, id, now) {
  const config = configFor(kind);
  if (fields === null || typeof fields !== "object" || Array.isArray(fields)) {
    throw new TypeError("Registro inválido.");
  }
  const title = plainText(fields.title, 120, "O título");
  if (!title) throw new TypeError("Informe um título.");
  const status = fields.status ?? config.statuses[0];
  if (!config.statuses.includes(status)) throw new TypeError("Situação inválida para este módulo.");
  const priority = fields.priority ?? "normal";
  if (priority !== "normal" && priority !== "high") throw new TypeError("Prioridade inválida.");
  return {
    id,
    title,
    category: plainText(fields.category ?? config.singular, 60, "A categoria"),
    status,
    description: plainText(fields.description ?? "", 1200, "A descrição", true),
    date: readDate(fields.date ?? dateAt(0, now)),
    assignee: plainText(fields.assignee ?? "Equipe Demo", 60, "O responsável"),
    priority,
  };
}

function seedData(now) {
  // Everything here was written for the demo and refers only to fictitious scenarios.
  const rows = {
    requests: [
      ["Ficha do leitor Aurora A1", "Solicitação", "pending", "Preparar a ficha de conexão e alimentação do leitor de bancada.", 0],
      ["Ficha do adaptador Prisma P2", "Solicitação", "pending", "Reunir especificações e revisar o checklist de entrega.", -1],
      ["Ficha da estação Atlas M3", "Solicitação", "completed", "Exemplo de solicitação já atendida no ambiente de demonstração.", -5],
    ],
    history: [
      ["Leitor Aurora A1", "Leitores", "completed", "Modelo fictício de bancada. Conexão USB-C, alimentação 5 V e diagnóstico visual por LED.", -3],
      ["Adaptador Prisma P2", "Acessórios", "draft", "Rascunho para registrar as condições de teste e a configuração padrão.", -2],
      ["Estação Atlas M3", "Estações", "completed", "Ficha demonstrativa da estação portátil. Inclui checklist básico de verificação.", -9],
    ],
    messages: [
      ["Recebemos sua solicitação", "Atendimento", "ready", "Olá! Registramos sua solicitação. Assim que a triagem for concluída, você poderá consultar o próximo passo pelo painel demonstrativo.", -2],
      ["Como preparar o item para análise", "Trocas", "ready", "Separe o item e seus acessórios. Na ficha de demonstração, descreva o comportamento observado e adicione apenas dados fictícios.", -4],
      ["Atualização de prazo", "Acompanhamento", "draft", "A verificação de bancada está em andamento. Vamos revisar a previsão depois do próximo teste.", 0],
    ],
    support: [
      ["Verificar conexão intermitente", "Diagnóstico", "in-progress", "Repetir o teste de conexão com um cabo de referência e registrar o resultado de cada tentativa.", 0, "Equipe Atlas", "high"],
      ["Revisar ficha de instalação", "Documentação", "pending", "Conferir se o roteiro contempla alimentação, conexão e indicadores do dispositivo.", 2, "Equipe Aurora"],
      ["Conferir resposta da triagem", "Atendimento", "pending", "Separar os próximos passos que podem ser enviados em uma resposta demonstrativa.", -1, "Equipe Prisma"],
      ["Validar checklist de entrega", "Qualidade", "completed", "Checklist fictício revisado e pronto para uso da equipe de demonstração.", -6, "Equipe Atlas"],
    ],
    returns: [
      ["Leitor Aurora A1 — indicador intermitente", "Leitores", "in-progress", "Exemplo de troca em análise. Registrar as condições do teste de bancada.", -1, "Equipe Aurora", "high"],
      ["Adaptador Prisma P2 — conector folgado", "Acessórios", "pending", "Exemplo em triagem. Conferir o encaixe e revisar os acessórios listados.", -3, "Equipe Prisma"],
      ["Estação Atlas M3 — revisão de bancada", "Estações", "completed", "A inspeção simulada foi encerrada após repetir o teste em três condições.", -6, "Equipe Atlas"],
      ["Leitor Aurora A2 — falha na leitura", "Leitores", "completed", "A troca fictícia foi concluída e a ficha de inspeção está disponível.", -8, "Equipe Aurora"],
      ["Adaptador Prisma P3 — validação de encaixe", "Acessórios", "in-progress", "O item sintético aguarda o segundo cenário de teste antes da conclusão.", -9, "Equipe Prisma"],
      ["Estojo Módulo N1 — revisão de acabamento", "Acessórios", "completed", "Avaliação visual demonstrativa encerrada com registro das condições.", -11, "Equipe Atlas"],
      ["Estação Atlas M2 — fonte de alimentação", "Estações", "pending", "O processo fictício será atualizado após o checklist de alimentação.", -12, "Equipe Atlas"],
      ["Leitor Aurora A3 — botão de acionamento", "Leitores", "completed", "Processo concluído na simulação após teste de acionamento.", -14, "Equipe Aurora"],
    ],
    calendar: [
      ["Revisão dos processos de troca", "Triagem", "scheduled", "Repassar a fila demonstrativa e definir a próxima ação para cada processo.", 0, "Equipe Demo"],
      ["Janela de testes de bancada", "Diagnóstico", "scheduled", "Executar o roteiro fictício dos leitores e adaptadores pendentes.", 2, "Equipe Atlas"],
      ["Entrega de fichas técnicas", "Documentação", "scheduled", "Validar as fichas de demonstração antes da revisão final.", 5, "Equipe Aurora"],
      ["Retrospectiva do suporte", "Equipe", "completed", "Registrar melhorias simuladas no fluxo de atendimento.", -3, "Equipe Demo"],
    ],
    activity: [
      ["Checklist de entrega revisado", "Qualidade", "completed", "A equipe incorporou os itens fictícios de inspeção e registro.", -1, "Equipe Atlas"],
      ["Modelos de resposta atualizados", "Atendimento", "completed", "As instruções sintéticas de triagem foram revisadas.", -2, "Equipe Prisma"],
      ["Resumo semanal em preparação", "Equipe", "pending", "Consolidar as entregas simuladas para a visão de acompanhamento.", 1, "Equipe Demo"],
    ],
  };

  return Object.fromEntries(kinds.map(kind => [
    kind, rows[kind].map(([title, category, status, description, offset, assignee, priority], index) =>
      normalizeRecord(kind, { title, category, status, description, date: dateAt(offset, now), assignee, priority },
        "demo-" + kind + "-" + (index + 1), now)),
  ]));
}

function restore(storage, now) {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw || raw.length > MAX_SNAPSHOT_LENGTH) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.version !== VERSION || !parsed.records) return null;
    return Object.fromEntries(kinds.map(kind => {
      const rows = parsed.records[kind];
      if (!Array.isArray(rows) || rows.length > MAX_RECORDS) throw new TypeError("Coleção inválida.");
      const ids = new Set();
      return [kind, rows.map(row => {
        if (typeof row?.id !== "string" || !/^[A-Za-z0-9-]{1,90}$/.test(row.id) || ids.has(row.id)) {
          throw new TypeError("Registro inválido.");
        }
        ids.add(row.id);
        return normalizeRecord(kind, row, row.id, now);
      })];
    }));
  } catch {
    return null;
  }
}

function browserStorage() {
  try {
    return globalThis.sessionStorage;
  } catch {
    return null;
  }
}

export function createDemoStore(storage = browserStorage(), { now = new Date() } = {}) {
  let records = restore(storage, now) ?? seedData(now);
  let persisted = false;

  function save(next) {
    if (storage) {
      try {
        const snapshot = JSON.stringify({ version: VERSION, records: next });
        persisted = snapshot.length <= MAX_SNAPSHOT_LENGTH;
        if (persisted) storage.setItem(KEY, snapshot);
      } catch {
        persisted = false;
      }
    }
    records = next;
  }

  function replace(kind, rows) {
    save({ ...records, [kind]: rows });
  }

  function list(kind) {
    configFor(kind);
    return records[kind].map(row => ({ ...row }));
  }

  function findIndex(kind, id) {
    configFor(kind);
    const index = records[kind].findIndex(row => row.id === id);
    if (index < 0) throw new RangeError("Registro não encontrado.");
    return index;
  }

  save(records);

  return Object.freeze({
    list,
    create(kind, fields) {
      configFor(kind);
      if (records[kind].length >= MAX_RECORDS) throw new RangeError("Limite de registros atingido neste módulo.");
      const id = "demo-" + globalThis.crypto.randomUUID();
      const row = normalizeRecord(kind, fields, id, now);
      replace(kind, [row, ...records[kind]]);
      return { ...row };
    },
    update(kind, id, fields) {
      const index = findIndex(kind, id);
      if (fields === null || typeof fields !== "object" || Array.isArray(fields)) {
        throw new TypeError("Registro inválido.");
      }
      const base = records[kind][index];
      const changes = Object.fromEntries(editable.filter(key => Object.hasOwn(fields, key)).map(key => [key, fields[key]]));
      const row = normalizeRecord(kind, { ...base, ...changes }, id, now);
      replace(kind, records[kind].map((current, position) => position === index ? row : current));
      return { ...row };
    },
    remove(kind, id) {
      const index = findIndex(kind, id);
      replace(kind, records[kind].filter((row, position) => position !== index));
    },
    reset() {
      save(seedData(now));
    },
    storageAvailable() {
      return persisted;
    },
    metrics() {
      const returns = records.returns;
      const byCategory = new Map();
      for (const row of returns) {
        const category = row.category || "Sem categoria";
        byCategory.set(category, (byCategory.get(category) ?? 0) + 1);
      }
      const closedReturns = returns.filter(row => row.status === "completed").length;
      return {
        totalReturns: returns.length,
        openReturns: returns.length - closedReturns,
        closedReturns,
        openSupport: records.support.filter(row => row.status !== "completed").length,
        totalHistory: records.history.length,
        completed: kinds.reduce((total, kind) => total + records[kind].filter(row => row.status === "completed").length, 0),
        returnsByCategory: Array.from(byCategory, ([label, count]) => ({ label, count }))
          .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "pt-BR")),
      };
    },
  });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

export function makeDemoDocument(record) {
  // Validate and escape every field, including visitor-entered labels, before exporting.
  const row = normalizeRecord("history", { ...record, status: "completed" }, "demo-export", new Date());
  const title = escapeHtml(row.title);
  const text = [
    "<!doctype html>",
    '<html lang="pt-BR"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">',
    "<title>Ficha técnica de demonstração · " + title + "</title>",
    "<style>body{font:16px/1.6 system-ui,sans-serif;margin:3rem auto;max-width:44rem;padding:0 1.5rem;color:#171827}h1{line-height:1.2}header{border-bottom:2px solid #6552d0;padding-bottom:1rem}dt{font-weight:700}dd{margin:0 0 .7rem}footer{margin-top:2rem;color:#4d4b5d}</style></head>",
    "<body><header><p>Support Hub Demo · Documento fictício</p><h1>" + title + "</h1></header>",
    "<dl><dt>Categoria</dt><dd>" + escapeHtml(row.category) + "</dd><dt>Data</dt><dd>" + escapeHtml(row.date) +
      "</dd><dt>Responsável</dt><dd>" + escapeHtml(row.assignee) + "</dd></dl>",
    "<section><h2>Descrição técnica</h2><p>" + escapeHtml(row.description || "Nenhum detalhe adicional.").replace(/\r?\n/g, "<br>") +
      "</p></section><footer>Dados sintéticos. Documento exclusivo para apresentação da demonstração.</footer></body></html>",
  ].join("\n");
  return { filename: "ficha-tecnica-demo.html", mime: "text/html;charset=utf-8", text };
}

export function simulateAssistant(input) {
  const message = plainText(input, 800, "A mensagem", true).normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (!message) throw new TypeError("Escreva uma pergunta para a simulação.");
  if (/\b(troca|devolucao|devolver|produto)\b/.test(message)) {
    return "Sugestão simulada: confirme o item, a situação atual e a próxima verificação. Registre essas informações na ficha de troca antes de atualizar a situação.";
  }
  if (/\b(prazo|atraso|agenda|calendario)\b/.test(message)) {
    return "Sugestão simulada: registre um prazo no Calendário e defina qual verificação precisa ser concluída antes dessa data.";
  }
  if (/\b(ficha|documento|manual)\b/.test(message)) {
    return "Sugestão simulada: organize a ficha em identificação, especificações e checklist. Salve uma versão na demonstração e confira a prévia do documento.";
  }
  return "Sugestão simulada: descreva o que foi observado, indique a prioridade e registre uma próxima ação com prazo. Você pode revisar o texto antes de salvar.";
}
