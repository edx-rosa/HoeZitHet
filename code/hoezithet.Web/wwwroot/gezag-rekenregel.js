// De rekenregel gezag (open-algoritme/gezag.lemma), live doorgerekend met de Lemma-engine.
// Gebruikt door gezag.html (volledig formulier) en door <gezag-rekenregel> in het werkportaal.
import { Lemma } from '@lemmabase/lemma-engine';

// ---------- Field texts (Dutch). The label of a field is its help text in gezag.lemma. ----------
// keys: the data of gezag.lemma in this group, in this order. prefix: every `<prefix>.x` (a used spec, persoon).
// Data the spec adds later and no group names lands in the first group.
const GROUPS = [
  { key: 'kind', title: 'Het kind', intro: 'De bevraagde persoon, zoals de eigen persoonslijst die vastlegt.',
    keys: ['geboortedatum', 'ingezetene', 'geboren_in_nederland', 'in_buitenland_gewoond', 'geadopteerd', 'overleden'] },
  { key: 'ouders', title: 'De ouders', intro: 'Wie de juridische ouders zijn, en hoe zij met elkaar en met het kind verbonden zijn.',
    keys: ['ouder1_vermelding', 'ouder2_vermelding', 'geboortemoeder', 'ouders_gehuwd', 'ouders_gehuwd_sinds_geboorte', 'erkend', 'datum_erkenning', 'partner_bij_geboorte'] },
  { key: 'uitspraak', title: 'Uitspraak van de rechter', intro: 'Gezag dat de rechter heeft toegekend (categorie 11 op de persoonslijst van het kind).',
    keys: ['indicatie_gezag', 'hertrouwd_na_uitspraak', 'geadopteerd_na_uitspraak'] },
  { key: 'ouder1', title: 'Ouder 1', intro: 'Categorie 02 op de persoonslijst van het kind.', prefix: 'ouder1' },
  { key: 'ouder2', title: 'Ouder 2', intro: 'Categorie 03 op de persoonslijst van het kind.', prefix: 'ouder2' },
  { key: 'partner', title: 'Partner van de enige ouder', intro: 'Telt alleen mee als één ouder bekend is en die bij de geboorte getrouwd was of een geregistreerd partnerschap had.', prefix: 'partner' },
];
const PERSON_ORDER = ['geboortedatum', 'overleden', 'curatele'];
const OPTION_LABELS = {
  geen: 'Geen', bekend: 'Bekend', onbekend: 'Onbekend', ouder1: 'Ouder 1', ouder2: 'Ouder 2', 'ouder1 en ouder2': 'Ouder 1 en ouder 2',
  derde: 'Derde', 'ouder1 en derde': 'Ouder 1 en derde', 'ouder2 en derde': 'Ouder 2 en derde',
};

const TYPES = {
  EenhoofdigOuderlijkGezag: 'Eenhoofdig ouderlijk gezag',
  GezamenlijkOuderlijkGezag: 'Gezamenlijk ouderlijk gezag',
  GezamenlijkGezag: 'Gezamenlijk gezag',
  Voogdij: 'Voogdij',
  TijdelijkGeenGezag: 'Tijdelijk geen gezag',
};
const HOLDERS = [['gezag_ouder1', 'Ouder 1'], ['gezag_ouder2', 'Ouder 2'], ['gezag_partner', 'Partner van de ouder'], ['gezag_derde', 'Derde (volgens uitspraak)']];

// The questions of hoofdstroomschema v2.2.1, and the data or rule in gezag.lemma that answers each.
const QUESTIONS = [
  ['1.1', 'Ingezetene van Nederland?', 'data', 'ingezetene'],
  ['1.2', 'Overleden?', 'data', 'overleden'],
  ['1.3', 'In het buitenland gewoond?', 'data', 'in_buitenland_gewoond'],
  ['1.3a', 'Geboren in Nederland?', 'data', 'geboren_in_nederland'],
  ['1.3b', 'Nederlandse adoptie?', 'data', 'geadopteerd'],
  ['1.4', 'Geldt een uitspraak over het gezag?', 'rule', 'uitspraak_geldt'],
  ['2.1', 'Twee bekende ouders?', 'rule', 'twee_ouders'],
  ['2.1', 'Eén ouder?', 'rule', 'een_ouder'],
  ['2a.1', 'Ouders met elkaar gehuwd?', 'rule', 'ouders_zijn_gehuwd'],
  ['2a.3', 'Gezamenlijk gezag van rechtswege?', 'rule', 'gezamenlijk_gezag_van_rechtswege'],
  ['3.1', 'Gezinssituatie gewijzigd na de uitspraak?', 'rule', 'gezinssituatie_gewijzigd'],
];

// ---------- Examples: the input of each one was evaluated with the Lemma CLI (lemma evaluate gezag -). ----------
// base: a child living in the Netherlands with two known, adult parents, and no court ruling.
export const base = {
  overleden: false, ingezetene: true, geboren_in_nederland: true, in_buitenland_gewoond: false, geadopteerd: false,
  ouder1_vermelding: 'bekend', ouder2_vermelding: 'bekend', indicatie_gezag: 'geen',
  'ouder1.geboortedatum': '1985-03-01', 'ouder1.overleden': false, 'ouder1.curatele': false,
  'ouder2.geboortedatum': '1986-07-01', 'ouder2.overleden': false, 'ouder2.curatele': false,
};
const married = { ouders_gehuwd: true, ouders_gehuwd_sinds_geboorte: true, geboortemoeder: 'ouder1' };
const unmarried = { ouders_gehuwd: false, ouders_gehuwd_sinds_geboorte: false };
// One fictional person per example. [chip label, input, dashboard case id]; each input checked with the Lemma CLI.
export const PRESETS = [
  // GezamenlijkOuderlijkGezag: ouder1 en ouder2
  ['Sem de Groot (gehuwde ouders)', { ...base, ...married, geboortedatum: '2014-09-12' }, 'sem'],
  // EenhoofdigOuderlijkGezag: ouder1 (de geboortemoeder)
  ['Fenna Bos (ongehuwd, erkend vóór 2023)', { ...base, ...unmarried, geboortedatum: '2016-03-10', geboortemoeder: 'ouder1', erkend: true, datum_erkenning: '2016-04-01' }, 'fenna'],
  // GezamenlijkOuderlijkGezag: ouder1 en ouder2
  ['Daan Visser (ongehuwd, erkend na 2023)', { ...base, ...unmarried, geboortedatum: '2023-06-10', geboortemoeder: 'ouder1', erkend: true, datum_erkenning: '2023-07-01' }, 'daan'],
  // EenhoofdigOuderlijkGezag: ouder1
  ['Lina Yilmaz (uitspraak: ouder 1)', { ...base, ...unmarried, geboortedatum: '2017-11-03', indicatie_gezag: 'ouder1', hertrouwd_na_uitspraak: false, geadopteerd_na_uitspraak: false }, 'lina'],
  // TijdelijkGeenGezag: beide ouders overleden
  ['Jesse Mulder (beide ouders overleden)', { ...base, ...married, geboortedatum: '2019-01-25', 'ouder1.overleden': true, 'ouder2.overleden': true }, 'jesse'],
  // veto: minderjarige woont niet in Nederland
  ['Yara El Amrani (woont niet in Nederland)', { ...base, ...married, geboortedatum: '2015-07-08', ingezetene: false }, 'yara'],
  ['Leeg', {}, null],
];

// ---------- Helpers ----------
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}
const fieldOf = (key) => key.split('.').pop();
const labelOf = (key, p) => p?.description ?? fieldOf(key).replaceAll('_', ' ');
const isBool = (p) => p.oneOf?.some((o) => o.type === 'boolean');
const isDate = (p) => p.oneOf?.some((o) => o.format === 'date');
const toJson = (v) => JSON.stringify(v, (k, x) => (typeof x === 'bigint' ? x.toString() : x), 2);

// Typed fields (dates, text) recalculate when the user leaves the field, or presses Enter, not on every keystroke.
export const onLeave = (fn) => ({
  // A date input can blur while its parts are still being typed; act only once focus has really moved on.
  onblur: (e) => {
    const el = e.target;
    setTimeout(() => { if (el.getRootNode().activeElement !== el) fn(el.value); });
  },
  onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); fn(e.target.value); } },
});
const rank = (order, f) => { const i = order.indexOf(f); return i < 0 ? 999 : i; };

// ---------- Engine: één keer laden, gedeeld door alle formulieren op de pagina ----------
let enginePromise;
export function loadEngine() {
  enginePromise ??= (async () => {
    // cache: 'no-cache' revalidates every spec, so the list and the files always belong together.
    const get = (path) => fetch(path, { cache: 'no-cache' }).then((r) => (r.ok ? r : Promise.reject(new Error(`${path}: HTTP ${r.status}`))));
    const [engine, files] = await Promise.all([Lemma(), get('/specs/index.json').then((r) => r.json())]);
    const sources = Object.fromEntries(await Promise.all(files.map(async (f) => [f, await (await get('/specs/' + f)).text()])));
    await engine.load(sources);
    return { engine, schema: engine.show(null, 'gezag') };
  })();
  return enginePromise;
}
export const errorText = (err) => (Array.isArray(err) ? err.map((x) => x.message ?? toJson(x)).join('\n') : String(err.message ?? err));

// ---------- Formulier + uitkomst ----------
// slots: { res, form, explain, questions, json?, resExtra? } zijn de elementen waarin gerenderd wordt;
// resExtra blijft rechtsboven in de uitkomst staan, ook als die opnieuw wordt getekend.
// peildatum() geeft 'jjjj-mm-dd' of null. onEdit(data) volgt elke wijziging door de gebruiker.
// opened: de groepen die open staan; geef een eigen Set mee om die over een herbouw te bewaren.
export function createGezag({ engine, schema, slots, peildatum = () => null, onEdit, opened = new Set() }) {
  let data = {};
  let uid = 0;
  const setRes = (cls, ...kids) => {
    slots.res.className = cls;
    slots.res.replaceChildren(...(slots.resExtra ? [slots.resExtra] : []), ...kids);
  };

  // Typed fields: recalculate only when the value really changed.
  function commit(key, value) {
    if (value !== (data[key] ?? '')) setValue(key, value);
  }

  function setValue(key, value) {
    if (value === '' || value === undefined || (Array.isArray(value) && value.length === 0)) delete data[key];
    else data[key] = value;
    onEdit?.(data);
    evaluate();
  }

  function renderForm() {
    const form = slots.form;
    form.replaceChildren();
    const props = schema.properties;
    const named = new Set(GROUPS.flatMap((g) => g.keys ?? []));
    const stray = Object.keys(props).filter((k) => !k.includes('.') && !named.has(k));
    for (const g of GROUPS) {
      let keys;
      if (g.prefix) {
        keys = Object.keys(props).filter((k) => k.startsWith(g.prefix + '.') && k.split('.').length === 2);
        keys.sort((a, b) => rank(PERSON_ORDER, fieldOf(a)) - rank(PERSON_ORDER, fieldOf(b)));
      } else {
        keys = g.keys.filter((k) => k in props);
        if (g === GROUPS[0]) keys.push(...stray);
      }
      if (!keys.length) continue;
      form.append(h('details', {
        class: 'grp', open: opened.has(g.key),
        ontoggle: (e) => { if (e.target.open) opened.add(g.key); else opened.delete(g.key); },
      },
        h('summary', {}, h('h2', { id: 'g-' + g.key }, g.title), h('p', {}, g.intro)),
        h('div', { class: 'fields' }, keys.map((k) => renderField(k, props[k]))),
      ));
    }
  }

  function renderField(key, p) {
    const id = 'f' + ++uid;
    const keyTag = h('code', { class: 'key', title: p.description ?? '' }, key);

    if (p.enum) {
      // No suggestion in the spec: start empty, so the engine is not given a choice nobody made.
      const cur = data[key] ?? p.default ?? '';
      return h('div', { class: 'f' },
        h('label', { class: 'lbl', for: id }, labelOf(key, p)),
        h('select', { id, onchange: (e) => setValue(key, e.target.value) },
          p.default === undefined ? h('option', { value: '', selected: cur === '' }, '— Kies —') : '',
          p.enum.map((o) => h('option', { value: o, selected: cur === o }, OPTION_LABELS[o] ?? o))),
        keyTag);
    }
    if (isBool(p) && p.default !== undefined) {
      return h('div', { class: 'f' },
        h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: data[key] === true, onchange: (e) => setValue(key, e.target.checked) }), h('span', {}, labelOf(key, p))),
        keyTag);
    }
    if (isBool(p)) {
      // No default in the spec: an empty answer differs from "nee", so offer it.
      const cur = key in data ? String(data[key]) : '';
      return h('div', { class: 'f' }, h('fieldset', {},
        h('legend', {}, labelOf(key, p)),
        h('div', { class: 'seg' }, [['true', 'Ja'], ['false', 'Nee'], ['', 'Onbekend']].map(([v, t]) => h('label', {},
          h('input', { type: 'radio', name: id, value: v, checked: cur === v, onchange: () => setValue(key, v === '' ? '' : v === 'true') }), t))),
        keyTag));
    }
    if (isDate(p)) {
      return h('div', { class: 'f' },
        h('label', { class: 'lbl', for: id }, labelOf(key, p)),
        h('input', { type: 'date', id, value: data[key] ?? '', ...onLeave((v) => commit(key, v)) }),
        keyTag);
    }
    return h('div', { class: 'f' },
      h('label', { class: 'lbl', for: id }, labelOf(key, p)),
      h('input', { id, value: data[key] ?? '', ...onLeave((v) => commit(key, v)) }),
      keyTag);
  }


  // ---------- Evaluate ----------
  function evaluate() {
    if (slots.json) slots.json.textContent = toJson(data);
    let r;
    try {
      r = engine.evaluate({ spec: 'gezag', data, effective: peildatum() }).results;
    } catch (err) {
      const msg = Array.isArray(err) ? err.map((x) => x.message ?? toJson(x)).join('\n') : (err.message ?? toJson(err));
      setRes('card res err', h('p', { class: 'res-kicker' }, 'Fout in de invoer'), h('p', {}, msg));
      slots.questions.replaceChildren();
      slots.explain.replaceChildren();
      return;
    }
    renderResult(r);
    renderQuestions(r);
    renderExplanation();
  }

  // ---------- Explanation (evaluate with explain: true) ----------
  // A rule node lists its causes: each unless condition Lemma checked, stated as a fact that
  // held (`ouders_zijn_gehuwd` false where the spec says `unless not ouders_zijn_gehuwd`). They are
  // shown as Lemma states them; which clause won is not inferred from them.
  function renderExplanation() {
    const box = slots.explain;
    let x;
    try {
      x = engine.evaluate({ spec: 'gezag', data, effective: peildatum(), rules: ['gezag'], explain: true }).results.gezag.explanation;
    } catch (err) {
      box.replaceChildren(h('p', { class: 'hint' }, 'Geen uitleg: ' + (Array.isArray(err) ? err.map((e) => e.message).join(' ') : err.message ?? err)));
      return;
    }
    if (!x) { box.replaceChildren(h('p', { class: 'hint' }, 'Lemma gaf geen uitleg voor deze invoer.')); return; }
    const rules = new Map((x.rules ?? []).map((r) => [r.id, r]));

    // The decision path: follow the rule while its value is nothing but a reference to the next rule.
    const steps = [x];
    const seen = new Set();
    for (let node = x; ;) {
      const kids = node.children ?? [];
      if (kids.length !== 1 || kids[0].type !== 'rule_ref' || seen.has(kids[0].id)) break;
      seen.add(kids[0].id);
      node = rules.get(kids[0].id);
      if (!node) break;
      steps.push(node);
    }
    box.replaceChildren(h('ol', { class: 'path' }, steps.map((node, i) => {
      const facts = (node.causes ?? []).map(factText);
      const last = i === steps.length - 1;
      return h('li', { class: last ? (isVeto(node) ? 'vetoed' : 'end') : '' },
        lazyDetails(
          [h('span', { class: 'step-name' }, h('code', { class: 'x' }, node.name)), last ? valueChip(node) : '',
            facts.length ? h('span', { class: 'why' }, 'want ', facts.slice(0, 2).flatMap((f, j) => [j ? '; ' : '', h('code', { class: 'x' }, f)]),
              facts.length > 2 ? ` en ${facts.length - 2} meer` : '') : ''],
          () => renderRule(node, rules, true)));
    })));
  }

  function renderResult(r) {
    const g = r.gezag;
    // The engine names the inputs it still needs; list them with their question instead of its English message.
    const missing = g.missing_data ?? [];
    if (missing.length) {
      setRes('card res veto',
        h('p', { class: 'res-kicker' }, 'Uitkomst'),
        h('p', { class: 'res-title' }, 'Nog niet te bepalen'),
        h('p', {}, 'Vul deze gegevens in:'),
        h('ul', {}, missing.map((k) => h('li', {}, labelOf(k, schema.properties[k]), ' ', h('code', { class: 'key' }, k)))),
      );
      return;
    }
    if (g.vetoed) {
      const na = /niet van toepassing/i.test(g.veto_reason ?? '');
      setRes('card res veto',
        h('p', { class: 'res-kicker' }, 'Uitkomst'),
        h('p', { class: 'res-title' }, na ? 'Niet van toepassing' : 'Gezag niet te bepalen'),
        h('p', {}, h('span', { class: 'mark' }, g.veto_reason ?? 'Geen reden opgegeven.')),
      );
      return;
    }
    const type = r.type_gezag.text;
    setRes('card res ok',
      h('p', { class: 'res-kicker' }, 'Uitkomst'),
      h('p', { class: 'res-title' }, TYPES[type] ?? type),
      h('ul', { class: 'holders' }, HOLDERS.map(([rule, name]) => {
        const yes = r[rule]?.boolean === true;
        return h('li', {}, h('span', { class: 'tick ' + (yes ? 'y' : 'n'), 'aria-hidden': 'true' }, yes ? '✓' : ''), h('span', {}, name + (yes ? ' heeft gezag' : ' heeft geen gezag')));
      })),
      r.toelichting.vetoed ? '' : h('p', { class: 'toel' }, h('span', { class: 'mark' }, r.toelichting.text)),
    );
  }

  function renderQuestions(r) {
    const items = [];
    const row = (nr, text, v) => h('li', {}, h('span', { class: 'nr' }, nr), h('span', {}, text), h('span', { class: 'a' }, v));
    for (const [nr, text, source, name] of QUESTIONS) {
      if (source === 'data') {
        const v = data[name];
        items.push(row(nr, text, v === undefined ? 'Onbekend' : v ? 'Ja' : 'Nee'));
        continue;
      }
      // A rule the engine could not answer (missing data, or a veto) is not a question for this child.
      const a = r[name];
      if (!a || a.vetoed || a.boolean === undefined) continue;
      items.push(row(nr, text, a.boolean ? 'Ja' : 'Nee'));
    }
    slots.questions.replaceChildren(...items);
  }


  // De uitleg van Lemma als platte tekst: de uitkomst, en per stap van het beslispad alle voorwaarden.
  // Bedoeld als context voor een taalmodel ("Leg uit").
  function explainText() {
    const lines = [];
    const { results } = engine.evaluate({ spec: 'gezag', data, effective: peildatum() });
    const g = results.gezag;
    if (g.vetoed) lines.push('Uitkomst: gezag niet te bepalen (veto). Reden: ' + (g.veto_reason ?? 'geen reden opgegeven'));
    else {
      lines.push('Uitkomst: ' + (TYPES[results.type_gezag.text] ?? results.type_gezag.text));
      for (const [rule, name] of HOLDERS) lines.push(`- ${name}: ${results[rule]?.boolean === true ? 'heeft gezag' : 'heeft geen gezag'}`);
      if (!results.toelichting.vetoed) lines.push('Toelichting: ' + results.toelichting.text);
    }
    lines.push('', 'Peildatum: ' + (peildatum() ?? 'vandaag'), '', 'Beslispad van de regel gezag:');
    const x = engine.evaluate({ spec: 'gezag', data, effective: peildatum(), rules: ['gezag'], explain: true }).results.gezag.explanation;
    if (!x) return lines.join('\n');
    const rules = new Map((x.rules ?? []).map((r) => [r.id, r]));
    const seen = new Set();
    for (let node = x, i = 1; node; i++) {
      const value = isVeto(node) ? 'veto' + (node.veto_reason || node.message ? ': ' + (node.veto_reason ?? node.message) : '') : node.result !== undefined ? String(node.result) : '';
      lines.push(`${i}. ${node.name}${value ? ' = ' + value : ''}`);
      for (const c of node.causes ?? []) lines.push('   want ' + factText(c));
      const kids = node.children ?? [];
      if (kids.length !== 1 || kids[0].type !== 'rule_ref' || seen.has(kids[0].id)) break;
      seen.add(kids[0].id);
      node = rules.get(kids[0].id);
    }
    return lines.join('\n');
  }

  return {
    explainText,
    setData(d) { data = structuredClone(d ?? {}); renderForm(); evaluate(); },
    get data() { return data; },
    evaluate,
  };
}

const isVeto = (n) => n.vetoed || n.veto_reason !== undefined || n.type === 'veto';
const factText = (c) => (c.value === 'true' ? c.condition : c.value === 'false' ? 'niet: ' + c.condition : c.condition + ' = ' + c.value);
function valueChip(n) {
  if (n.type === 'veto') return h('span', { class: 'val v' }, 'veto' + (n.message ? ': ' + n.message : ''));
  if (isVeto(n)) return h('span', { class: 'val v' }, 'veto' + (n.veto_reason ? ': ' + n.veto_reason : ''));
  if (n.result === undefined) return '';
  const r = String(n.result);
  return h('span', { class: 'val' + (r === 'true' ? ' t' : r === 'false' ? ' f' : '') }, r === 'true' ? 'waar' : r === 'false' ? 'onwaar' : r);
}
// <details> whose body is built on first open: the full tree has hundreds of nodes.
function lazyDetails(summary, build, attrs = {}) {
  const d = h('details', attrs, h('summary', {}, summary));
  d.addEventListener('toggle', () => { if (d.open && !d.dataset.built) { d.dataset.built = '1'; d.append(build()); } });
  return d;
}

function renderRule(rule, rules, skipHeader) {
  const out = h('div', { class: 'nodes' });
  if (!skipHeader) out.append(h('div', {}, h('span', { class: 'kind' }, 'waarde'), h('code', { class: 'x' }, rule.body)));
  else out.append(h('div', {}, h('span', { class: 'kind' }, 'waarde'), h('code', { class: 'x' }, rule.body), valueChip(rule)));
  const causes = rule.causes ?? [];
  if (causes.length) {
    out.append(h('div', { class: 'sub' }, 'Gecontroleerde voorwaarden (unless)'));
    for (const c of causes) {
      const cls = 'cause';
      const head = [h('code', { class: 'x' }, c.condition), valueChip({ result: c.value })];
      out.append(c.children?.length
        ? lazyDetails(head, () => renderNodes(c.children, rules), { class: cls })
        : h('div', { class: cls + ' leaf' }, head));
    }
  }
  if (rule.children?.length) {
    out.append(h('div', { class: 'sub' }, 'Berekening'));
    out.append(...rule.children.map((n) => renderNode(n, rules)));
  }
  return out;
}

function renderNodes(nodes, rules) {
  return h('div', { class: 'nodes' }, nodes.map((n) => renderNode(n, rules)));
}

function renderNode(n, rules) {
  const leaf = (...kids) => h('div', { class: 'leaf' }, ...kids);
  switch (n.type) {
    case 'rule_ref': {
      const rule = rules.get(n.id);
      const head = [h('span', { class: 'kind' }, 'regel'), h('code', { class: 'x' }, n.name), valueChip(n)];
      return rule ? lazyDetails(head, () => renderRule(rule, rules)) : leaf(...head);
    }
    case 'data':
      return leaf(h('span', { class: 'kind' }, 'gegeven'), h('code', { class: 'x' }, n.name), valueChip(n));
    case 'data_unused':
      return leaf(h('span', { class: 'kind unused' }, 'gegeven'), h('code', { class: 'x unused' }, n.name), h('span', { class: 'kind unused' }, ' niet nodig'));
    case 'veto':
      return leaf(valueChip(n));
    case 'filter': {
      const head = [h('span', { class: 'kind' }, 'filter'), h('code', { class: 'x' }, n.condition), h('span', { class: 'val' }, n.matched + ' van ' + n.total)];
      return n.children?.length ? lazyDetails(head, () => renderNodes(n.children, rules)) : leaf(...head);
    }
    case 'row': {
      const kids = [...(n.key ?? []), ...(n.fields ?? [])];
      const head = [h('span', { class: 'kind' }, 'rij'), h('code', { class: 'x' }, String(n.number))];
      return kids.length ? lazyDetails(head, () => renderNodes(kids, rules)) : leaf(...head);
    }
    case 'conversion':
    case 'list_command':
    case 'compose':
    default: {
      const head = [h('code', { class: 'x' }, n.expression ?? n.name ?? n.type), valueChip(n)];
      const ops = n.operands ?? n.children ?? [];
      const extra = n.type === 'conversion' ? (n.steps ?? []).map((st) => leaf(h('span', { class: 'kind' }, st.role), st.text)) : [];
      return ops.length || extra.length
        ? lazyDetails(head, () => h('div', { class: 'nodes' }, ...extra, ...ops.map((o) => renderNode(o, rules))))
        : leaf(...head);
    }
  }
}


// ---------- <gezag-rekenregel>: alles onder elkaar, voor een kolom in een andere pagina ----------
// .data: de invoer (bijvoorbeeld uit een zaak). .presets met loadPreset(i) laden de invoer van een zaak.
// Met het attribuut `tools` komt de JSON-invoer erbij, en staan de groepen van het formulier los in de pagina.
// Wat de gebruiker invult en openklapt, blijft per key-attribuut bewaard, ook als de pagina het element opnieuw maakt.
const STATE = new Map();
class GezagRekenregel extends HTMLElement {
  #data = null;
  #presets = [];
  #ctl;
  #state;

  set data(d) { this.#data = d ?? {}; this.#ctl?.setData(this.#state.data ?? this.#data); }
  get data() { return this.#ctl?.data ?? this.#data; }
  // Context voor "Leg uit": de uitleg van Lemma als tekst en de invoer voor de engine als JSON. Null zolang de engine laadt.
  context() {
    if (!this.#ctl) return null;
    return { uitleg: this.#ctl.explainText(), invoer: toJson(this.#ctl.data) };
  }
  set presets(list) { this.#presets = list ?? []; }
  // Laad de invoer van zaak i uit .presets, ook als de engine nog laadt. Vervangt wat de gebruiker had ingevuld.
  loadPreset(i) {
    this.#state ??= this.#stateFor();
    this.#state.data = structuredClone(this.#presets[i]?.[1] ?? {});
    this.#ctl?.setData(this.#state.data);
  }

  #stateFor() {
    const key = this.getAttribute('key') ?? '';
    if (!STATE.has(key)) STATE.set(key, { secties: new Set(), groepen: new Set(), data: null });
    return STATE.get(key);
  }
  connectedCallback() {
    if (this.shadowRoot) return;
    const tools = this.hasAttribute('tools');
    const state = (this.#state ??= this.#stateFor());
    const root = this.attachShadow({ mode: 'open' });
    const fold = (id, title, ...body) => h('details', {
      class: 'card fold', open: state.secties.has(id),
      ontoggle: (e) => { e.target.open ? state.secties.add(id) : state.secties.delete(id); },
    }, h('summary', {}, h('h2', {}, title)), ...body);
    const res = h('div', { class: 'card res', 'aria-live': 'polite' }, h('p', { class: 'status' }, 'Rekenregel laden…'));
    const form = h('form', { autocomplete: 'off', onsubmit: (e) => e.preventDefault() });
    const explain = h('div', { class: 'tree' });
    const questions = h('ol', { class: 'q' });
    const json = tools ? h('pre') : null;

    root.append(
      h('link', { rel: 'stylesheet', href: '/gezag-rekenregel.css' }),
      h('div', { class: 'stack' + (tools ? ' tools' : '') },
        res,
        tools ? form : fold('invoer', 'Gegevens voor de berekening',
          h('p', { class: 'hint', style: 'margin:0 0 10px' }, 'Uit de BRP. Pas een gegeven aan om te zien wat de rekenregel dan zegt. Dat verandert niets in de BRP of in de zaak.'),
          form),
        fold('uitleg', 'Uitleg van Lemma',
          h('p', { class: 'hint', style: 'margin:0 0 10px' }, 'Hoe de regel ', h('code', {}, 'gezag'), ' tot deze uitkomst kwam. Klap een stap open voor de voorwaarden en gegevens die Lemma gebruikte.'),
          explain),
        fold('vragen', 'Vragen uit het hoofdstroomschema',
          questions,
          h('p', { class: 'hint' }, 'Alleen de vragen die voor dit kind gesteld worden. Volgens hoofdstroomschema v2.2.1 van RvIG.')),
        tools ? fold('json', 'Invoer voor de engine (JSON)', json) : '',
      ));

    loadEngine().then(({ engine, schema }) => {
      if (!this.isConnected) return;
      this.#ctl = createGezag({
        engine, schema, slots: { res, form, explain, questions, json, resExtra: h('slot', { name: 'actions', class: 'res-actions' }) }, opened: state.groepen,
        onEdit: (d) => {
          state.data = structuredClone(d);
          this.dispatchEvent(new CustomEvent('gezag-edit', { detail: structuredClone(d), bubbles: true }));
        },
      });
      this.#ctl.setData(state.data ?? this.#data ?? {});
    }).catch((err) => {
      res.className = 'card res err';
      res.replaceChildren(h('p', { class: 'res-kicker' }, 'Laden mislukt'), h('p', {}, errorText(err)));
    });
  }
}
if (!customElements.get('gezag-rekenregel')) customElements.define('gezag-rekenregel', GezagRekenregel);
