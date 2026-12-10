// Adapter for controle B, specific to the gezag algorithm: reads RvIG's test cases
// (data/rvig-gezag/scenarios.json) and, for each case, tries to answer the family
// questions of uitleg/gezag.yaml the way that family would, and names the outcome the
// case expects in the outcome ids of the translation file.
//
// A case falls outside the questions when one of its facts has no question (adoption,
// RNI, a changed or corrected record, data under investigation, ...) or when a fact
// cannot be read with confidence. The reason is kept, so a person can check the split.
//
// This is a second translation, written by Claude: it reads the Gherkin sentences, which
// are text. Its assumptions are listed per case under `aannames`.

const fs = require('fs');
const path = require('path');

const SCENARIOS = path.join(__dirname, '..', '..', '..', '..', '..', 'data', 'rvig-gezag', 'scenarios.json');
const TODAY = new Date(Date.UTC(2026, 11, 9));
const Y2023 = '2023-01-01';

class Outside extends Error {}
const outside = reason => { throw new Outside(reason); };

function iso(d) { return d.toISOString().slice(0, 10); }
function yearsAgo(n, base = TODAY) { const d = new Date(base); d.setUTCFullYear(d.getUTCFullYear() - n); return iso(d); }

// Dates as RvIG writes them: 29-11-2022, 20221129, "gisteren - 17 jaar", "dit jaar - 5 jaar".
function date(s) {
  s = String(s).trim();
  let m;
  if ((m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/))) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  if ((m = s.match(/^(\d{4})(\d{2})(\d{2})$/))) {
    if (m[2] === '00' || m[3] === '00') outside(`onvolledige datum ${s}`);
    return `${m[1]}-${m[2]}-${m[3]}`;
  }
  if ((m = s.match(/^(vandaag|gisteren|morgen|deze maand|vorige maand|volgende maand|dit jaar|vorig jaar)(?:\s*([-+])\s*(\d+) jaar)?$/))) {
    const d = new Date(TODAY);
    if (m[1] === 'gisteren') d.setUTCDate(d.getUTCDate() - 1);
    if (m[1] === 'morgen') d.setUTCDate(d.getUTCDate() + 1);
    if (m[1] === 'vorige maand') d.setUTCMonth(d.getUTCMonth() - 1);
    if (m[1] === 'volgende maand') d.setUTCMonth(d.getUTCMonth() + 1);
    if (m[1] === 'vorig jaar') d.setUTCFullYear(d.getUTCFullYear() - 1);
    if (m[3]) d.setUTCFullYear(d.getUTCFullYear() + (m[2] === '-' ? -1 : 1) * Number(m[3]));
    return iso(d);
  }
  outside(`datum niet te lezen: ${s}`);
}

function cell(row, prefix) {
  const k = Object.keys(row).find(c => c.startsWith(prefix));
  return k === undefined ? undefined : row[k];
}

// RvIG writes some tables as rows of {naam, waarde}: turn those into one row.
function normTable(table) {
  if (!table || !table.length) return table;
  if (table.every(r => Object.keys(r).length === 2 && 'naam' in r && 'waarde' in r)) {
    return [Object.fromEntries(table.map(r => [r.naam, r.waarde]))];
  }
  return table;
}

function checkTable(table) {
  for (const row of table || []) {
    for (const k of Object.keys(row)) if (/onderzoek/.test(k) && row[k]) outside('gegevens in onderzoek');
  }
}

// Read one case into facts about persons, parents, marriages and a court decision.
function read(sc) {
  const P = new Map();
  const person = n => { if (!P.has(n)) P.set(n, { name: n }); return P.get(n); };
  const parents = []; // {name, n, start, via}
  const marriages = []; // {a, b, start, end}
  let uitspraak = null; // {indicatie, start}
  const aannames = [];

  const addParent = (name, n, start, via) => {
    const old = parents.find(p => p.name === name);
    if (old) { if (n && !old.n) old.n = n; if (start && !old.start) old.start = start; return; }
    parents.push({ name, n: n ? Number(n) : null, start, via });
    person(name);
  };
  const marriage = (a, b) => {
    let m = marriages.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
    if (!m) { m = { a, b, start: null, end: null }; marriages.push(m); }
    return m;
  };

  for (const g of sc.given) {
    const t = g.text.trim();
    const s = g.subject ? person(g.subject) : null;
    const table = normTable(g.table);
    const row = (table && table[0]) || {};
    let m;
    const q = "'([^']+)'";
    const D = '(\\d{1,2}-\\d{1,2}-\\d{4})';
    const R = re => t.match(new RegExp('^' + re + '$'));

    if ((m = R(`de persoon ${q} met burgerservicenummer ${q}`)) || (m = R(`de persoon ${q}`)) || (m = R(`persoon ${q}`))) { person(m[1]); continue; }
    if ((m = R(`de persoon ${q} zonder burgerservicenummer`))) { person(m[1]).zonderBsn = true; continue; }
    if ((m = R(`de minderjarige persoon ${q} met twee gehuwde ouders ${q} en ${q}`))) {
      Object.assign(person(m[1]), { minor: true });
      addParent(m[2], 1, null, 'kort'); addParent(m[3], 2, null, 'kort');
      marriage(m[2], m[3]); aannames.push('Bij "twee gehuwde ouders" is de eerstgenoemde de moeder en zijn de ouders voor de geboorte getrouwd.');
      continue;
    }
    if ((m = R(`de minderjarige persoon ${q} met twee ouders ${q} en ${q} die ten tijde van de geboorte van de minderjarige niet met elkaar gehuwd waren`))) {
      Object.assign(person(m[1]), { minor: true });
      addParent(m[2], 1, null, 'kort'); addParent(m[3], 2, null, 'kort-erkend');
      continue;
    }
    if ((m = R(`de minderjarige persoon ${q} met één ouder ${q} die gehuwd is met ${q}`))) {
      Object.assign(person(m[1]), { minor: true }); addParent(m[2], 1, null, 'kort'); person(m[3]); marriage(m[2], m[3]);
      aannames.push('Bij "één ouder die gehuwd is met" was dat huwelijk er al bij de geboorte.');
      continue;
    }
    if ((m = R(`de minderjarige persoon ${q} met één ouder ${q}`))) { Object.assign(person(m[1]), { minor: true }); addParent(m[2], 1, null, 'kort'); continue; }

    if (s) {
      if (t === 'is meerderjarig' || t === 'is meerderjarig, niet overleden en staat niet onder curatele') { s.adult = true; continue; }
      if (t === 'is minderjarig') { s.minor = true; continue; }
      if (t === 'is ingeschreven in de BRP' || t === 'is ingeschreven in een Nederlandse gemeente') { s.ingeschreven = true; continue; }
      if (t === 'is ingeschreven in de RNI') { s.rni = true; continue; }
      if (t === 'is in Nederland geboren' || t === 'is geboren in Nederland') { s.abroad = false; continue; }
      if ((m = R('is geboren in (.+)'))) { s.abroad = true; continue; }
      if (t === 'is niet geëmigreerd geweest') { s.emigrated = false; continue; }
      if (t === 'is geëmigreerd geweest' || R(`is op ${D} geïmmigreerd`)) { s.emigrated = true; continue; }
      if (t === 'is een vrouw') { s.gender = 'V'; continue; }
      if (t === 'is een man') { s.gender = 'M'; continue; }
      if ((m = R(`is geboren op ${D}`))) { s.born = date(m[1]); continue; }
      if ((m = R('is (\\d+) jaar geleden geboren'))) { s.born = yearsAgo(Number(m[1])); continue; }
      if (t === 'is overleden') { s.dead = true; continue; }
      if (t === 'staat onder curatele') { s.curatele = true; continue; }
      if (t === 'heeft de volgende gegevens') {
        for (const r of table) {
          const keys = Object.keys(r);
          if (keys.length === 1 && keys[0].startsWith('geboortedatum')) s.born = date(r[keys[0]]);
          else outside('zin niet vertaald: heeft de volgende gegevens (' + keys.join(', ') + ')');
        }
        continue;
      }
      if ((m = R(`heeft ${q} als ouder (\\d)( met de volgende gegevens)?`))) {
        checkTable(table);
        const start = cell(row, 'datum ingang familierechtelijke betrekking');
        const gender = cell(row, 'geslachtsaanduiding');
        if (gender) person(m[1]).gender = gender;
        addParent(m[1], m[2], start ? date(start) : null, 'ouder');
        continue;
      }
      if ((m = R(`heeft ${q} als ouder( vanaf de geboortedatum)?`))) { addParent(m[1], null, null, 'ouder-geboorte'); continue; }
      if ((m = R(`heeft ${q} en ${q} als ouders( vanaf de geboortedatum)?`))) { addParent(m[1], 1, null, 'ouder-geboorte'); addParent(m[2], 2, null, 'ouder-geboorte'); continue; }
      if ((m = R(`is erkend door ${q} als ouder (\\d) met erkenning bij geboorteaangifte`))) { addParent(m[1], m[2], 'geboorte', 'erkenning'); continue; }
      if ((m = R(`is erkend door ${q} als ouder (\\d) met erkenning (?:na geboorteaangifte|bij notariële akte) op ${D}`))) { addParent(m[1], m[2], date(m[3]), 'erkenning'); continue; }
      if (R(`is erkend door ${q} als ouder (\\d) met gerechtelijke vaststelling ouderschap op ${D}`)) outside('gerechtelijke vaststelling van het ouderschap');
      if (/geadopteerd|adoptie/.test(t)) outside('adoptie');
      if (/gewijzigd|gecorrigeerd/.test(t)) outside('gegevens later gewijzigd of gecorrigeerd');
      outside('zin niet vertaald: ' + t.replace(/'[^']*'/g, 'X'));
    }

    if ((m = R(`${q} is geboren op ${D}`))) { person(m[1]).born = date(m[2]); continue; }
    if ((m = R(`${q} is (\\d+) jaar geleden geboren`))) { person(m[1]).born = yearsAgo(Number(m[2])); continue; }
    if ((m = R(`${q} is gisteren geboren`))) { person(m[1]).born = date('gisteren'); continue; }
    if ((m = R(`${q} is minderjarig`))) { person(m[1]).minor = true; continue; }
    if ((m = R(`${q} is overleden`))) { person(m[1]).dead = true; continue; }
    if ((m = R(`${q} staat onder curatele`))) { person(m[1]).curatele = true; continue; }
    if ((m = R(`${q} is (\\d+) jaar geleden geëmigreerd naar .+`))) { person(m[1]).emigrated = true; continue; }
    if ((m = R(`${q} is erkend door ${q}(?: na geboorteaangifte)? op ${D}`))) { addParent(m[2], null, date(m[3]), 'erkenning'); continue; }

    if ((m = R(`${q} en ${q} zijn met elkaar gehuwd( met de volgende gegevens)?`))) {
      checkTable(table);
      const st = cell(row, 'datum huwelijkssluiting'); const en = cell(row, 'datum ontbinding');
      const x = marriage(m[1], m[2]); if (st) x.start = date(st); if (en) x.end = date(en);
      continue;
    }
    if ((m = R(`${q} en ${q} zijn (\\d+) jaar geleden (?:gehuwd|een geregistreerd partnerschap aangegaan)`))) { marriage(m[1], m[2]).start = yearsAgo(Number(m[3])); continue; }
    if ((m = R(`${q} en ${q} zijn (?:gehuwd|een geregistreerd partnerschap aangegaan) op ${D}`))) { marriage(m[1], m[2]).start = date(m[3]); continue; }
    if ((m = R(`${q} en ${q} zijn gescheiden met de volgende gegevens`))) {
      checkTable(table);
      const en = cell(row, 'datum ontbinding'); marriage(m[1], m[2]).end = en ? date(en) : 'onbekend';
      continue;
    }
    if ((m = R(`${q} en ${q} zijn (\\d+) jaar geleden gescheiden`))) { marriage(m[1], m[2]).end = yearsAgo(Number(m[3])); continue; }
    if ((m = R(`het geregistreerd partnerschap van ${q} en ${q} is (\\d+) jaar geleden ontbonden`))) { marriage(m[1], m[2]).end = yearsAgo(Number(m[3])); continue; }

    if ((m = R(`voor ${q} is een gerechtelijke uitspraak over het gezag gedaan met de volgende gegevens`))) {
      checkTable(table);
      const st = cell(row, 'ingangsdatum geldigheid');
      const ind = cell(row, 'indicatie gezag');
      if (ind === undefined) outside('uitspraak zonder indicatie gezag');
      uitspraak = { indicatie: String(ind), start: st ? date(st) : null };
      continue;
    }
    if ((m = R('(?:(\\d+) jaar geleden )?(?:is )?in een gerechtelijke uitspraak (?:is )?het gezag toegewezen aan (.+)'))) {
      const start = m[1] ? yearsAgo(Number(m[1])) : null;
      const who = m[2];
      if (who === 'beide ouders') uitspraak = { indicatie: '12', start };
      else if (who === 'een voogdijinstelling') uitspraak = { indicatie: 'D', start };
      else if ((m = who.match(new RegExp(`^${q} en een derde$`)))) uitspraak = { naam: m[1], derde: true, start };
      else if ((m = who.match(new RegExp(`^${q}$`)))) uitspraak = { naam: m[1], start };
      else outside('zin niet vertaald: uitspraak aan ' + who);
      continue;
    }
    if (R('in een gerechtelijke uitspraak is een (?:voogdijinstelling|derde) tot voogd benoemd')) { uitspraak = { indicatie: 'D', start: null }; continue; }

    if (/geadopteerd|adoptie/.test(t)) outside('adoptie');
    if (/gewijzigd|gecorrigeerd/.test(t)) outside('gegevens later gewijzigd of gecorrigeerd');
    if (/opgeschort/.test(t)) outside('persoonslijst opgeschort');
    if (/nietig/.test(t)) outside('huwelijk nietig verklaard');
    outside('zin niet vertaald: ' + t.replace(/'[^']*'/g, 'X').replace(/\d+/g, 'N'));
  }
  return { P, parents, marriages, uitspraak, aannames };
}

// Answer the family questions from the facts.
function answer(sc, f) {
  const { P, marriages, uitspraak, aannames } = f;
  const child = P.get(sc.when.person);
  if (!child) outside('kind niet gevonden');
  if (child.dead) outside('het kind is overleden');
  if (child.adult) outside('het kind is meerderjarig');
  if (child.zonderBsn) outside('het kind heeft geen burgerservicenummer');
  const B = child.born || null;
  const a = {};

  a.woont = child.rni ? 'nee' : 'ja';

  const parents = [...f.parents].sort((x, y) => (x.n || 9) - (y.n || 9));
  if (parents.length === 0) outside('geen ouders bekend');
  if (parents.length > 2) outside('meer dan twee ouders');
  for (const p of parents) {
    const pp = P.get(p.name);
    if (pp.minor) outside('een ouder is minderjarig');
    if (pp.rni) outside('een ouder staat in de RNI');
    if (pp.zonderBsn) outside('een ouder staat niet in de BRP');
  }

  // Who is the mother?
  let mother, father = null;
  if (parents.length === 1) {
    mother = parents[0];
    if (P.get(mother.name).gender === 'M') outside('de enige ouder is een man');
  } else {
    const g = parents.map(p => P.get(p.name).gender);
    if (g[0] && g[0] === g[1]) outside('twee ouders van hetzelfde geslacht');
    if (g[0] === 'V' || g[1] === 'M') [mother, father] = parents;
    else if (g[1] === 'V' || g[0] === 'M') [father, mother] = parents;
    else { [mother, father] = parents; aannames.push('Geslacht van de ouders niet gegeven: ouder 1 is als moeder genomen.'); }
  }
  const role = name => (name === mother.name ? 'moeder' : father && name === father.name ? 'vader' : null);
  a.ouders = father ? 'twee' : 'moeder';

  // Marriages.
  let partnerName = null;
  const between = father && marriages.find(m => [m.a, m.b].includes(mother.name) && [m.a, m.b].includes(father.name));
  for (const m of marriages) {
    if (m === between) continue;
    const ours = [m.a, m.b].filter(n => role(n));
    if (ours.length === 0) continue;
    if (father) outside('een ouder is getrouwd met iemand anders');
    if (ours[0] !== mother.name) outside('huwelijk van een andere ouder');
    const other = m.a === mother.name ? m.b : m.a;
    if (m.start && B && m.start > B) outside('de ouder trouwde na de geboorte met een ander');
    if (m.end && B && m.end !== 'onbekend' && m.end <= B) continue;
    partnerName = other;
  }
  if (father) {
    if (!between) a.getrouwd = 'nooit';
    else if (between.end) {
      if (between.end === 'onbekend') outside('datum scheiding onbekend');
      if (B && between.end <= B) outside('de ouders scheidden voor de geboorte');
      if (!B) aannames.push('Geboortedatum onbekend: aangenomen dat de ouders na de geboorte scheidden.');
      a.getrouwd = 'vroeger';
    } else a.getrouwd = 'nu';
  } else {
    a.partner = partnerName ? 'ja' : 'nee';
  }

  // Court decision.
  a.rechter = 'nee';
  if (uitspraak) {
    let who;
    if (uitspraak.naam) {
      const r = role(uitspraak.naam);
      if (!r) outside('uitspraak aan iemand die geen ouder is');
      who = uitspraak.derde ? r + '_derde' : r;
    } else {
      const byN = n => { const p = parents.find(x => x.n === n) || parents[n - 1]; return p && role(p.name); };
      const map = { '1': byN(1), '2': byN(2), '12': 'beiden', 'D': 'voogd', '1D': byN(1) + '_derde', '2D': byN(2) + '_derde' };
      who = map[uitspraak.indicatie];
      if (!who) outside(`indicatie gezag ${uitspraak.indicatie}`);
      if (/undefined/.test(who)) {
        // indicatie names an ouder that is not on the child's record
        outside('uitspraak aan een ouder die niet op de persoonslijst staat');
      }
    }
    if (who === 'vader_derde') outside('uitspraak aan de vader en een derde (geen vraag)');
    if (who === 'vader' && !father) outside('uitspraak aan een vader die niet geregistreerd is');
    a.rechter = who;
    if (between && uitspraak.start && between.start && between.start > uitspraak.start) outside('ouders trouwden na de uitspraak');
  }

  // Recognition: only asked for two parents who never married, without a court decision.
  if (father && a.getrouwd === 'nooit' && a.rechter === 'nee') {
    let s = father.start;
    if (s === 'geboorte' || (!s && father.via === 'ouder-geboorte')) s = B;
    if (!s) outside('datum van de erkenning onbekend');
    if (s >= Y2023 || (B && B >= Y2023)) a.erkend = 'vanaf2023';
    else { a.erkend = 'voor2023'; if (!B) aannames.push('Geboortedatum onbekend: aangenomen voor 2023.'); }
  }

  a.geboren = child.abroad ? 'ja' : 'nee';
  a.gewoond = child.emigrated ? 'ja' : 'nee';

  const flag = k => parents.filter(p => P.get(p.name)[k]).map(p => role(p.name));
  const pick = list => (list.length === 2 ? 'beiden' : list[0] || 'nee');
  a.curatele = pick(flag('curatele'));
  a.overleden = pick(flag('dead'));
  if (partnerName && (P.get(partnerName).curatele || P.get(partnerName).dead || P.get(partnerName).minor)) outside('de partner kan geen gezag hebben');

  return { antwoorden: a, rol: { moeder: mother.name, vader: father && father.name, partner: partnerName } };
}

// The outcome the case expects, as an outcome id of the translation file.
function expected(sc, rol) {
  const outs = sc.outcomes.filter(o => o.about === sc.when.person);
  if (outs.length !== 1) outside('meer dan één verwachte uitkomst');
  const o = outs[0];
  if (o.under_investigation) outside('verwacht "gezag in onderzoek"');
  const r = n => (n === rol.moeder ? 'moeder' : n === rol.vader ? 'vader' : null);
  switch (o.type) {
    case 'gezamenlijk_ouderlijk_gezag': return 'gezamenlijk';
    case 'eenhoofdig_ouderlijk_gezag': {
      const x = r(o.parents[0]); if (!x) outside('verwachte ouder onbekend'); return 'eenhoofdig_' + x;
    }
    case 'gezamenlijk_gezag': {
      const x = r(o.parents[0]); if (!x) outside('verwachte ouder onbekend');
      return x + (rol.partner && o.third_parties.includes(rol.partner) ? '_en_partner' : '_en_derde');
    }
    case 'voogdij': return rol.partner && o.third_parties.includes(rol.partner) ? 'voogdij_partner' : 'voogdij';
    case 'tijdelijk_geen_gezag': return 'tijdelijk_geen_gezag';
    case 'niet_te_bepalen': return 'niet_te_bepalen';
    default: outside('verwachte uitkomst ' + o.type);
  }
}

function cases() {
  const data = JSON.parse(fs.readFileSync(SCENARIOS, 'utf8'));
  return {
    bron: { bestand: 'data/rvig-gezag/scenarios.json', commit: data.source.commit, totaal: data.scenarios.length, onbruikbaar: 'zijn door RvIG gemarkeerd als skip-verify of to-do' },
    gevallen: data.scenarios.map(sc => {
      const base = { id: sc.id, titel: sc.title, tags: sc.tags };
      if ((sc.tags || []).some(t => t === 'skip-verify' || t === 'to-do')) return Object.assign(base, { bruikbaar: false, buiten: 'tag ' + sc.tags.join(', ') });
      base.bruikbaar = true;
      try {
        if (sc.perspective !== 'minderjarige') outside('vraagt naar de kinderen van een volwassene');
        const f = read(sc);
        const { antwoorden, rol } = answer(sc, f);
        return Object.assign(base, { antwoorden, verwacht: expected(sc, rol), aannames: f.aannames });
      } catch (e) {
        if (e instanceof Outside) return Object.assign(base, { buiten: e.message });
        throw e;
      }
    }),
  };
}

module.exports = { cases };
