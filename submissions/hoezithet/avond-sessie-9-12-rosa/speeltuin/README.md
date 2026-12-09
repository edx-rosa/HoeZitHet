# Casus-speeltuin gezag

One page to understand the gezag algorithm by playing with it: pick a family, change one fact, and watch the route through RvIG's hoofdstroomschema (questions 1.1 to 2b.1) and the outcome change. Every outcome is computed by the public Lemma spec `@govtechnl/open-algoritme` on LemmaBase.

| File | What it does |
|---|---|
| `index.html` | The page. Works by opening the file, or from any static host. |
| `speeltuin-data.js` | Every combination of every family, as LemmaBase computed it. Generated, do not edit. |
| `bouw_speeltuin.py` | The families, the translation from family facts to BRP fields, the checks against RvIG's test cases. Writes `speeltuin-data.js`. |
| `v1/` | The first version (9-12-2026 evening), kept for comparison: fixed switches per family. |
| `../grondslagen/gezag.yaml` | Legal grounds per RvIG question, independent of Lemma; shown on the page next to a question. Only articles RvIG itself names, not checked by a lawyer. |
| `live_proxy.py` | Serves this folder on http://localhost:8765/ and forwards evaluations to LemmaBase, so the page can also compute live. Needed because LemmaBase sends no CORS headers. |

## Rebuild

```bash
python bouw_speeltuin.py   # calls LemmaBase for every combination (90), checks 11 against RvIG, stops on a mismatch
python live_proxy.py       # optional: live mode at http://localhost:8765/
```

Relative dates ("7 jaar geleden geboren") are computed from today, so rebuild before a demo on another day.

**Pinned spec version.** The page needs one rule per question of the stroomschema (`antwoord_*`). On 9-12-2026 around 21:45 a restructured version of the spec (`72050a6d…`) was published without those rules. The build and live mode therefore evaluate version `3ae7ebbb…` with `?hash=`, which LemmaBase still serves. Moving to the new version is a choice to make with Ben.

**Stel dat.** Next to the family's own facts, every adult gets the same thought experiment (onder curatele, overleden), folded away by default. Facts the BRP does not record stay at "niets bijzonders".

## The families

| Family | RvIG test cases it is checked against |
|---|---|
| Getrouwde ouders (Bert, Gerda, Aart) | `twee-ouders-met-relatie:19`, `bevoegdheid-tot-gezag:11`, `:20:2`, `:20:4` |
| Ongehuwde ouders, erkenning | `twee-ouders-geen-relatie:50`, `twee-ouders-geen-relatie:41` (RvIG's child is born a month later; same rule) |
| Kind in de RNI (Mees, Marlies, Mark) | `gezag-meerderjarige/meerderjarige-rni:18` |
| Eén ouder (Bert, Gerda, Ariana) | `een-ouder:47`, `bevoegdheid-tot-gezag:63`, `:46` (voogdij), `:38` |

Other combinations have no RvIG test case; they are what Lemma computes. Question 4 (can the holder exercise gezag) is asked inside Lemma's `beslissing`; the page shows the facts it weighs, not a Lemma answer.

Fictional persons from RvIG's test cases only (EUPL-1.2, see `data/rvig-gezag/`).
