import json
import sqlite3
from contextlib import closing
from pathlib import Path

from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

import agent
import llm
import tools
from assembler import assemble
from router import DB, ROLES, SCHEMA, route

app = FastAPI(title="CRM-Copilot")
ROOT = Path(__file__).parent.parent
agent.recover()


class Who(BaseModel):
    role: str
    user_id: int


class Ask(Who):
    query: str


class Decision(Who):
    approve: bool


@app.exception_handler(tools.ToolError)
def tool_error(_, e):
    return JSONResponse({"detail": str(e)}, 403 if isinstance(e, tools.Denied) else 409)


@app.exception_handler(llm.AIError)
def ai_error(_, e):
    return JSONResponse({"detail": str(e)}, 429 if isinstance(e, llm.LimitReached) else 503)


def _users():
    u = SCHEMA["user_table"]  # identifiers come from trusted config, not request input
    with closing(sqlite3.connect(DB)) as db:
        return db.execute(f"SELECT {u['id']}, {u['display']}, {u['role']} FROM {u['name']}").fetchall()


def _check_who(role, user_id):
    if role not in ROLES:
        raise HTTPException(400, f"unknown role {role}")
    if (user_id, role) not in [(i, r) for i, _, r in _users()]:
        raise HTTPException(403, "user_id is not a user with that role")


@app.get("/", include_in_schema=False)
def landing_page():
    return FileResponse(ROOT / "docs" / "index.html")


@app.get("/demo-data.js", include_in_schema=False)
def landing_data():
    return FileResponse(ROOT / "docs" / "demo-data.js")


@app.get("/app", include_in_schema=False)
def app_page():
    return FileResponse(ROOT / "frontend" / "queue.html")


@app.get("/health")
def health():
    return {"ok": True, "ai": bool(llm.api_key())}


@app.get("/roles")
def roles():
    """role -> [{id, name}] so a client can pick who is asking."""
    return {r: [{"id": i, "name": n} for i, n, ur in _users() if ur == r] for r in ROLES}


@app.post("/ask")
def ask(req: Ask):
    _check_who(req.role, req.user_id)
    context, sources = assemble(route(req.query, req.role, req.user_id))
    return {"answer": llm.answer(req.query, context, req.role), "sources": sources}


def _action(row, names):
    return {"id": row["id"], "run_id": row["run_id"], "tool": row["tool"], "args": json.loads(row["args"]),
            "before": json.loads(row["before"]) if row["before"] else None, "status": row["status"], "detail": row["detail"],
            "requested_by": names.get(row["requested_by"]), "decided_by": names.get(row["decided_by"]), "created_at": row["created_at"]}


@app.get("/queue")
def queue(role: str, user_id: int):
    """Tickets this user may see, each with its latest agent run and actions."""
    _check_who(role, user_id)
    names = {i: n for i, n, _ in _users()}
    approver = bool(ROLES[role].get("approves"))
    # A run may quote data its own user could see, so only that user and approvers get it.
    mine, args = ("", ()) if approver else (" AND {} = ?", (user_id,))
    out = []
    with closing(tools.connect()) as db:
        for t in tools.visible_tickets(role, user_id):
            tid = t[tools.T["id"]]
            run = db.execute("SELECT id, status, summary, tokens, created_at FROM agent_runs WHERE ticket_id = ?"
                             + mine.format("user_id") + " ORDER BY id DESC LIMIT 1", (tid, *args)).fetchone()
            actions = db.execute("SELECT * FROM agent_actions WHERE ticket_id = ?" + mine.format("requested_by") + " ORDER BY id DESC LIMIT 20",
                                 (tid, *args)).fetchall()
            out.append({"id": tid, "status": t.get(tools.T["status"]), "assignee": names.get(t.get(tools.T["assignee"])), "ticket": t,
                        "run": dict(run) if run else None, "actions": [_action(a, names) for a in actions]})
    policy = {k: ROLES[role].get(k) for k in ("row_scope", "doc_tags", "memory")} | {"actions": ROLES[role].get("actions") or {}}
    return {"can_approve": approver, "policy": policy, "ai": bool(llm.api_key()), "tickets": out, "names": names if SCHEMA["user_table"]["name"] in ROLES[role]["sql"] else {}}


@app.post("/tickets/{ticket_id}/runs", status_code=202)
def start_run(ticket_id: int, who: Who, background: BackgroundTasks):
    _check_who(who.role, who.user_id)
    if not llm.api_key():
        raise HTTPException(503, "No Gemini key is set on the server, so the agent cannot run.")
    run_id = agent.start(ticket_id, who.role, who.user_id)
    background.add_task(agent.execute, run_id)
    return {"run_id": run_id}


@app.get("/runs/{run_id}")
def get_run(run_id: int, role: str, user_id: int):
    """One run with every tool call it made."""
    _check_who(role, user_id)
    with closing(tools.connect()) as db:
        run = db.execute("SELECT * FROM agent_runs WHERE id = ?", (run_id,)).fetchone()
        if not run or not (run["user_id"] == user_id or ROLES[role].get("approves")):
            raise HTTPException(404, "no such run")
        steps = db.execute("SELECT * FROM agent_steps WHERE run_id = ? ORDER BY id", (run_id,)).fetchall()
    return {**dict(run), "steps": [{"tool": s["tool"], "args": json.loads(s["args"]), "result": json.loads(s["result"]), "ok": bool(s["ok"])} for s in steps]}


@app.post("/actions/{action_id}/decision")
def decision(action_id: int, req: Decision):
    _check_who(req.role, req.user_id)
    return {"status": tools.decide(action_id, req.role, req.user_id, req.approve)}
