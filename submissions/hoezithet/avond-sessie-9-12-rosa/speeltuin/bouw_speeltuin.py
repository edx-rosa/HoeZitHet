"""Build the data for the casus-speeltuin (case playground).

For each family, every combination of its switches is translated from family
language into the BRP fields the Lemma spec `gezag` expects, evaluated through
the public LemmaBase HTTP API, and written to speeltuin-data.js.

Before writing, each family is checked against the outcome RvIG expects in
data/rvig-gezag/scenarios.json. A mismatch is reported and stops the build.

Usage (from this folder):  python bouw_speeltuin.py
"""

import datetime as dt
import itertools
import json
import pathlib
import sys
import urllib.request

import yaml

API = "https://lemmabase.com/api/@govtechnl/open-algoritme/gezag"
# Pinned spec version. On 9-12-2026 around 21:45 a restructured version (72050a6d...) was published
# without the antwoord_* rules per question; the page needs those, so it evaluates this version.
SPEC_HASH = "3ae7ebbb8aeece95b4dd77358ca612faed67536dcd8a01763b9e763fdd8f3074"
HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[3]
SCENARIOS = REPO / "data" / "rvig-gezag" / "scenarios.json"
GRONDSLAGEN = HERE.parent / "grondslagen" / "gezag.yaml"

TODAY = dt.date.today()


def years_ago(n, days=0):
    """Date n years (and some days) before today, as RvIG's relative dates."""
    try:
        d = TODAY.replace(year=TODAY.year - n)
    except ValueError:  # 29 February
        d = TODAY.replace(year=TODAY.year - n, day=28)
    return (d - dt.timedelta(days=days)).isoformat()


# The questions of RvIG's hoofdstroomschema v2.2.1, in the order Java asks
# them, with the Lemma rule that answers each one.
QUESTIONS = [
    ("1.1", None),  # kind.ingezetene, an input field
    ("1.2", "antwoord_minderjarig_en_in_leven"),
    ("1.3", "antwoord_geemigreerd"),
    ("1.3a", "antwoord_geboren_in_buitenland"),
    ("1.3b", "antwoord_nl_adoptie"),
    ("1.4", "antwoord_uitspraak"),
    ("3.1", "antwoord_recente_gebeurtenis"),
    ("3.2", "antwoord_indicatie"),
    ("2.1", "antwoord_aantal_ouders"),
    ("2a.1", "antwoord_ouders_gehuwd"),
    ("2a.2", "antwoord_adoptiefouders"),
    ("2a.3", "antwoord_erkenning"),
    ("2b.1", "antwoord_staande_huwelijk"),
]
OUTCOME_RULES = ["type_gezag", "gezag_ouder1", "gezag_ouder2", "gezag_partner", "gezag_derde", "toelichting"]
RULES = [r for _, r in QUESTIONS if r] + OUTCOME_RULES

# Lemma's type names to the labels in scenarios.json.
TYPE_LABEL = {
    "EenhoofdigOuderlijkGezag": "eenhoofdig_ouderlijk_gezag",
    "GezamenlijkOuderlijkGezag": "gezamenlijk_ouderlijk_gezag",
    "GezamenlijkGezag": "gezamenlijk_gezag",
    "Voogdij": "voogdij",
    "TijdelijkGeenGezag": "tijdelijk_geen_gezag",
}


def parent(born, since, sex, **extra):
    """A parent who is on the child's persoonslijst and has their own persoonslijst."""
    p = {"vermeld": True, "in_brp": True, "geboortedatum": born, "geslacht": sex,
         "datum_familiebetrekking": since}
    p.update(extra)
    return p


def flatten(people):
    """{'kind': {...}, 'ouder1': {...}} -> {'kind.x': ..., 'ouder1.y': ...}"""
    return {f"{who}.{k}": v for who, fields in people.items() for k, v in fields.items()}


# ---------------------------------------------------------------- families
# Each family: names, a short story, switches (each with options), a function
# that turns a choice of options into BRP fields, and checks against RvIG.


def bert_gehuwd(s):
    born = years_ago(7)
    marriages = [{"met_andere_ouder": True, "voltrokken": years_ago(8)}]
    if s["huwelijk"] == "gescheiden":
        marriages.append({"met_andere_ouder": True, "ontbinding": years_ago(2),
                          "ontbonden_door_scheiding": True})
    return flatten({
        "kind": {"geboortedatum": born, "ingezetene": True, "geboren_in_nederland": True},
        "ouder1": parent("1988-03-14", born, "M", huwelijken=marriages),
        "ouder2": parent("1990-06-02", born, "V", huwelijken=marriages),
    })


def bert_erkend(s):
    born = "2022-11-29"
    erkend = s["erkenning"]
    marriages = []
    if s["later_getrouwd"] == "ja":
        marriages = [{"met_andere_ouder": True, "voltrokken": "2024-06-01"}]
    return flatten({
        "kind": {"geboortedatum": born, "ingezetene": True, "geboren_in_nederland": True,
                 "akte_codes": ["C"]},
        "ouder1": parent("1993-09-21", born, "V", huwelijken=marriages),
        "ouder2": parent("1991-01-08", erkend, "M", akte_codes=["C"], huwelijken=marriages),
    })


def mees(s):
    born = years_ago(10)
    marriages = [{"met_andere_ouder": True, "voltrokken": years_ago(12)}]
    return flatten({
        "kind": {"geboortedatum": born, "ingezetene": s["woont"] == "nl",
                 "geboren_in_nederland": True},
        "ouder1": parent("1985-02-17", born, "V", huwelijken=marriages),
        "ouder2": parent("1984-07-30", born, "M", huwelijken=marriages),
    })


def bert_een_ouder(s):
    born = years_ago(6)
    gerda = parent("1989-05-11", born, "V")
    if s["huwelijk"] == "ja":
        gerda["huwelijken"] = [{"met_andere_ouder": False, "voltrokken": years_ago(7)}]
    return flatten({
        "kind": {"geboortedatum": born, "ingezetene": True, "geboren_in_nederland": True},
        "ouder1": gerda,
        "ouder2": {"vermeld": False},
        "partner": {"in_brp": True, "geboortedatum": "1987-10-03"},
    })


JANEE = [["nee", "nee"], ["ja", "ja"]]

FAMILIES = [
    {
        "id": "bert-gehuwd",
        "title": "Getrouwde ouders",
        "story": "Bert is 7. Zijn ouders Gerda en Aart trouwden een jaar voor zijn geboorte.",
        "names": {"kind": "Bert", "ouder1": "Aart", "ouder2": "Gerda"},
        "switches": [
            {"key": "huwelijk", "label": "Gerda en Aart",
             "options": [["getrouwd", "zijn nog getrouwd"], ["gescheiden", "zijn 2 jaar geleden gescheiden"]]},
        ],
        "build": bert_gehuwd,
        "checks": [
            ({"huwelijk": "getrouwd"}, "twee-ouders-met-relatie:19"),
            ({"huwelijk": "getrouwd", "stel_ouder2": "curatele"}, "bevoegdheid-tot-gezag:11"),
            ({"huwelijk": "getrouwd", "stel_ouder1": "curatele", "stel_ouder2": "curatele"}, "bevoegdheid-tot-gezag:20:2"),
            ({"huwelijk": "getrouwd", "stel_ouder1": "curatele", "stel_ouder2": "overleden"}, "bevoegdheid-tot-gezag:20:4"),
        ],
    },
    {
        "id": "bert-erkend",
        "title": "Ongehuwde ouders, erkenning",
        "story": "Bert is geboren op 29 november 2022. Gerda is zijn moeder; Aart erkent hem later.",
        "names": {"kind": "Bert", "ouder1": "Gerda", "ouder2": "Aart"},
        "switches": [
            {"key": "erkenning", "label": "Aart erkent Bert op",
             "options": [["2022-12-30", "30 december 2022"], ["2023-01-03", "3 januari 2023"]]},
            {"key": "later_getrouwd", "label": "Gerda en Aart trouwen in 2024", "options": JANEE},
        ],
        "build": bert_erkend,
        "checks": [
            ({"erkenning": "2022-12-30", "later_getrouwd": "nee"}, "twee-ouders-geen-relatie:50"),
            # RvIG's case has Bert born on 29-12-2022; the rule is the same.
            ({"erkenning": "2023-01-03", "later_getrouwd": "nee"}, "twee-ouders-geen-relatie:41"),
        ],
    },
    {
        "id": "mees",
        "title": "Kind in de RNI",
        "story": "Mees is 10 en in Nederland geboren. Zijn ouders Marlies en Mark zijn getrouwd.",
        "names": {"kind": "Mees", "ouder1": "Marlies", "ouder2": "Mark"},
        "switches": [
            {"key": "woont", "label": "Volgens de BRP woont Mees",
             "options": [["rni", "in het buitenland (RNI)"], ["nl", "in Nederland"]]},
        ],
        "build": mees,
        "checks": [
            ({"woont": "rni"}, "gezag-meerderjarige/meerderjarige-rni:18"),
        ],
    },
    {
        "id": "bert-een-ouder",
        "title": "Eén ouder",
        "story": "Bert is 6. Op zijn persoonslijst staat één ouder: Gerda. Gerda heeft een vrouw, Ariana.",
        "names": {"kind": "Bert", "ouder1": "Gerda", "partner": "Ariana"},
        "switches": [
            {"key": "huwelijk", "label": "Gerda en Ariana trouwden een jaar voor Berts geboorte", "options": JANEE},
        ],
        "build": bert_een_ouder,
        "checks": [
            ({"huwelijk": "ja"}, "een-ouder:47"),
            ({"huwelijk": "ja", "stel_partner": "curatele"}, "bevoegdheid-tot-gezag:63"),
            ({"huwelijk": "ja", "stel_ouder1": "curatele"}, "bevoegdheid-tot-gezag:46"),
            ({"huwelijk": "nee", "stel_ouder1": "overleden"}, "bevoegdheid-tot-gezag:38"),
        ],
    },
]


# ---------------------------------------------------------------- Lemma


def evaluate(fields):
    url = f"{API}?rules={','.join(RULES)}&hash={SPEC_HASH}"
    req = urllib.request.Request(url, data=json.dumps(fields).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def summarise(fam, fields, reply):
    """Turn Lemma's reply into what the page shows: route, outcome, holders."""
    res = reply["results"]
    route = []
    for q, rule in QUESTIONS:
        if rule is None:
            route.append({"q": q, "asked": True, "answer": "ja" if fields["kind.ingezetene"] else "nee"})
            continue
        r = res[rule]
        if not r["vetoed"]:
            route.append({"q": q, "asked": True, "answer": r["result"]})
        elif r["veto_reason"].startswith("Vraag") and r["veto_reason"].endswith("niet gesteld"):
            route.append({"q": q, "asked": False})
        else:  # asked, but cannot be answered
            route.append({"q": q, "asked": True, "answer": None, "reason": r["veto_reason"]})
    t = res["type_gezag"]
    names = fam["names"]
    holders = [names[k] for k in ("ouder1", "ouder2", "partner")
               if k in names and not res[f"gezag_{k}"].get("vetoed") and res[f"gezag_{k}"].get("boolean")]
    derde = not res["gezag_derde"].get("vetoed") and res["gezag_derde"].get("boolean")
    out = {
        "type": None if t["vetoed"] else t["result"],
        "reason": t.get("veto_reason") if t["vetoed"] else None,
        "holders": holders,
        "derde": bool(derde),
        "toelichting": None if res["toelichting"]["vetoed"] else res["toelichting"]["result"],
    }
    return {"route": route, "outcome": out, "fields": fields, "hash": reply["hash"]}


def expected(scen_by_id, sid):
    o = scen_by_id[sid]["outcomes"][0]
    return o["type"], sorted(o["parents"] + o["third_parties"]), o["explanation"]


def actual(fam, combo):
    o = combo["outcome"]
    if o["type"] is None:
        return "niet_te_bepalen", [], o["reason"]
    names = sorted(o["holders"])
    return TYPE_LABEL[o["type"]], names, o["toelichting"]


# "Stel dat": the same thought experiment for every adult in the family.
STEL_DAT = [["geen", "niets bijzonders"], ["curatele", "staat onder curatele"], ["overleden", "is overleden"]]


def add_stel_dat(fam):
    """Add one 'stel dat' switch per adult, so every person can be changed in the same way."""
    roles = [r for r in ("ouder1", "ouder2", "partner") if r in fam["names"]]
    fam["switches"] = fam["switches"] + [
        {"key": f"stel_{r}", "label": f"Stel dat {fam['names'][r]}", "options": STEL_DAT, "stel_dat": True}
        for r in roles]
    base = fam["build"]

    def build(state):
        fields = base(state)
        for r in roles:
            if state[f"stel_{r}"] == "curatele":
                fields[f"{r}.curatele"] = True
            elif state[f"stel_{r}"] == "overleden":
                fields[f"{r}.overleden"] = True
        return fields
    fam["build"] = build


def full_state(partial, fam):
    """A check names only what differs from the first option of every switch."""
    return {s["key"]: partial.get(s["key"], s["options"][0][0]) for s in fam["switches"]}


def key_of(state, fam):
    return "|".join(state[s["key"]] for s in fam["switches"])


def load_grondslagen():
    g = yaml.safe_load(GRONDSLAGEN.read_text(encoding="utf-8"))
    link = g["wet"]["link"]
    per_vraag = {}
    for q, v in g["vragen"].items():
        per_vraag[q] = [{"artikel": a["artikel"], "lid": a.get("lid"), "onderwerp": a["onderwerp"],
                         "citaat": a["citaat"], "bron": a["bron"],
                         "link": link.format(artikel=a["artikel"].split(",")[0].strip())}
                        for a in v["artikelen"]]
    return {"status": g["status"], "versie": g["versie"], "commit": g["bron"]["commit"],
            "repository": g["bron"]["repository"], "vragen": per_vraag,
            "uitkomsten": {k: v["zie_vraag"] for k, v in g["uitkomsten"].items()}}


def main():
    scen_by_id = {s["id"]: s for s in json.loads(SCENARIOS.read_text(encoding="utf-8"))["scenarios"]}
    out = {"built": dt.datetime.now().isoformat(timespec="minutes"), "families": [],
           "grondslagen": load_grondslagen()}
    failures = 0
    hashes = set()
    for fam in FAMILIES:
        add_stel_dat(fam)
        combos = {}
        for values in itertools.product(*[[o[0] for o in s["options"]] for s in fam["switches"]]):
            state = {s["key"]: v for s, v in zip(fam["switches"], values)}
            fields = fam["build"](state)
            combos[key_of(state, fam)] = summarise(fam, fields, evaluate(fields))
            hashes.add(combos[key_of(state, fam)]["hash"])
        checks = []
        for partial, sid in fam["checks"]:
            state = full_state(partial, fam)
            exp = expected(scen_by_id, sid)
            got = actual(fam, combos[key_of(state, fam)])
            same = exp[0] == got[0] and exp[2] == got[2] and exp[1] == got[1]
            mark = "ok " if same else "FOUT"
            print(f"{mark} {fam['id']:15} {sid:45} verwacht {exp}  Lemma {got}")
            failures += not same
            checks.append({"state": state, "scenario": sid, "ok": same})
        print(f"     {fam['id']:15} {len(combos)} combinaties")
        out["families"].append({k: fam[k] for k in ("id", "title", "story", "names", "switches")}
                               | {"combos": combos, "checks": checks})
    out["hash"] = sorted(hashes)
    (HERE / "speeltuin-data.js").write_text(
        "// Generated by bouw_speeltuin.py: every combination evaluated by LemmaBase.\n"
        "window.SPEELTUIN = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8")
    print(f"versie(s) van de spec: {sorted(hashes)}")
    if failures:
        print(f"{failures} controle(s) wijken af van RvIG")
        sys.exit(1)


if __name__ == "__main__":
    main()
