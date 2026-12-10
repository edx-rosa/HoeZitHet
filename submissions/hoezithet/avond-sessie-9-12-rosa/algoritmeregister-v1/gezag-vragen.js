// Family-language questions for the gezag algorithm, and their translation to the
// inputs of the Lemma spec `beslissing` (@govtechnl/open-algoritme on LemmaBase).
//
// One file for the browser page and for the precompute script (Node), so both use
// exactly the same translation. Each question of the page answers one question of
// RvIG's hoofdstroomschema v2.2.1; `route()` follows the same order as the rules of
// `beslissing` and only lists the questions the algorithm actually asks.
//
// Conventions: ouder1 is the mother (birth mother), ouder2 the father.

(function (root) {
  'use strict';

  const LEMMA_REPO = '@govtechnl/open-algoritme';
  const LEMMA_SPEC = 'beslissing';

  // The questions as a resident would answer them. `options` keep their order.
  const QUESTIONS = {
    woont: {
      nr: '1.1', text: 'Staat het kind ingeschreven bij een Nederlandse gemeente?',
      options: { ja: 'Ja', nee: 'Nee' },
    },
    gewoond: {
      nr: '1.3', text: 'Heeft het kind ooit in het buitenland gewoond?',
      options: { nee: 'Nee', ja: 'Ja' },
    },
    geboren: {
      nr: '1.3a', text: 'Is het kind in het buitenland geboren?',
      options: { nee: 'Nee', ja: 'Ja' },
    },
    rechter: {
      nr: '1.4 en 3.2', text: 'Heeft een rechter beslist wie het gezag heeft?',
      options: { nee: 'Nee', moeder: 'Ja, de moeder', vader: 'Ja, de vader', beiden: 'Ja, allebei' },
    },
    ouders: {
      nr: '2.1', text: 'Welke ouders staan bij het kind geregistreerd?',
      options: { twee: 'Moeder en vader', moeder: 'Alleen de moeder' },
    },
    getrouwd: {
      nr: '2a.1', text: 'Zijn de ouders met elkaar getrouwd of geregistreerd partner?',
      options: { nu: 'Ja', vroeger: 'Vroeger wel, nu niet meer', nooit: 'Nooit geweest' },
    },
    erkend: {
      nr: '2a.3', text: 'Wanneer heeft de vader het kind erkend?',
      options: { vanaf2023: 'In 2023 of later', voor2023: 'Voor 2023 (kind ook voor 2023 geboren)' },
    },
    partner: {
      nr: '2b.1', text: 'Was de moeder getrouwd toen het kind werd geboren?',
      options: { nee: 'Nee', ja: 'Ja, met iemand die niet de vader is' },
    },
    curatele: {
      nr: '4a', text: 'Staat een ouder onder curatele?',
      options: { nee: 'Nee', moeder: 'Ja, de moeder', vader: 'Ja, de vader' },
    },
  };

  const ORDER = ['woont', 'gewoond', 'geboren', 'rechter', 'ouders', 'getrouwd', 'erkend', 'partner', 'curatele'];

  const DEFAULTS = {
    woont: 'ja', gewoond: 'nee', geboren: 'nee', rechter: 'nee', ouders: 'twee',
    getrouwd: 'nu', erkend: 'vanaf2023', partner: 'nee', curatele: 'nee',
  };

  // Which questions the algorithm asks, given the answers so far. Mirrors the
  // routing of the rules gezag ... gezag_van_ouder2 in the spec `beslissing`.
  function relevant(a) {
    const q = ['woont'];
    if (a.woont !== 'ja') return q;
    q.push('gewoond');
    if (a.gewoond === 'ja') return q;
    q.push('geboren');
    if (a.geboren === 'ja') return q; // no Dutch adoption deed: the algorithm stops here
    q.push('rechter');
    if (a.rechter !== 'nee') { q.push('curatele'); return q; }
    q.push('ouders');
    if (a.ouders === 'twee') {
      q.push('getrouwd');
      if (a.getrouwd === 'nooit') q.push('erkend');
    } else {
      q.push('partner');
    }
    q.push('curatele');
    return q;
  }

  // Keep only the answers that matter, in a fixed order. Used as the key of a
  // precomputed outcome and as the content of a route link.
  function normalise(a) {
    const full = Object.assign({}, DEFAULTS, a);
    const out = {};
    for (const k of relevant(full)) {
      let v = full[k];
      if (!(v in QUESTIONS[k].options)) v = DEFAULTS[k];
      // "vader onder curatele" does not exist when only the mother is registered
      if (k === 'curatele' && v === 'vader' && full.ouders === 'moeder' && full.rechter === 'nee') v = 'nee';
      out[k] = v;
    }
    return out;
  }

  function key(a) {
    const n = normalise(a);
    return Object.keys(n).map(k => k + '=' + n[k]).join('&');
  }

  function person(overrides) {
    return Object.assign({
      vermeld: true, puntouder: false, in_brp: true, in_rni: false,
      overleden: false, onder_curatele: false, minderjarig: false, geboortemoeder: false,
    }, overrides);
  }

  // Translate the family answers to the 33 inputs of `beslissing`.
  function toLemma(a) {
    const n = Object.assign({}, DEFAULTS, normalise(a));
    const indicatie = { moeder: 'ouder1', vader: 'ouder2', beiden: 'ouder1 en ouder2' }[n.rechter] || 'ouder1';
    const onlyMother = n.rechter === 'nee' && n.ouders === 'moeder';
    const persons = {
      ouder1: person({ geboortemoeder: true, onder_curatele: n.curatele === 'moeder' }),
      ouder2: person({ vermeld: !onlyMother, onder_curatele: n.curatele === 'vader' }),
      partner: person({}),
    };
    const data = {
      ingezetene: n.woont === 'ja',
      minderjarig_en_in_leven: 'Ja',
      geemigreerd: n.gewoond === 'ja',
      geboren_in_buitenland: n.geboren === 'ja',
      nl_adoptie: false,
      uitspraak: n.rechter !== 'nee',
      recente_gebeurtenis: false,
      indicatie: indicatie,
      ouders_gehuwd: { nu: 'Ja', vroeger: 'Nee', nooit: 'Nee_nooit' }[n.getrouwd],
      adoptiefouders: false,
      erkenning_voor_2023: n.erkend === 'voor2023',
      staande_huwelijk: n.partner === 'ja',
    };
    for (const [who, facts] of Object.entries(persons)) {
      for (const [f, v] of Object.entries(facts)) {
        if (who === 'partner' && (f === 'vermeld' || f === 'puntouder' || f === 'geboortemoeder')) continue;
        data[who + '.' + f] = v;
      }
    }
    return data;
  }

  // The route: the questions asked, with the answer given, in the order of the spec.
  function route(a) {
    const n = normalise(a);
    return Object.keys(n).map(k => ({
      id: k, nr: QUESTIONS[k].nr, vraag: QUESTIONS[k].text, antwoord: QUESTIONS[k].options[n[k]],
    }));
  }

  // Every distinct set of relevant answers: what the precompute script evaluates.
  function allCombinations() {
    const seen = new Map();
    const walk = (i, a) => {
      if (i === ORDER.length) { seen.set(key(a), normalise(a)); return; }
      const k = ORDER[i];
      for (const v of Object.keys(QUESTIONS[k].options)) walk(i + 1, Object.assign({}, a, { [k]: v }));
    };
    walk(0, {});
    return [...seen.values()];
  }

  // Plain-language reading of the result of rule `gezag`. `r` is results.gezag.
  function outcome(r, a) {
    const n = Object.assign({}, DEFAULTS, normalise(a));
    if (!r) return null;
    if (r.vetoed) {
      const reason = r.veto_reason || '';
      if (/niet van toepassing/i.test(reason)) {
        return { soort: 'nvt', titel: 'Gezag is niet van toepassing', reden: reason, toestemming: 'Niet van toepassing.' };
      }
      return {
        soort: 'ntb', titel: 'Het gezag is niet te bepalen uit de gegevens',
        reden: reason,
        uitleg: 'Dat betekent niet dat niemand gezag heeft. Het betekent dat de Nederlandse registratie het niet kan zeggen.',
        toestemming: 'De gemeente moet zelf nagaan wie het gezag heeft, bijvoorbeeld met papieren uit het buitenland of een uitspraak van de rechter.',
      };
    }
    const partnerWord = 'haar echtgenoot of partner';
    const map = {
      gezamenlijk_ouderlijk: ['gog', 'De moeder en de vader hebben samen het gezag', 'de moeder en de vader'],
      eenhoofdig_ouder1: ['eog', 'Alleen de moeder heeft het gezag', 'de moeder'],
      eenhoofdig_ouder2: ['eog', 'Alleen de vader heeft het gezag', 'de vader'],
      ouder1_met_partner: ['gg', 'De moeder en ' + partnerWord + ' hebben samen het gezag', 'de moeder en ' + partnerWord],
      ouder2_met_partner: ['gg', 'De vader en zijn partner hebben samen het gezag', 'de vader en zijn partner'],
      ouder1_met_derde: ['gg', 'De moeder en een ander hebben samen het gezag', 'de moeder en de andere gezaghouder'],
      ouder2_met_derde: ['gg', 'De vader en een ander hebben samen het gezag', 'de vader en de andere gezaghouder'],
      voogdij: ['voo', 'Iemand anders dan de ouders heeft het gezag (voogdij)', 'de voogd'],
      voogdij_partner: ['voo', 'De partner van de ouder heeft het gezag (voogdij)', 'de voogd'],
    };
    const hit = map[r.result];
    if (hit) return { soort: hit[0], titel: hit[1], toestemming: 'Toestemming nodig van ' + hit[2] + '.', resultaat: r.result };
    if (String(r.result).startsWith('geen_gezag')) {
      return {
        soort: 'tgg', titel: 'Tijdelijk heeft niemand het gezag', resultaat: r.result,
        uitleg: 'Een rechter moet iemand het gezag geven, bijvoorbeeld een voogd.',
        toestemming: 'Eerst moet een rechter iemand het gezag geven.',
      };
    }
    return { soort: 'gzh', titel: 'Uitkomst: ' + r.result, resultaat: r.result, toestemming: '' };
  }

  const api = {
    LEMMA_REPO, LEMMA_SPEC, QUESTIONS, ORDER, DEFAULTS,
    relevant, normalise, key, toLemma, route, allCombinations, outcome,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GezagVragen = api;
})(typeof window !== 'undefined' ? window : globalThis);
