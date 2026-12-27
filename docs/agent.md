# Agent design

[Back to README](../README.md) · [Architecture](architecture.md)

## Goal

Move CRM-Copilot from answering questions to finishing work, without giving a language model unchecked write access to a CRM.

## Decisions

| Decision | Alternatives | Why |
|---|---|---|
| Hand-written loop in `agent.py` | LangGraph, SDK automatic function calling | About 80 lines, every step visible and testable. A framework earns its place with branching or multi-day runs, which this does not have |
| Permissions checked inside the tools | Rules in the system prompt | A prompt is a request, code is a rule. Prompts can be talked around |
| The agent acts as the signed-in user | A service account with full access | It can never reach more than the person who started it |
| Work queue as the main screen | Chat | The useful output is a decision to make, not a conversation |
| SQLite for state | Postgres, a job queue | One process and a small demo. Move both before running several servers |

## Tools

| Tool | Technician | Supervisor | Planner |
|---|---|---|---|
| `get_ticket`, `search_crm` | Own tickets | All tickets | All tickets, no notes |
| `draft_reply` | At once | At once | Not offered |
| `update_status` | Needs approval | Needs approval | Not offered |
| `assign_ticket` | Not offered | Needs approval | Not offered |

This comes from `actions` in `backend/roles.yaml`: `auto` runs at once, `approval` waits, and anything not listed is denied.

## Guardrails

Each tool call passes these checks in `tools.py`, in order:

1. The role may use this tool.
2. The arguments match the tool's schema exactly. Unknown or missing ones are refused.
3. The ticket is the one this run was started on.
4. The user can see that ticket.
5. The new value makes sense, for example assigning only to a technician.
6. The change waits for approval if the role requires it.

At approval, the server checks again that the approver may approve and that the field still has the value the agent saw. If not, the action becomes `stale` and nothing is applied.

If Gemini is down, the app tries three times, then ends the run with a clear message and frees the ticket.

Other limits: 8 model calls and 40,000 tokens per run, one active run per ticket, and `CRM_DAILY_CALLS` (default 300) model calls per day across the app. Refused attempts are recorded beside approved ones, so the `agent_actions` and `agent_steps` tables are the audit trail. A run is shown only to the person who started it and to approvers, because its text may quote data others cannot see.

## Hosting

The API and the work queue page are served by one container, so there is no CORS setup and no key in the browser.

- **GitHub Pages** can host only static files. It keeps serving the recorded demo in `docs/`.
- **The live app** needs a host that runs containers. Deploy the `Dockerfile` and set `GEMINI_API_KEY` as a secret there. The app peaked at about 350 MB of memory in a local run, so allow at least 512 MB, preferably 1 GB.
- **Render:** `render.yaml` describes the service. In the Render dashboard choose **New > Blueprint**, pick this repository, and paste the Gemini key when asked.
- **Speed on small servers:** limited to 0.1 CPU and 512 MB (Render's reported free size), a local container started in 18 seconds and document search took 15 to 20 seconds per question. More CPU fixes this.
- **Model:** `GEMINI_MODEL` picks the model. The default is `gemini-3.5-flash-lite`: in testing with a free key it answered in about a second, while larger models were often overloaded or closed to free keys.
- **Free key limit:** 15 calls a minute for that model, and a ticket takes about 5. When several people run the agent at once, runs wait 30 to 60 seconds instead of failing. A paid key raises the limit.
- Set a budget with Google as well. The daily limit is kept in memory and resets when the server restarts.
- Without a persistent disk, the demo data resets on each deploy or restart, which suits a public demo.
- Use only synthetic data. There is no login: visitors choose who to be.

## Known gaps

- The live evals passed 11 of 13. In the misses, a customer draft mentioned an internal detail, and a run did not look up the closing policy. Results vary between runs, so treat this as one sample.
- Summaries are written by the model and can overstate what happened. The result line under each summary comes from the database.
- No authentication, so roles show the permission model but do not secure it.
- New tickets do not start the agent, and drafts are not sent.
- Token use is limited and shown, but not converted to cost.
