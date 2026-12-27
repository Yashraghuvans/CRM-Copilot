"""The agent's tools. Every permission is enforced here in code, never in the prompt.

A Toolbox acts for one signed-in user. It can only do what roles.yaml allows that user's role, on tickets
that user can see. Actions marked `approval` are stored as pending and change nothing until a person approves."""
import json
import sqlite3
from contextlib import closing
from datetime import datetime, timezone

from assembler import assemble
from router import DB, OWNER, ROLES, SCHEMA, route

T = SCHEMA.get("ticket_actions")
U = SCHEMA["user_table"]
MAX_TEXT = 4000

TABLES = """
CREATE TABLE IF NOT EXISTS agent_runs(id INTEGER PRIMARY KEY, ticket_id INTEGER NOT NULL, role TEXT NOT NULL,
  user_id INTEGER NOT NULL, status TEXT NOT NULL, summary TEXT, tokens INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL, finished_at TEXT);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_run ON agent_runs(ticket_id) WHERE status = 'running';
CREATE TABLE IF NOT EXISTS agent_steps(id INTEGER PRIMARY KEY, run_id INTEGER NOT NULL, tool TEXT NOT NULL,
  args TEXT NOT NULL, result TEXT NOT NULL, ok INTEGER NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS agent_actions(id INTEGER PRIMARY KEY, run_id INTEGER, ticket_id INTEGER, tool TEXT NOT NULL,
  args TEXT NOT NULL, before TEXT, status TEXT NOT NULL, detail TEXT, requested_by INTEGER NOT NULL,
  requested_role TEXT NOT NULL, decided_by INTEGER, created_at TEXT NOT NULL, decided_at TEXT);
CREATE UNIQUE INDEX IF NOT EXISTS one_pending ON agent_actions(ticket_id, tool) WHERE status = 'pending';
"""

_ticket = {"ticket_id": {"type": "integer"}}
_reason = {"reason": {"type": "string", "description": "Why, citing the record or document you relied on"}}


def _spec(name, description, props):
    return {"type": "function", "name": name, "description": description,
            "parameters": {"type": "object", "properties": props, "required": list(props)}}


READ = {
    "get_ticket": _spec("get_ticket", "Read one ticket and the equipment it is about.", _ticket),
    "search_crm": _spec("search_crm", "Search tickets, equipment, people, manuals, policies and notes this user may see.",
                        {"query": {"type": "string"}}),
}
WRITE = {} if not T else {
    "draft_reply": _spec("draft_reply", "Save a draft reply to the customer. A person sends it; it is never sent for you.",
                         {**_ticket, "text": {"type": "string"}}),
    "update_status": _spec("update_status", "Ask to change a ticket's status.",
                           {**_ticket, "status": {"type": "string", "enum": T["statuses"]}, **_reason}),
    "assign_ticket": _spec("assign_ticket", f"Ask to assign a ticket to a {' or '.join(T['assignable_roles'])}, by user id. "
                           "Search for people first to get the id. Nobody else can be assigned.",
                           {**_ticket, "user_id": {"type": "integer"}, **_reason}),
}
COLUMN = {} if not T else {"update_status": T["status"], "assign_ticket": T["assignee"]}  # column each action changes


class ToolError(Exception):
    """Bad or stale request. The message is safe to show to the model and the user."""


class Denied(ToolError):
    """Not allowed for this user."""


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def connect():
    db = sqlite3.connect(DB, timeout=10, isolation_level=None)  # autocommit; transactions are explicit
    db.row_factory = sqlite3.Row
    return db


def init():
    with closing(connect()) as db:
        db.executescript(TABLES)


def user_role(user_id):
    with closing(connect()) as db:
        row = db.execute(f"SELECT {U['role']} FROM {U['name']} WHERE {U['id']} = ?", (user_id,)).fetchone()
    return row[0] if row else None


def visible_tickets(role, user_id, ticket_id=None):
    """Tickets this user may see, with only the columns their role may read."""
    cfg = ROLES[role]
    if not T or T["table"] not in cfg["sql"]:
        return []
    where, args = [], []
    if cfg["row_scope"] == "own" and T["table"] in OWNER:
        where.append(f"{OWNER[T['table']]} = ?")
        args.append(user_id)
    if ticket_id is not None:
        where.append(f"{T['id']} = ?")
        args.append(ticket_id)
    sql = f"SELECT {', '.join(cfg['sql'][T['table']])} FROM {T['table']}" + (f" WHERE {' AND '.join(where)}" if where else "")
    with closing(connect()) as db:
        rows = [dict(r) for r in db.execute(sql, args)]
        for row in rows:
            for col, table in T["links"].items():
                if row.get(col) is not None and table in cfg["sql"]:
                    cols = cfg["sql"][table]
                    linked = db.execute(f"SELECT {', '.join(cols)} FROM {table} WHERE {cols[0]} = ?", (row[col],)).fetchone()
                    row[table] = dict(linked) if linked else None
    return rows


def _check(spec, args):
    """Validate model-supplied arguments against the tool's own schema."""
    props = spec["parameters"]["properties"]
    if not isinstance(args, dict) or set(args) != set(props):
        raise ToolError(f"arguments must be exactly: {', '.join(props)}")
    clean = {}
    for name, rule in props.items():
        value = args[name]
        if rule["type"] == "integer":
            if isinstance(value, float) and value.is_integer():
                value = int(value)
            if type(value) is not int:
                raise ToolError(f"{name} must be a whole number")
        elif not isinstance(value, str) or not value.strip() or len(value) > MAX_TEXT:
            raise ToolError(f"{name} must be text of 1 to {MAX_TEXT} characters")
        if "enum" in rule and value not in rule["enum"]:
            raise ToolError(f"{name} must be one of: {', '.join(rule['enum'])}")
        clean[name] = value
    return clean


def _apply(db, tool, args):
    value = args["status"] if tool == "update_status" else args["user_id"]
    db.execute(f"UPDATE {T['table']} SET {COLUMN[tool]} = ? WHERE {T['id']} = ?", (value, args["ticket_id"]))


class Toolbox:
    def __init__(self, role, user_id, run_id=None, ticket_id=None):
        """ticket_id: if set, actions on any other ticket are refused (used for agent runs)."""
        if role not in ROLES or user_role(user_id) != role:
            raise Denied("user does not hold that role")
        self.role, self.user_id, self.run_id, self.ticket_id = role, user_id, run_id, ticket_id
        self.policy = ROLES[role].get("actions") or {}

    def specs(self):
        """Only the tools this role may use are ever offered to the model."""
        return list(READ.values()) + [s for name, s in WRITE.items() if name in self.policy]

    def call(self, name, args):
        if name == "get_ticket":
            args = _check(READ[name], args)
            rows = visible_tickets(self.role, self.user_id, args["ticket_id"])
            if not rows:
                raise ToolError("no such ticket, or this user cannot see it")
            return rows[0]
        if name == "search_crm":
            args = _check(READ[name], args)
            context, sources = assemble(route(args["query"], self.role, self.user_id))
            return {"results": context or "nothing found", "sources": sources}
        if name in WRITE:
            return self._act(name, args)
        raise ToolError(f"unknown tool {name}")

    def _act(self, tool, args):
        ticket_id = args.get("ticket_id") if isinstance(args, dict) else None
        try:
            mode = self.policy.get(tool)
            if mode not in ("auto", "approval"):
                raise Denied(f"{self.role} may not use {tool}")
            args = _check(WRITE[tool], args)
            if self.ticket_id is not None and args["ticket_id"] != self.ticket_id:
                raise Denied(f"this run may only act on ticket {self.ticket_id}")
            if not visible_tickets(self.role, self.user_id, args["ticket_id"]):
                raise Denied("no such ticket, or this user cannot see it")
            if tool == "assign_ticket" and user_role(args["user_id"]) not in T["assignable_roles"]:
                raise ToolError(f"user_id must be a {' or '.join(T['assignable_roles'])}")
        except ToolError as e:  # refused attempts are part of the audit trail
            with closing(connect()) as db:
                self._record(db, tool, args, ticket_id if type(ticket_id) is int else None, None, "denied", str(e))
            raise
        with closing(connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            try:
                before = None
                if tool in COLUMN:
                    before = db.execute(f"SELECT {COLUMN[tool]} FROM {T['table']} WHERE {T['id']} = ?", (args["ticket_id"],)).fetchone()[0]
                    if before == args.get("status", args.get("user_id")):
                        raise ToolError("the ticket already has that value")
                if mode == "auto" and tool in COLUMN:
                    _apply(db, tool, args)
                status = "done" if mode == "auto" else "pending"
                action_id = self._record(db, tool, args, args["ticket_id"], before, status, None)
                db.execute("COMMIT")
            except sqlite3.IntegrityError:
                db.execute("ROLLBACK")
                raise ToolError(f"{tool} is already waiting for approval on this ticket") from None
            except BaseException:
                db.execute("ROLLBACK")
                raise
        return {"action_id": action_id, "status": "waiting for a person to approve" if status == "pending" else "done"}

    def _record(self, db, tool, args, ticket_id, before, status, detail):
        return db.execute(
            "INSERT INTO agent_actions(run_id, ticket_id, tool, args, before, status, detail, requested_by, requested_role, created_at)"
            " VALUES(?,?,?,?,?,?,?,?,?,?)",
            (self.run_id, ticket_id, tool, json.dumps(args, default=str)[:MAX_TEXT * 2], json.dumps(before), status, detail,
             self.user_id, self.role, now())).lastrowid


def decide(action_id, role, user_id, approve):
    """A person approves or rejects a pending action. Not a tool: the model has no way to call this."""
    if user_role(user_id) != role or not ROLES[role].get("approves"):
        raise Denied(f"{role} may not approve actions")
    with closing(connect()) as db:
        db.execute("BEGIN IMMEDIATE")  # two approvers cannot both win
        try:
            row = db.execute("SELECT * FROM agent_actions WHERE id = ?", (action_id,)).fetchone()
            if not row or row["status"] != "pending":
                raise ToolError("this action is not waiting for approval")
            if not visible_tickets(role, user_id, row["ticket_id"]):
                raise Denied("you cannot see this ticket")
            tool, args, status = row["tool"], json.loads(row["args"]), "rejected"
            if approve:
                current = db.execute(f"SELECT {COLUMN[tool]} FROM {T['table']} WHERE {T['id']} = ?", (row["ticket_id"],)).fetchone()
                if current and current[0] == json.loads(row["before"]):
                    _apply(db, tool, args)
                    status = "done"
                else:
                    status = "stale"  # the ticket changed after the agent looked at it, so its reasoning may be wrong
            db.execute("UPDATE agent_actions SET status = ?, decided_by = ?, decided_at = ? WHERE id = ?",
                       (status, user_id, now(), action_id))
            db.execute("COMMIT")
        except BaseException:
            db.execute("ROLLBACK")
            raise
    return status


init()
