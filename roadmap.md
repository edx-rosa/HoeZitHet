# Lemma for the Open Algoritme challenge: what's possible now and later

*OneGov #3, challenge 4 "Open Algoritme". Written 10 December 2026.*
*Sources: the LemmaBase repo `@govtechnl/open-algoritme`, the Lemma docs (v0.11.5) and the starter repo `govtechnl/onegov3-open-algoritme`.*

---

## 1. Summary

Lemma is a pure, declarative, open-source language for business rules. Its specs are meant to be readable by non-programmers and to evaluate deterministically, and a rule returns either a value or a **Veto**. You can ask for a structured explanation (`explain: true` / `--explain`). That is close to what the challenge asks for: *a resident should understand how a gezag decision came about and be able to decide whether to object.*

The current release is **0.11.5**. It is not v1 yet, and it is already adopted in the market. Pin the version you build on; the language itself is past the experimental stage.

GovTechNL has **already published the gezag rules in Lemma** on LemmaBase (`@govtechnl/open-algoritme`). So the realistic plan is **not** to rewrite gezag from scratch. Use those specs as the single source of truth and build the explanation, UI and checks around them in whatever language fits each part.

**Recommendation: Lemma *with* other languages, not *instead of* them.** Lemma owns the *what* (the legal rules). TypeScript, Python or Java own the *how* (UI, data plumbing, tests, text generation).

---

## 2. What is already there

### On LemmaBase: `@govtechnl/open-algoritme`

| Spec | What it does | Rules | Data fields | Uses |
|---|---|---|---|---|
| **gezag** | Who has custody (gezag) over a minor, following RvIG's `brp-api-gezag`. Roles: `ouder1`, `ouder2`, `partner`, `derde` | 32 | 26 | leeftijd, persoon |
| **leeftijd** | A person is a minor until their 18th birthday on a reference date | 1 | 1 | lemma/units |
| **persoon** | A person who can hold custody (ouder1, ouder2, partner of the sole parent) | 3 | 3 | leeftijd |

Each spec has four views: **Evaluate**, **Wizard** (guided questions), **Visualize**, **Source**. There's also Fork and Download ZIP.

### In the starter repo `govtechnl/onegov3-open-algoritme`

- `data/rvig-gezag/scenarios.json`: **294 test cases** (fictional people)
- `data/rvig-gezag/examples/`: two worked *motiveringen*
- `data/uitleg/gezag.yaml`: plain-language templates (first draft)
- `data/algoritmeregister/`: the Algoritmeregister entry (LARS 61781447)
- `tooling/` (Python): `openalgoritme.explain` (Laag 1 explanation), `openalgoritme.check` (Laag 2 registration check), `--melding` (draft message to the owner)
- Rule from the brief: *LLMs are optional; the gezag outcome and facts must come from rules and data, not from a prompt.* Teams may use any language.

### In our own project ("Hoe zit het?")

- Draft `gezag_reisdocument.lemma` (spec `gezag_minderjarige`), **not yet tested with the engine**
- Click-through prototype (cases Mees and Noor), FigJam decision tree

The `gezag` spec has already been **shadow-run against RvIG's Java `brp-api-gezag`** on the same inputs, to find differences.

> **Quick win:** fork `@govtechnl/open-algoritme` and build on `gezag` with a thin layer for travel documents. Don't maintain a second gezag implementation next to it.

---

## 3. What Lemma gives you (and how it maps to the challenge)

| Lemma feature | What it means for Open Algoritme |
|---|---|
| **Readable specs** (`spec`, `data`, `rule … unless … then …`) | Lawyers, the algorithm owner and the jury can read the rules directly. Good for Laag 2 (does the registration match the actual logic?). |
| **Veto** (`veto "reason"`) | Natural fit for "gezag niet te bepalen" (e.g. Mees in the RNI). The rule doesn't crash. It returns a reason you can show. |
| **Explain tree** (`--explain`, `explain: true`) | Every result has a structured reason trace. That's the raw material for the plain-language motivering (Laag 1). Map trace nodes to `gezag.yaml` templates. |
| **`missing_data`** per rule | Shows which facts are still missing. That's what drives a wizard ("we still need to know: were the parents married at birth?"). |
| **Temporal versions** (`spec gezag 2023-01-01`, `--effective`) | Law changes (e.g. the planned automatic joint gezag for unmarried parents) become a *new row on the timeline*, not an edit of history. You can explain a decision *as of the date it was made*. |
| **Composition** (`uses`, `with`, `@owner/repo` registry) | `gezag` → `persoon` → `leeftijd` already shows this. A `reisdocument` spec can `uses gezag` without copying it. |
| **Validation before evaluation** | Type and cycle errors surface before a resident sees anything. |
| **Deterministic** | Same input, same output. That's a requirement for an *auditable* government decision. |

Illustrative syntax (shape only; check against the real `gezag` source before using):

```lemma
spec reisdocument_minderjarige
"""
May a parent apply for a travel document for a minor?
Uses the GovTechNL gezag spec.
"""

uses gezag: @govtechnl/open-algoritme gezag

data aanvrager: text
  -> option "ouder1"
  -> option "ouder2"

rule aanvrager_heeft_gezag: false
  unless gezag.ouder1_heeft_gezag and aanvrager is "ouder1" then true
  unless gezag.ouder2_heeft_gezag and aanvrager is "ouder2" then true

rule toestemming_andere_ouder_nodig: gezag.gezamenlijk_gezag
```

---

## 4. Using Lemma *with* other languages

Lemma runs in many places, so it can sit inside almost any stack:

| Host | How | Good for |
|---|---|---|
| **CLI** | `lemma run gezag ... --json`, `--explain`, `--effective` | Scripts, CI, quick checks |
| **HTTP server** | `lemma server --port 8012` (REST; effective date via `Accept-Datetime`) | Any language: Python, a frontend, a chatbot backend |
| **JavaScript / TypeScript** | `npm install @lemmabase/lemma-engine` (WebAssembly) | Running rules **in the browser**: no server, no personal data leaves the device |
| **Rust** | `lemma-engine` crate | Fast backend, own tools |
| **Java / Kotlin** | Maven package (newer engine versions) | Running next to RvIG's existing Java `brp-api-gezag` |
| **Elixir / Erlang / Gleam** | Hex package `lemma_engine` | BEAM-based services |
| **MCP server** | `lemma mcp` | Giving an AI assistant **tools** to evaluate rules instead of guessing |

> Note: the PyPI package `lemma-sdk` is a **different product**. There's no native Python binding in the docs, so from Python use the HTTP server or the CLI with `--json`.

### Architecture patterns

**A. Lemma as the rules core, Python for the challenge tooling (fastest for the hackathon)**
```
scenarios.json ──► Python (tooling/) ──HTTP/CLI──► lemma server (gezag spec)
                        │                               │
                        └── gezag.yaml templates ◄── explain tree
                        ▼
                 motivering (Laag 1) + registration check (Laag 2)
```
- Replace the hand-coded logic in `openalgoritme.explain` with calls to Lemma.
- Run all 294 scenarios through Lemma in `pytest`: a **conformance test** against RvIG's expected outcomes.

**B. Lemma in the browser (fits "Hoe zit het?")**
- The prototype loads the `gezag` spec via `@lemmabase/lemma-engine` (WASM).
- Wizard questions come from `missing_data`. The explanation screen comes from the explain tree.
- **Privacy by design:** BRP facts never leave the resident's device. That supports the theme of digital autonomy and sovereignty.

**C. Lemma next to the Java original**
- The shadow-run is already done: the Lemma spec and Java `brp-api-gezag` have been run on the same input.
- Any difference is either a bug in one of them or a gap in the documentation. Over time the Lemma spec can become the readable, published "law-as-code" and the Java code its implementation, or be replaced by it.

**D. Lemma + LLM (within the challenge rules)**
- The LLM **never** decides gezag. It calls Lemma via MCP or HTTP, gets the outcome plus explain tree, and only **rephrases** it for the resident (B1 language, other languages, follow-up questions).
- Hallucination risk is limited to wording. You can check it by comparing the facts in the text against the explain tree.

---

## 5. Lemma *instead of* other languages: when it makes sense

| Use Lemma instead of… | When | Don't |
|---|---|---|
| **Hand-written `if/else` in Python/Java** | The logic is legal/policy rules that non-programmers must check | Data fetching, UI, I/O. Lemma is pure and doesn't do this. |
| **A Word/PDF description of the algorithm** | The Algoritmeregister should link to an *executable* spec, not a description that drifts | Replace context, purpose and legal basis. Those stay in prose. |
| **DMN/FEEL decision tables** | You need temporal versions, composition across specs, and a text format that works with git | The organisation already has a DMN toolchain and modellers |
| **OpenFisca** | Rules are mainly eligibility/decision trees, not large tax-benefit simulations | You need population-wide microsimulation |
| **Catala** | You want something lighter and faster to learn, with a web wizard and visualiser included | You need line-by-line mapping to legal text with formal semantics (Catala is stronger there) |
| **Dutch government rule languages (e.g. RegelSpraak)** | Open source, quick start, public registry | Interoperability with existing government rule chains is required (consider export/conversion) |

**Rule of thumb:** Lemma replaces the *decision logic*. It doesn't replace the *application*.

---

## 6. Possible solutions: now (hackathon) → later

### Now (before the 14:00 deadline)
1. **Fork** `@govtechnl/open-algoritme` and link it in the submission as the "rules source".
2. Run the **Mees** and **Noor** cases through Evaluate/`--explain` and show the explain output next to our plain-language screen in the pitch: *"every sentence on this screen comes from this rule."*
3. Add one line to the README: Lemma is the source of truth, the UI only shows it, and the LLM (if used) only rephrases.
4. Mark our `gezag_reisdocument.lemma` as *concept, untested*, or rebuild it as a thin layer on `uses gezag`.

### Next (weeks)
- **Conformance suite:** all 294 scenarios → Lemma → compare with expected outcomes in CI. Publish the coverage.
- **Explain → plain language:** map each rule or veto to a `gezag.yaml` template, so each line of the motivering has a source.
- **Wizard in the prototype** based on `missing_data`, running fully client-side (WASM).
- **Registration check (Laag 2):** compare the Algoritmeregister entry against the spec automatically (inputs, outputs, legal basis), and draft a `--melding` when they differ.

### Later (pilot / beyond the hackathon)
- **Lemma spec as the official published form** of the gezag algorithm, linked from the Algoritmeregister and versioned on LemmaBase.
- **Temporal versions for law changes:** publish the future gezag rules early as a dated spec so residents and municipalities can see the effect beforehand.
- **Reusable building blocks:** `leeftijd`, `persoon`, `gezag` used by other services (travel documents, school enrolment, medical consent, allowances).
- **"Why this decision?" button** on government decisions, reproducible for that date via `--effective`.
- **Objection support:** show which facts the outcome depends on (explain tree). If a fact is wrong (e.g. wrongly registered in the RNI), the resident can see exactly what to correct.

---

## 7. Risks and limits

- **Pre-1.0, already in use:** current release 0.11.5. It is not v1 yet, so pin the version. The language is already adopted in the market.
- **No native Python SDK:** use HTTP/CLI. Watch out for the unrelated `lemma-sdk` package.
- **No network in the engine:** registry imports need `lemma fetch` first.
- **Correctness ≠ readability:** a readable spec can still be legally wrong. The 294 scenarios and a lawyer's review stay necessary.
- **Explain tree ≠ explanation for residents:** the trace is technical. The translation to B1 language (templates, possibly an LLM) is where the real work is.
- **Our own draft is untested:** don't present it as working before running it through the engine.
- **Pure/declarative:** BRP queries, authentication and logging must live outside Lemma.

---

## 8. Links

- LemmaBase repo: https://lemmabase.com/@govtechnl/open-algoritme
- Starter repo: https://github.com/govtechnl/onegov3-open-algoritme
- Lemma docs (via docs.rs): https://docs.rs/crate/lemma/latest
- Engine (Rust / WASM / server): https://docs.rs/crate/lemma-engine/latest
- Team repo: https://github.com/edx-rosa/HoeZitHet
