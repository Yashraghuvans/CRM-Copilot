"""Agent loop, approvals, API and MCP checks with a scripted model. Needs ingested docs. Run: python backend/test_agent.py"""
import asyncio
import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
os.environ["CRM_DB"] = str(Path(tempfile.mkdtemp()) / "test.db")  # fresh copy of the seed data
os.environ["GEMINI_API_KEY"] = "test-key"  # the model itself is replaced below
from fastapi.testclient import TestClient
from mcp.client import Client

import agent
import llm
import mcp_server
import tools
from main import app

SAM, TOM, TINA, PRIYA = ("supervisor", 2), ("technician", 4), ("technician", 5), ("planner", 1)
c = TestClient(app)


def who(user):
    return {"role": user[0], "user_id": user[1]}


def script(*turns):
    """A fake model: each turn is a list of (tool, args), or a string to finish."""
    turns, seen = list(turns), []

    def step(history, specs, system):
        seen.append((list(history), [s["name"] for s in specs]))
        t = turns.pop(0)
        if isinstance(t, str):
            return llm.Reply(t, [], [], 10)
        calls = [(f"c{i}", n, a) for i, (n, a) in enumerate(t)]
        return llm.Reply("", calls, [{"type": "function_call", "id": i, "name": n, "arguments": a} for i, n, a in calls], 10)
    step.seen = seen
    return step


def ticket(i):
    return next(t for t in c.get("/queue", params=who(SAM)).json()["tickets"] if t["id"] == i)


# A run reads, drafts and proposes. Nothing changes until a supervisor approves.
model = script([("get_ticket", {"ticket_id": 1}), ("search_crm", {"query": "X200 router reset"})],
               [("draft_reply", {"ticket_id": 1, "text": "We are on it."}),
                ("update_status", {"ticket_id": 1, "status": "in_progress", "reason": "manual_x200_reset.txt"})],
               "Drafted a reply. Status change is waiting.")
real_step, llm.step = llm.step, model
assert c.post("/tickets/1/runs", json=who(TOM)).status_code == 202
t = ticket(1)
assert t["run"]["status"] == "finished" and t["run"]["tokens"] == 30 and t["status"] == "open"
assert {a["tool"]: a["status"] for a in t["actions"]} == {"draft_reply": "done", "update_status": "pending"}
assert "assign_ticket" not in model.seen[0][1]                                  # never offered to a technician
assert [h["type"] for h in model.seen[1][0]].count("function_result") == 2      # every call is answered
steps = c.get(f"/runs/{t['run']['id']}", params=who(TOM)).json()["steps"]
assert "doc:manual_x200_reset.txt" in steps[1]["result"]["sources"]
assert c.get(f"/runs/{t['run']['id']}", params=who(PRIYA)).status_code == 404   # planners cannot read notes, so no run either
assert not any(x["actions"] or x["run"] for x in c.get("/queue", params=who(PRIYA)).json()["tickets"])

pending = next(a["id"] for a in t["actions"] if a["status"] == "pending")
url = f"/actions/{pending}/decision"
assert c.post(url, json={**who(TOM), "approve": True}).status_code == 403       # cannot approve your own request
assert c.post(url, json={"role": "supervisor", "user_id": 4, "approve": True}).status_code == 403  # role spoofing
assert c.post(url, json={**who(SAM), "approve": True}).json() == {"status": "done"}
assert ticket(1)["status"] == "in_progress"
assert c.post(url, json={**who(SAM), "approve": True}).status_code == 409       # only once

# Rejecting changes nothing. Approving after the ticket moved on changes nothing either.
box = tools.Toolbox(*SAM)
a = box.call("assign_ticket", {"ticket_id": 3, "user_id": 6, "reason": "x"})["action_id"]
assert tools.decide(a, *SAM, False) == "rejected" and ticket(3)["ticket"]["assigned_to"] == 5
a = box.call("update_status", {"ticket_id": 3, "status": "closed", "reason": "x"})["action_id"]
with tools.connect() as db:
    db.execute("UPDATE tickets SET status = 'pending' WHERE id = 3")
assert tools.decide(a, *SAM, True) == "stale" and ticket(3)["status"] == "pending"

# One active run per ticket, and only on tickets the user can see.
run = agent.start(6, *SAM)
assert c.post("/tickets/6/runs", json=who(SAM)).status_code == 409
assert c.post("/tickets/3/runs", json=who(TOM)).status_code == 409
agent.recover()                                                                 # a restart frees the ticket
assert ticket(6)["run"]["status"] == "failed"

# Runaway loops stop, crashes are recorded, and the model hears why a call failed.
loop = [("search_crm", {"query": "router"})]
assert agent.execute(agent.start(6, *SAM), script(*[loop] * agent.MAX_STEPS)) == "failed"
assert agent.execute(agent.start(6, *SAM), script()) == "failed"                # model call raises
bad = script([("update_status", {"ticket_id": 6, "status": "exploded", "reason": "x"})], "ok")
assert agent.execute(agent.start(6, *SAM), bad) == "finished"
assert bad.seen[1][0][-1]["is_error"] and "must be one of" in bad.seen[1][0][-1]["result"]

# A model outage gives a clear message, not a server error or a stuck ticket.
class Down:
    interactions = property(lambda self: self)

    def create(self, **kw):
        assert kw["timeout"] == llm.TIMEOUT
        raise TimeoutError


real, llm.genai.Client = llm.genai.Client, lambda **kw: Down()
r = c.post("/ask", json={**who(TOM), "query": "router"})
assert r.status_code == 503 and r.json()["detail"] == llm.BUSY
assert agent.execute(agent.start(6, *SAM), lambda *a: real_step(*a)) == "failed" and ticket(6)["run"]["summary"] == llm.BUSY
llm.genai.Client = real

# Spending cap and missing key.
os.environ["CRM_DAILY_CALLS"] = "0"
assert c.post("/ask", json={**who(TOM), "query": "router"}).status_code == 429
del os.environ["GEMINI_API_KEY"]
if not llm.api_key():  # a developer's .env may still supply one
    assert c.post("/tickets/5/runs", json=who(TOM)).status_code == 503
assert all(c.get(p).status_code == 200 for p in ("/", "/demo-data.js", "/app"))


# MCP: same permissions, fixed identity, no approve tool.
async def mcp():
    async with Client(mcp_server.build(TINA[1])) as m:
        names = {t.name for t in (await m.list_tools()).tools}
        assert names == {"get_ticket", "search_crm", "draft_reply", "update_status"}, names
        assert (await m.call_tool("get_ticket", {"ticket_id": 1})).is_error     # Tom's ticket
        assert not (await m.call_tool("get_ticket", {"ticket_id": 3})).is_error
        r = await m.call_tool("update_status", {"ticket_id": 3, "status": "open", "reason": "x"})
        assert not r.is_error and "approve" in r.content[0].text
asyncio.run(mcp())
print("ok")
