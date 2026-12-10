// The register page, generated from a translation file (window.VERTALINGEN[id], built by
// bouw.py from uitleg/<id>.yaml) and the results of the checks (controles/*.js).
// This file knows nothing about any particular algorithm: every sentence about the
// algorithm comes from the translation file. Which translation file the page shows is
// set on <body data-vertaling="...">.
(function () {
  'use strict';
  const ALL = window.VERTALINGEN || {};
  const T = ALL[document.body.dataset.vertaling];
  const E = Vertaling.create(T);
  const HASH = T.spec.hashes[T.spec.hashes.length - 1];
  const PRE = window.UITKOMSTEN || { versions: {} };
  const CA = window.CONTROLE_A || null;
  const CB = window.CONTROLE_B || null;
  const CC = (window.CONTROLE_C || {})[T.id] || null;
  const P = T.pagina;
  const API_BASE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '/lemma/' : 'https://lemmabase.com/api/';
  const COLORS = { gog: 'var(--o-gog)', eog: 'var(--o-eog)', gg: 'var(--o-gg)', voo: 'var(--o-voo)', ntb: 'var(--o-ntb)', tgg: 'var(--o-tgg)', gzh: 'var(--o-gzh)' };
  const $ = id => document.getElementById(id);

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Small markup from the translation file: **bold** and [text](link).
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a class="utrecht-link" href="$2">$1</a>');
  const fmtDate = iso => iso ? new Date(iso).toLocaleString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  const short = h => esc(String(h || '').slice(0, 12)) + '…';
  // Where a sentence comes from, shown when "laat zien wat nieuw is" is on.
  const bron = item => !item || !item.bron ? '' :
    '<span class="bron">Bron: ' + item.bron.map(esc).join(' · ') + ' · ' +
    (item.goedgekeurd ? 'goedgekeurd door ' + esc(item.goedgekeurd.door) + ' op ' + esc(item.goedgekeurd.op) : '<b>concept, niet goedgekeurd</b>') + '</span>';

  $('toggleNew').addEventListener('change', e => document.body.classList.toggle('show-new', e.target.checked));

  // ---- Ask the spec; fall back to the precomputed outcomes of the same version ----
  async function evaluate(eng, answers, hash) {
    const t = eng.T;
    const url = API_BASE + t.spec.repository + '/' + t.spec.naam + '?rules=' + eng.rules().join(',') + '&hash=' + encodeURIComponent(hash);
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(eng.toLemma(answers)), signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const body = await res.json();
      return { mode: 'live', hash: body.hash, asOf: body.as_of, results: body.results };
    } catch (e) {
      const v = PRE.versions[hash];
      const pre = v && v.results[eng.key(answers)];
      if (pre) return { mode: 'vooraf', hash, asOf: v.as_of, results: pre };
      return { mode: 'fout', error: String(e) };
    }
  }

  const besluit = id => (P.besluiten.lijst.find(b => b.id === id) || P.besluiten.lijst[0]);

  function renderResult(eng, answers, ev, opts) {
    opts = opts || {};
    if (ev.mode === 'fout') {
      return { html: '<p><b>Deze uitkomst kon niet worden berekend.</b> De regels op LemmaBase zijn niet bereikbaar en er is geen vooraf berekende uitkomst voor deze versie.</p>' };
    }
    const u = eng.outcome(ev.results);
    if (!u) return { html: '<p><b>Het vertaalbestand kent deze uitkomst niet.</b></p>' };
    const b = besluit(opts.besluit);
    let h = '<div class="label">Uitkomst</div>';
    h += '<div class="title">' + md(u.titel) + '</div>';
    if (u.uitleg) h += '<p class="utrecht-paragraph">' + md(u.uitleg) + '</p>';
    if (u.toon_reden && u.reden) h += '<p class="utrecht-paragraph small muted">Reden volgens de regels: "' + esc(u.reden) + '"</p>';
    if (u.toestemming) h += '<div class="consent"><b>' + esc(b.toestemming_label) + '</b> ' + md(u.toestemming) + '</div>';
    h += bron(u);
    h += '<h3 class="utrecht-heading-3">Zo kwam het algoritme hier</h3>';
    h += '<p class="small muted">De vragen en hun volgorde zijn door het team afgeleid uit de regels. De antwoorden onder "volgens de regels" berekent de spec zelf.</p><ol class="route">';
    for (const s of eng.route(answers, ev.results)) {
      const label = s.soort === 'vraag' ? (s.nr ? 'Vraag ' + esc(s.nr) : 'Uw antwoord') : 'Volgens de regels <code class="utrecht-code">' + esc(s.id) + '</code>';
      h += '<li class="' + s.soort + '"><div class="nr">' + label + '</div>' + md(s.tekst) + ' <span class="a">' + esc(s.antwoord) + '</span></li>';
    }
    h += '<li class="end"><span class="a">' + md(u.titel) + '</span></li></ol>';
    const acts = eng.actions(answers, u);
    if (acts.length) {
      h += '<h3 class="utrecht-heading-3">Wat kunt u doen?</h3><ul class="utrecht-unordered-list">' +
        acts.map(a => '<li class="utrecht-unordered-list__item">' + md(a.tekst) + bron(a) + '</li>').join('') + '</ul>';
      h += '<p class="small muted">Dit is een mogelijkheid volgens de regels, geen garantie.</p>';
    }
    const badge = ev.mode === 'live'
      ? '<span class="badge live">Live berekend met de regels op LemmaBase</span>'
      : '<span class="badge pre">Vooraf berekend met dezelfde regels</span>';
    h += '<p class="small">' + badge + '<br><span class="muted">Regels:</span> spec <code class="utrecht-code">' + esc(eng.T.spec.naam) + '</code>, versie <span class="hash">' + short(ev.hash) + '</span>' +
      '<br><span class="muted">Teksten:</span> vertaalbestand ' + esc(eng.T.id) + ' versie ' + esc(eng.T.versie) + ', <b>' + (eng.T.status === 'concept' ? 'concept, nog niet goedgekeurd' : esc(eng.T.status)) + '</b></p>';
    if (opts.link) {
      const url = linkFor(answers, ev.hash, b.id);
      h += '<div class="linkbox"><b>Route-link voor in een besluit</b> <span class="pin">Nieuw 3</span><br><span class="muted">Alleen antwoorden en versie, geen persoonsgegevens:</span><input readonly value="' + esc(url) + '" onclick="this.select()"></div>';
    }
    return { html: h, color: COLORS[u.soort], uitkomst: u };
  }

  function linkFor(answers, hash, besluitId) {
    const p = new URLSearchParams(E.normalise(answers));
    p.set('versie', hash);
    p.set('besluit', besluitId);
    return location.origin + location.pathname + '?' + p.toString();
  }

  // ---- Static text from the translation file ----
  const K = P.kop;
  document.title = 'Concept · Algoritmeregister 2.0 · ' + K.kort;
  $('breadcrumb').innerHTML = 'Algoritmes <span aria-hidden="true">›</span> ' + esc(K.organisatie_kort) + ' <span aria-hidden="true">›</span> ' + esc(K.kort);
  $('organisatie').textContent = K.organisatie;
  $('titel').textContent = K.titel;
  $('labels').innerHTML = K.labels.map(l => '<span class="chip' + (l.let_op ? ' warn' : '') + '">' + esc(l.tekst) + '</span>').join('');

  $('kortNoot').textContent = P.in_het_kort.noot;
  $('kort').innerHTML = P.in_het_kort.alineas.map((a, i) => '<p class="utrecht-paragraph' + (i === 0 ? ' utrecht-paragraph--lead' : '') + '">' + md(a) + '</p>').join('') + bron(P.in_het_kort);
  $('uitkomsten').innerHTML = P.mogelijke_uitkomsten.map(o => '<li style="--c:' + COLORS[o.soort] + '"><b>' + esc(o.naam) + '</b>' + md(o.tekst) + '</li>').join('');

  $('besluitenNoot').textContent = P.besluiten.noot;
  $('besluiten').innerHTML = P.besluiten.lijst.map(b => '<div class="panel"><h3 class="utrecht-heading-3" style="margin-top:0">' + esc(b.titel) + '</h3><p class="utrecht-paragraph">' + md(b.tekst) + '</p>' + bron(b) + '<p class="utrecht-paragraph small muted">' + md(P.besluiten.slot) + '</p></div>').join('');

  const KE = P.klopt_er_iets_niet;
  $('kloptNoot').textContent = KE.noot;
  $('klopt').innerHTML = KE.blokken.map(b => '<div class="panel"><h3 class="utrecht-heading-3" style="margin-top:0">' + esc(b.titel) + '</h3><p class="utrecht-paragraph">' + md(b.tekst) + '</p></div>').join('');
  $('kloptSlot').innerHTML = md(KE.slot) + bron(KE);

  // ---- How much of reality the questions cover (controle B) ----
  const asked = T.vragen.length;
  const fixed = T.vaste_waarden.filter(v => v.sluit_uit).length;
  let cover = 'Een vereenvoudigde situatie: ' + asked + ' vragen. Wat niet gevraagd wordt, krijgt een vaste waarde (' + fixed + ' aannames; <a class="utrecht-link" href="#vast" onclick="document.getElementById(\'control\').open=true">bekijk welke</a>). ';
  if (CB && CB.spec_versie === HASH) {
    cover += 'Getoetst op de testgevallen van ' + esc(T.algoritme.eigenaar_kort) + ': deze vragen dekken <b>' + CB.gelijk + ' van de ' + CB.bruikbaar + ' bruikbare testgevallen</b> (' + CB.totaal + ' in totaal; ' + (CB.totaal - CB.bruikbaar) + ' ' + esc(CB.testgevallen.onbruikbaar) + '). ';
    cover += CB.verschil ? '<b>Bij ' + CB.verschil + ' testgevallen geeft de vertaling een andere uitkomst.</b> ' : 'Bij elk gedekt testgeval geeft de vertaling dezelfde uitkomst. ';
    cover += '<a class="utrecht-link" href="#control" onclick="document.getElementById(\'control\').open=true">Zie de controles</a>.';
  } else {
    cover += 'Hoeveel testgevallen deze vragen dekken, is voor deze versie nog niet gecontroleerd.';
  }
  $('dekking').innerHTML = cover;

  // ---- Try it yourself ----
  const form = $('form');
  form.innerHTML = T.vragen.map(q => {
    const opts = q.antwoorden.map(o =>
      '<div class="utrecht-form-field utrecht-form-field--radio" data-o="' + esc(o.id) + '"><p class="utrecht-form-field__label utrecht-form-field__label--radio">' +
      '<label class="utrecht-form-label utrecht-form-label--radio">' +
      '<input class="utrecht-radio-button utrecht-radio-button--html-input utrecht-form-field__input" type="radio" name="' + esc(q.id) + '" value="' + esc(o.id) + '"' + (q.standaard === o.id ? ' checked' : '') + '> ' +
      esc(o.tekst) + '</label></p></div>').join('');
    return '<fieldset class="utrecht-form-fieldset utrecht-form-fieldset--html-fieldset" data-q="' + esc(q.id) + '">' +
      '<legend class="utrecht-form-fieldset__legend utrecht-form-fieldset__legend--html-legend">' + esc(q.tekst) + (q.nr ? ' <span class="qnr">vraag ' + esc(q.nr) + '</span>' : '') + '</legend>' + opts + '</fieldset>';
  }).join('');

  const readForm = () => Object.fromEntries(E.ORDER.map(k => [k, (form.querySelector('input[name="' + k + '"]:checked') || {}).value]));
  const tryBox = $('tryResult');
  let seq = 0;
  async function update() {
    const a = readForm();
    const rel = new Set(E.relevant(a));
    form.querySelectorAll('fieldset[data-q]').forEach(el => {
      const k = el.dataset.q;
      el.hidden = !rel.has(k);
      const vis = new Set(E.visibleOptions(k, a));
      el.querySelectorAll('[data-o]').forEach(o => { o.hidden = !vis.has(o.dataset.o); });
      const checked = el.querySelector('input:checked');
      if (rel.has(k) && (!checked || !vis.has(checked.value))) {
        const n = E.normalise(a)[k];
        const inp = el.querySelector('input[value="' + CSS.escape(n) + '"]');
        if (inp) inp.checked = true;
      }
    });
    const my = ++seq;
    tryBox.style.opacity = .55;
    const ev = await evaluate(E, readForm(), HASH);
    if (my !== seq) return;
    const r = renderResult(E, readForm(), ev, { link: true, besluit: P.besluiten.lijst[0].id });
    tryBox.innerHTML = r.html;
    tryBox.style.setProperty('--c', r.color || 'var(--basis-color-default-border-default)');
    tryBox.style.opacity = 1;
    if (ev.hash) showVersion(ev);
  }
  form.addEventListener('change', update);

  function showVersion(ev) {
    $('versionShort').textContent = ev.hash.slice(0, 12) + '…';
    $('versionWhen').textContent = (ev.mode === 'live' ? 'geldig op ' : 'vooraf opgehaald op ') + fmtDate(ev.asOf);
    $('versionFull').textContent = ev.hash;
    $('versionAsOf').textContent = fmtDate(ev.asOf) + (ev.mode === 'live' ? ' (live)' : ' (vooraf berekend)');
  }

  // ---- Letters from decisions (fictional families from the test cases) ----
  const VB = P.voorbeeldbesluiten;
  $('letters').innerHTML = VB.lijst.map(l => {
    const t = ALL[l.vertaling] || T;
    const eng = Vertaling.create(t);
    const b = besluit(l.besluit);
    const p = new URLSearchParams(eng.normalise(l.antwoorden));
    p.set('versie', l.versie); p.set('besluit', b.id); p.set('nr', l.nr);
    const url = location.origin + location.pathname + '?' + p.toString() + '#casus';
    return '<div class="letter"><div class="lh">' + esc(VB.afzender) + '</div>' +
      '<p><b>Besluit op uw aanvraag: ' + esc(b.titel.toLowerCase()) + ' (' + esc(l.kind) + ')</b><br><span class="muted">Kenmerk ' + esc(l.nr) + ' · aan ' + esc(l.aan) + '</span></p>' +
      '<p>' + esc(l.zin) + '</p>' +
      '<p class="small">' + esc(VB.zin_algoritme) + ' <a class="utrecht-link" href="' + esc(url) + '">Bekijk hoe de uitkomst is bepaald →</a></p>' +
      '<p class="small muted">Testgeval ' + esc(l.testgeval) + ' · regels ' + esc(t.spec.naam) + ' ' + short(l.versie) + '</p></div>';
  }).join('') + bron(VB);

  // ---- Case mode: page opened from a decision ----
  async function casus() {
    const p = new URLSearchParams(location.search);
    const hash = p.get('versie');
    if (!hash) return;
    document.body.classList.add('casus');
    const then = Object.values(ALL).find(t => t.spec.hashes.includes(hash)) || T;
    const engThen = Vertaling.create(then);
    const given = {};
    for (const k of engThen.ORDER) if (p.has(k)) given[k] = p.get(k);
    const nr = p.get('nr');
    const b = besluit(p.get('besluit'));
    $('casusFrom').innerHTML = 'U komt hier via het besluit ' + (nr ? 'met kenmerk ' + esc(nr) + ' ' : '') + 'op ' + esc(b.aanvraag) +
      '. De uitkomst is bepaald met de regels zoals ze golden bij dat besluit (spec <code class="utrecht-code">' + esc(then.spec.naam) + '</code>, versie <span class="hash">' + short(hash) + '</span>).';
    const box = $('casusResult');
    box.innerHTML = '<p class="muted">Bezig met berekenen…</p>';
    const ev = await evaluate(engThen, given, hash);
    const r = renderResult(engThen, given, ev, { besluit: b.id });
    box.parentElement.style.setProperty('--c', r.color || 'var(--basis-color-default-border-default)');

    let note = '';
    if (ev.mode !== 'fout' && hash !== HASH) {
      const replaced = then.id !== T.id;
      const head = replaced
        ? '<b>Deze regels zijn vervangen.</b> De spec <code class="utrecht-code">' + esc(then.spec.naam) + '</code> is vervangen door <code class="utrecht-code">' + esc(T.spec.naam) + '</code> (versie <span class="hash">' + short(HASH) + '</span>). '
        : '<b>Er is een nieuwere versie van de regels</b> (<span class="hash">' + short(HASH) + '</span>). ';
      // Questions the current version asks in this situation that the decision did not answer.
      const known = new Set(engThen.ORDER);
      const now = Object.assign({}, given);
      const missing = E.relevant(now).filter(k => !(k in given) && known.has(k));
      const added = E.relevant(now).filter(k => !known.has(k));
      if (missing.length) {
        note = head + 'Die vraagt in deze situatie ook naar: ' + missing.map(k => '"' + esc(T.vragen.find(q => q.id === k).tekst) + '"').join(', ') +
          '. Het besluit gaf daar geen antwoord op. Of de uitkomst nu anders is, kunt u zelf nagaan bij Probeer het zelf.';
      } else {
        const evNow = await evaluate(E, now, HASH);
        const uNow = evNow.mode !== 'fout' && E.outcome(evNow.results);
        if (uNow) {
          const same = r.uitkomst && uNow.id === r.uitkomst.id;
          note = head + (same ? 'Voor deze situatie geeft die <b>dezelfde uitkomst</b>.' : 'Voor deze situatie geeft die <b>een andere uitkomst</b>: ' + md(uNow.titel) + '. Neem contact op met ' + esc(T.algoritme.besluitnemer_kort) + '.');
          if (added.length) note += ' <span class="muted">Nieuw gevraagd in deze versie, hier met het standaardantwoord: ' + added.map(k => { const q = T.vragen.find(x => x.id === k); return '"' + esc(q.tekst) + '" (' + esc(q.antwoorden.find(o => o.id === E.normalise(now)[k]).tekst) + ')'; }).join(', ') + '.</span>';
        }
      }
    } else if (ev.mode !== 'fout') {
      note = 'Dit is ook de versie die nu geldt.';
    }
    box.innerHTML = r.html + (note ? '<div class="versionnote">' + note + '</div>' : '') +
      '<p class="utrecht-paragraph small"><a class="utrecht-link" href="#probeer">Wat als een antwoord anders was? Probeer het zelf →</a></p>';
    for (const [k, v] of Object.entries(given)) {
      const inp = form.querySelector('input[name="' + CSS.escape(k) + '"][value="' + CSS.escape(v) + '"]');
      if (inp) inp.checked = true;
    }
    if (location.hash === '#casus') $('casus').scrollIntoView();
  }

  // ---- The registration as it is, and the control layer ----
  const RG = P.registratie;
  $('registratieBron').innerHTML = 'Ingekort uit de huidige registratie (momentopname ' + esc(RG.momentopname) + ', <a class="utrecht-link" href="' + esc(RG.link) + '">bekijk de echte registratie</a>). Eén rij is nieuw.';
  const rows = RG.rijen.map(r => '<div class="utrecht-data-list__item"><dt class="utrecht-data-list__item-key">' + esc(r.naam) + '</dt><dd class="utrecht-data-list__item-value utrecht-data-list__item-value--html-dd">' + md(r.tekst) + '</dd></div>');
  const specRow = '<div class="utrecht-data-list__item newrow"><dt class="utrecht-data-list__item-key">Uitvoerbare regels <span class="pin">Nieuw 1</span></dt><dd class="utrecht-data-list__item-value utrecht-data-list__item-value--html-dd">' +
    '<a class="utrecht-link" href="' + esc(T.spec.url) + '">LemmaBase: ' + esc(T.spec.repository) + ', spec <b>' + esc(T.spec.naam) + '</b></a><br>' +
    '<span class="small">Versie in gebruik: <span class="hash" id="versionShort">…</span> · <span id="versionWhen"></span></span><br>' +
    '<span class="small muted">De regels zelf, leesbaar en door te rekenen, met een vaste identiteit per versie. Elk besluit kan naar precies die versie verwijzen.</span></dd></div>';
  rows.splice(rows.length - 1, 0, specRow);
  $('registratie').innerHTML = rows.join('');

  const row = (k, v, id) => '<tr class="utrecht-table__row"' + (id ? ' id="' + id + '"' : '') + '><td class="utrecht-table__cell">' + k + '</td><td class="utrecht-table__cell">' + v + '</td></tr>';
  const prev = Object.values(ALL).filter(t => t.id !== T.id);
  const ctrlA = CA && CA.gelijk != null
    ? CA.gelijk + ' van ' + CA.totaal + ' testgevallen gelijk aan de oorspronkelijke code, versie <span class="hash">' + short(CA.spec_versie) + '</span>, ' + esc(CA.datum)
    : '<b>Nog niet bekend.</b> ' + esc((CA && CA.toelichting) || '');
  const ctrlB = CB
    ? 'Dekt <b>' + CB.gelijk + ' van ' + CB.bruikbaar + '</b> bruikbare testgevallen (' + CB.totaal + ' in totaal; ' + (CB.totaal - CB.bruikbaar) + ' ' + esc(CB.testgevallen.onbruikbaar) + '). ' +
      CB.binnen_de_vragen + ' testgevallen vallen binnen de vragen, ' + CB.verschil + ' geven een andere uitkomst. Versie <span class="hash">' + short(CB.spec_versie) + '</span>, ' + esc(CB.datum) + '.' +
      '<details class="small"><summary>Waarom vallen testgevallen buiten de vragen?</summary><ul>' + CB.buiten_de_vragen.map(x => '<li>' + x.aantal + ' × ' + esc(x.reden) + '</li>').join('') + '</ul></details>' +
      (CB.verschillen.length ? '<details class="small" open><summary>Verschillen</summary><ul>' + CB.verschillen.map(x => '<li>' + esc(x.id) + ': verwacht ' + esc(x.verwacht) + ', vertaling gaf ' + esc(x.kreeg) + '</li>').join('') + '</ul></details>' : '')
    : 'Nog niet gedraaid.';
  const ctrlC = CC
    ? CC.met_bron + ' van ' + CC.items + ' items hebben een bron' + (CC.ok ? ', alle bronnen in de spec bestaan' : ', <b>' + CC.problemen.length + ' problemen</b>') +
      ', ' + CC.invoervelden_met_waarde + ' van ' + CC.invoervelden_spec + ' invoervelden krijgen een waarde. <b>' + CC.goedgekeurd + ' van ' + CC.items + ' goedgekeurd</b>' + (CC.goedgekeurd < CC.items ? ': de rest is concept, nog niet goedgekeurd door de eigenaar (' + esc(T.algoritme.eigenaar_kort) + ') of de besluitnemer' : '') + '. ' + esc(CC.datum) + '.'
    : 'Nog niet gedraaid.';
  const vast = '<ul class="small">' + T.vaste_waarden.filter(v => v.sluit_uit).map(v => '<li><code class="utrecht-code">' + esc(v.veld) + ' = ' + esc(v.waarde) + '</code>. Daardoor niet op deze pagina: ' + esc(v.sluit_uit.charAt(0).toLowerCase() + v.sluit_uit.slice(1)) + '</li>').join('') + '</ul>';
  $('controlTable').innerHTML =
    row('Regels', '<a class="utrecht-link" href="' + esc(T.spec.url) + '">' + esc(T.spec.url.replace('https://', '')) + '</a>, spec <code class="utrecht-code">' + esc(T.spec.naam) + '</code>') +
    row('Versie (hash)', '<span class="hash" id="versionFull">…</span>') +
    row('Opgehaald', '<span id="versionAsOf">…</span>') +
    row('Gevolgd', md(P.controle.gevolgd)) +
    row('Controle A: regels gelijk aan de code', ctrlA) +
    row('Controle B: vertaling gelijk aan de testgevallen', ctrlB) +
    row('Controle C: elk item herleidbaar', ctrlC) +
    row('Vertaalbestand', 'uitleg/' + esc(T.id) + '.yaml, versie ' + esc(T.versie) + ', ' + esc(T.status) + '. Hoe het tot stand komt: stappenplan.md') +
    row('Vaste waarden', vast, 'vast') +
    row('Eerdere versies', prev.map(t => 'Spec <code class="utrecht-code">' + esc(t.spec.naam) + '</code>, versies ' + t.spec.hashes.map(h => '<span class="hash">' + short(h) + '</span>').join(', ') + ' (vertaalbestand ' + esc(t.id) + ', ' + esc(t.status) + ')').join('<br>') +
      '<br>Met <code class="utrecht-code">hash</code> rekent de API met precies die versie.');
  $('curl').textContent =
    'curl -X POST "https://lemmabase.com/api/' + T.spec.repository + '/' + T.spec.naam + '?rules=' + E.rules().join(',') + '&hash=' + HASH + '" \\\n' +
    '  -H "Content-Type: application/json" \\\n' +
    "  -d '" + JSON.stringify(E.toLemma(E.DEFAULTS)) + "'";

  $('over').innerHTML = P.over.map(a => '<p class="utrecht-paragraph">' + md(a) + '</p>').join('');

  const v = PRE.versions[HASH];
  if (v) showVersion({ hash: HASH, asOf: v.as_of, mode: 'vooraf' });

  casus().then(update);
})();
