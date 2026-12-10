// Generic engine for a translation file (vertaalbestand): turns a resident's answers
// into the inputs of a Lemma spec, reads the spec's results back as an approved
// plain-language outcome, and lists the route. It knows nothing about any particular
// algorithm: everything specific lives in the translation file (uitleg/<id>.yaml,
// built to uitleg/<id>.js by bouw.py).
//
// Used by the page (register.js) and by the scripts (precompute.cjs, controle-b.cjs).

(function (root) {
  'use strict';

  function create(T) {
    const byId = Object.fromEntries(T.vragen.map(q => [q.id, q]));
    const ORDER = T.vragen.map(q => q.id);
    const DEFAULTS = Object.fromEntries(T.vragen.map(q => [q.id, q.standaard]));

    // A condition is a map question -> answer (or list of answers). It holds when every
    // named question is relevant and has one of the listed answers.
    function holds(cond, a, rel) {
      return Object.entries(cond).every(([k, v]) =>
        rel.has(k) && (Array.isArray(v) ? v : [v]).includes(a[k]));
    }

    // A list of conditions holds when any of them holds.
    function anyHolds(cond, a, rel) {
      return (Array.isArray(cond) ? cond : [cond]).some(c => holds(c, a, rel));
    }

    function shown(item, a, rel) {
      if (item.toon_als && !anyHolds(item.toon_als, a, rel)) return false;
      if (item.verberg_als && anyHolds(item.verberg_als, a, rel)) return false;
      return true;
    }

    // Walk the questions in order. A question is asked when its condition holds on the
    // answers before it; an answer that is not possible falls back to the default (or
    // the first possible answer), so later questions see the corrected answer.
    function walk(answers) {
      const a = Object.assign({}, DEFAULTS, answers);
      const rel = new Set();
      const out = {};
      const options = {};
      for (const q of T.vragen) {
        if (!shown(q, a, rel)) continue;
        rel.add(q.id);
        const vis = q.antwoorden.filter(o => shown(o, a, rel)).map(o => o.id);
        let v = a[q.id];
        if (!vis.includes(v)) v = vis.includes(DEFAULTS[q.id]) ? DEFAULTS[q.id] : vis[0];
        a[q.id] = v;
        out[q.id] = v;
        options[q.id] = vis;
      }
      return { out, options };
    }

    // The questions the resident has to answer, given the answers so far, in order.
    function relevant(answers) { return Object.keys(walk(answers).out); }

    function visibleOptions(qid, answers) { return walk(answers).options[qid] || []; }

    // Keep only the answers that matter, in a fixed order.
    function normalise(answers) { return walk(answers).out; }

    function key(answers) {
      const n = normalise(answers);
      return Object.keys(n).map(k => k + '=' + n[k]).join('&');
    }

    function option(qid, aid) {
      return byId[qid].antwoorden.find(o => o.id === aid);
    }

    // Fixed values first, then the inputs of every relevant answer.
    function toLemma(answers) {
      const data = {};
      for (const f of T.vaste_waarden) data[f.veld] = f.waarde;
      const n = normalise(answers);
      for (const [k, v] of Object.entries(n)) Object.assign(data, option(k, v).invoer || {});
      return data;
    }

    // Read the results of the spec as one of the outcomes of the translation file.
    // `results` maps rule name -> {result} or {vetoed, veto_reason}. First match wins.
    function outcome(results) {
      for (const u of T.uitkomsten) {
        const c = u.als;
        const r = results && results[c.regel];
        if (!r) continue;
        if (c.veto !== undefined || c.veto_bevat !== undefined) {
          if (!r.vetoed) continue;
          if (c.veto_bevat && !String(r.veto_reason || '').toLowerCase().includes(c.veto_bevat.toLowerCase())) continue;
          return Object.assign({}, u, { reden: r.veto_reason });
        }
        if (r.vetoed) continue;
        const val = String(r.result);
        if (c.is !== undefined && !(Array.isArray(c.is) ? c.is : [c.is]).includes(val)) continue;
        if (c.begint_met !== undefined && !val.startsWith(c.begint_met)) continue;
        return Object.assign({}, u, { reden: c.begint_met !== undefined ? val : undefined });
      }
      return null;
    }

    // What the resident can do: actions of this outcome whose condition holds.
    function actions(answers, u) {
      const n = Object.assign({}, DEFAULTS, normalise(answers));
      const rel = new Set(relevant(n));
      return T.handelingen.filter(h => {
        const als = h.als || {};
        if (als.uitkomst && !(Array.isArray(als.uitkomst) ? als.uitkomst : [als.uitkomst]).includes(u && u.id)) return false;
        if (als.antwoorden && !anyHolds(als.antwoorden, n, rel)) return false;
        return true;
      });
    }

    // The route: the questions asked with the answer given, then the intermediate
    // results of the spec that the translation file chose to show.
    function route(answers, results) {
      const n = normalise(answers);
      const steps = Object.keys(n).map(k => ({
        soort: 'vraag', id: k, nr: byId[k].nr, tekst: byId[k].tekst, antwoord: option(k, n[k]).tekst,
      }));
      const full = Object.assign({}, DEFAULTS, n);
      const rel = new Set(Object.keys(n));
      for (const t of T.tussenregels || []) {
        if (!shown(t, full, rel)) continue;
        const r = results && results[t.regel];
        if (!r || r.vetoed) continue;
        const label = t.waarden ? t.waarden[String(r.result)] : undefined;
        if (label === undefined) continue;
        steps.push({ soort: 'regel', id: t.regel, tekst: t.tekst, antwoord: label });
      }
      return steps;
    }

    function rules() {
      const set = new Set(T.spec.regels);
      for (const t of T.tussenregels || []) set.add(t.regel);
      return [...set];
    }

    // Every distinct set of relevant answers.
    function allCombinations() {
      const seen = new Map();
      const walk = (i, a) => {
        if (i === ORDER.length) { seen.set(key(a), normalise(a)); return; }
        const k = ORDER[i];
        for (const o of byId[k].antwoorden) walk(i + 1, Object.assign({}, a, { [k]: o.id }));
      };
      walk(0, {});
      return [...seen.values()];
    }

    return { T, ORDER, DEFAULTS, relevant, visibleOptions, normalise, key, toLemma, outcome, actions, route, rules, allCombinations };
  }

  const api = { create };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Vertaling = api;
})(typeof window !== 'undefined' ? window : globalThis);
