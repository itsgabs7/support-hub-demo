import assert from "node:assert/strict";
import test from "node:test";
import { MODULES, createDemoStore, makeDemoDocument, simulateAssistant } from "../demo-data.js";

function storage() {
  const stored = new Map();
  return {
    getItem(key) { return stored.get(key) ?? null; },
    setItem(key, value) { stored.set(key, value); },
  };
}

test("CRUD persists in one visitor session while other sessions remain independent", () => {
  const first = storage();
  const other = storage();
  const firstVisit = createDemoStore(first);
  const otherVisit = createDemoStore(other);
  const baseline = otherVisit.metrics();

  for (const [kind, config] of Object.entries(MODULES)) {
    const created = firstVisit.create(kind, { title: "Registro da primeira sessão" });
    assert.equal(created.status, config.statuses[0]);
    const updated = firstVisit.update(kind, created.id, { status: config.statuses.at(-1) });
    assert.equal(updated.status, config.statuses.at(-1));
    assert.equal(updated.title, created.title);
    assert.equal(createDemoStore(first).list(kind)[0].id, created.id);
    assert.ok(!otherVisit.list(kind).some(row => row.id === created.id));
    firstVisit.remove(kind, created.id);
    assert.ok(!createDemoStore(first).list(kind).some(row => row.id === created.id));
  }

  firstVisit.create("returns", { title: "Troca fictícia adicional", status: "completed" });
  assert.equal(firstVisit.metrics().totalReturns, baseline.totalReturns + 1);
  assert.equal(firstVisit.metrics().closedReturns, baseline.closedReturns + 1);
  assert.deepEqual(otherVisit.metrics(), baseline);
  firstVisit.reset();
  assert.deepEqual(createDemoStore(first).metrics(), baseline);
});

test("input limits and copies protect the record state", () => {
  const store = createDemoStore(storage());
  const baseline = store.list("support");
  assert.throws(() => store.create("support", { title: " " }), /título/);
  assert.throws(() => store.create("support", { title: "x".repeat(121) }), /120/);
  assert.throws(() => store.create("support", { title: "Exemplo", description: "x".repeat(1201) }), /1200/);
  assert.throws(() => store.create("support", { title: "Exemplo", status: "scheduled" }), /Situação inválida/);
  assert.throws(() => store.create("support", { title: "Exemplo", date: "2025-02-29" }), /data válida/);
  assert.throws(() => store.update("support", "missing", { title: "Exemplo" }), /não encontrado/);
  assert.throws(() => store.list("__proto__"), /Módulo desconhecido/);
  store.list("support")[0].title = "Alteração fora do armazenamento";
  assert.deepEqual(store.list("support"), baseline);
});

test("storage failure and unsupported snapshots fall back without disabling CRUD", () => {
  const disabled = {
    getItem() { throw new Error("Storage unavailable"); },
    setItem() { throw new Error("Storage unavailable"); },
  };
  const store = createDemoStore(disabled);
  assert.equal(store.create("support", { title: "Somente nesta página" }).title, "Somente nesta página");
  assert.equal(store.storageAvailable(), false);
  const corrupted = storage();
  corrupted.setItem("support-hub-demo:v1", "invalid");
  assert.ok(createDemoStore(corrupted).metrics().totalHistory > 0);
});

test("record count is capped and reset restores seed capacity", () => {
  const store = createDemoStore(storage());
  while (store.list("messages").length < 80) {
    store.create("messages", { title: "Mensagem fictícia" });
  }
  assert.throws(() => store.create("messages", { title: "Acima do limite" }), /Limite/);
  store.reset();
  assert.ok(store.list("messages").length < 80);
});

test("document export is escaped and the assistant is a deterministic simulation", () => {
  const doc = makeDemoDocument({
    title: "<script>example</script>",
    description: '<img src=x onerror="test"> & texto',
  });
  assert.match(doc.text, /Documento fictício/);
  assert.match(doc.text, /&lt;script&gt;example&lt;\/script&gt;/);
  assert.match(doc.text, /&lt;img src=x onerror=&quot;test&quot;&gt; &amp; texto/);
  assert.doesNotMatch(doc.text, /<script\b|<img\b/i);
  assert.match(doc.text, /default-src 'none'/);
  assert.match(simulateAssistant("A devolução precisa de triagem?"), /ficha de troca/);
  assert.equal(simulateAssistant("Qual é o próximo prazo?"), simulateAssistant("Qual é o próximo prazo?"));
  assert.throws(() => simulateAssistant(""), /Escreva/);
});
