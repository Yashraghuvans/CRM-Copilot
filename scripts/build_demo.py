"""Records real answers/retrieval for the static demo page: writes docs/demo-data.js.
Needs seeded DB + ingested docs. Run: python scripts/build_demo.py
AI answers are included only if a working Gemini key is found."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT / "backend"))
import llm
from assembler import assemble
from router import route

USERS = {"technician": (4, "Tom"), "supervisor": (2, "Sam"), "planner": (1, "Priya")}
QUESTIONS = [
    "Which router tickets are open?",
    "What is the status of the X200 router?",
    "How do I reset the X200 router?",
    "What are the SLA rules for priority tickets?",
]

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
        results[role] = {"user": name, "answer": answer, "sources": sources, "context": context}
    data.append({"question": q, "results": results})

if not ai:  # all or nothing, so the page never mixes the two
    for d in data:
        for r in d["results"].values():
            r["answer"] = None
(ROOT / "docs" / "demo-data.js").write_text("const DEMO = " + json.dumps(data, indent=1) + ";\n")
print(f"wrote docs/demo-data.js, AI answers: {ai}")
