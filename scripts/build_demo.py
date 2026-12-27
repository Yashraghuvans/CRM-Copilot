"""Records real answers/retrieval for the static demo page: writes docs/demo-data.js.
Needs seeded DB + ingested docs. Run: python scripts/build_demo.py
AI answers are included only if a working Gemini key is found."""
import json
import os
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT / "backend"))
os.environ["CRM_DB"] = str(Path(tempfile.mkdtemp()) / "test.db")  # fresh copy of the seed data
import llm
from assembler import assemble, tokens
from router import OWNER, ROLES, _words, route

USERS = {"technician": (4, "Tom"), "supervisor": (2, "Sam"), "planner": (1, "Priya")}
QUESTIONS = [
    "Which router tickets are open?",
    "What is the status of the X200 router?",
    "How do I reset the X200 router?",
    "What are the SLA rules for priority tickets?",
]


def trace(q, role, uid, hits, sources):
    """What each layer did, for the flow panel. SQL text mirrors router._sql."""
    cfg = ROLES[role]
    sql = []
    for table, cols in cfg["sql"].items():
        own = cfg["row_scope"] == "own" and table in OWNER
        sql.append(f"SELECT {', '.join(cols)} FROM {table}" + (f" WHERE {OWNER[table]} = {uid}" if own else ""))
    kept, left = [], list(sources)
    for h in sorted(hits, key=lambda h: -h["score"]):  # same order as assemble
        if h["source"] in left:
            left.remove(h["source"])
            kept.append({"source": h["source"], "text": h["text"], "score": round(h["score"], 2)})
    return {"user_id": uid, "words": _words(q), "rules": cfg, "sql": sql, "found": len(hits),
            "tokens": sum(tokens(k["text"]) for k in kept), "records": kept}


ai = bool(llm.api_key())
data = []
for q in QUESTIONS:
    results = {}
    for role, (uid, name) in USERS.items():
        hits = route(q, role, uid)
        context, sources = assemble(hits)
        answer = None
        if ai:
            try:
                answer = llm.answer(q, context, role)
            except Exception as e:  # keep building without answers
                print(f"AI answers skipped: {type(e).__name__}")
                ai = False
        results[role] = {"user": name, "answer": answer, "sources": sources, **trace(q, role, uid, hits, sources)}
    data.append({"question": q, "results": results})

if not ai:  # all or nothing, so the page never mixes the two
    for d in data:
        for r in d["results"].values():
            r["answer"] = None
assert all([x["source"] for x in r["records"]] == r["sources"] for d in data for r in d["results"].values())
(ROOT / "docs" / "demo-data.js").write_text("const DEMO = " + json.dumps(data, indent=1) + ";\n")
print(f"wrote docs/demo-data.js, AI answers: {ai}")
