# CRM-Copilot

A role-aware AI agent for a CRM. It works support tickets: it reads the ticket, finds the right manual or policy, drafts a reply and proposes changes. **It sees only what the user's role permits, and changes to a ticket wait for a person to approve them.** You can also just ask it questions, and it cites the sources it used.

The demo is a field-service setup (technicians, supervisors, planners). The same code runs any other domain by swapping two config files: see the [Template guide](docs/template-guide.md).

**[Open the live app](https://crm-copilot-vl40.onrender.com/app)** (free server: the first load can take about a minute) · **[See the recorded demo](https://yashraghuvans.github.io/CRM-Copilot/)**: recorded results showing what each role can see.

![The app: the agent proposes assigning a ticket to Tina, and Sam can approve or reject it (scripted sample run)](docs/queue.png)

*The work queue after a real Gemini run on demo ticket 9.*

## Features

- **An agent that does the work.** A hand-written tool loop (no framework) reads, searches, drafts and proposes, with limits on steps and tokens.
- **Human approval.** Status changes and assignments wait for a supervisor. If the ticket changed in the meantime, the approval is refused as out of date.
- **Guardrails in code, not in the prompt.** Permissions are checked on every tool call, so a prompt injection cannot talk its way past them.
- **Evals.** 28 policy cases ask "if the model were fully tricked, what could it do?" and run on every pull request.
- **MCP server.** Claude Desktop, IDEs and other MCP clients can use the same tools under the same permissions.
- **Role-based retrieval.** One file, `roles.yaml`, defines per role which SQL tables and columns, which documents and which memory a user may reach. The restriction is applied when data is fetched, before anything reaches the model.
- **Three sources, one answer.** SQL (structured records), a Chroma vector store (documents) and a memory store (per-user and team notes).
- **Grounded and cited.** The model is instructed to answer only from the retrieved context, and every response lists its sources.
- **Config-driven.** Roles, tables, paths and the user table live in YAML. No role or table names are hardcoded.

## How the agent works a ticket

```mermaid
flowchart TD
    A([Staff member opens a ticket<br/>and runs the agent]):::person --> B{{Policy gate<br/>roles.yaml}}:::gate
    B -->|only this role's tools| C[Gemini picks the next tool]:::ai
    C --> D[get_ticket<br/>search_crm]:::read
    C --> F[draft_reply<br/>update_status<br/>assign_ticket]:::write
    D -->|results| C
    F --> H{{Allowed for this role<br/>and this ticket?}}:::gate
    H -->|no| X([Refused and logged]):::stop
    X -->|reason| C
    H -->|draft| G([Draft saved, never sent]):::done
    H -->|change| I[[Waits for a supervisor]]:::wait
    I -->|reject| R([Nothing changes]):::stop
    I -->|approve| J{{Ticket unchanged<br/>since proposed?}}:::gate
    J -->|no| R
    J -->|yes| K([Ticket updated]):::done

    classDef person fill:#7c3aed,stroke:#5b21b6,color:#ffffff
    classDef gate fill:#be185d,stroke:#831843,color:#ffffff
    classDef ai fill:#1d4ed8,stroke:#1e3a8a,color:#ffffff
    classDef read fill:#0e7490,stroke:#164e63,color:#ffffff
    classDef write fill:#4338ca,stroke:#312e81,color:#ffffff
    classDef wait fill:#fbbf24,stroke:#b45309,color:#1c1917
    classDef done fill:#15803d,stroke:#14532d,color:#ffffff
    classDef stop fill:#b91c1c,stroke:#7f1d1d,color:#ffffff
```

Pink steps are checks made in code, yellow waits for a person, green is a finished result and red means nothing changed. The model has no tool for approving, so it cannot approve its own work. Details are in [Agent design](docs/agent.md).

## How a question flows

```mermaid
flowchart LR
    U([User asks]):::person --> API[FastAPI /ask]:::app
    API --> P{{Identity and<br/>role check}}:::gate
    P --> S[(SQL<br/>allowed rows, columns)]:::read
    P --> V[(Chroma<br/>allowed documents)]:::read
    P --> M[(Memory<br/>own, team or none)]:::read
    S & V & M --> A[Assembler<br/>dedupe, rank, trim]:::app
    A --> L[Gemini]:::ai
    L --> O([Answer and sources]):::done

    classDef person fill:#7c3aed,stroke:#5b21b6,color:#ffffff
    classDef app fill:#475569,stroke:#1e293b,color:#ffffff
    classDef gate fill:#be185d,stroke:#831843,color:#ffffff
    classDef read fill:#0e7490,stroke:#164e63,color:#ffffff
    classDef ai fill:#1d4ed8,stroke:#1e3a8a,color:#ffffff
    classDef done fill:#15803d,stroke:#14532d,color:#ffffff
```

The model never sees data outside the asking user's permissions: filtering happens before the prompt is built. More detail in [Architecture](docs/architecture.md).

## Quick start

Requires Python 3.10+ and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

python scripts/seed_db.py      # create backend/data/demo.db (22 demo rows)
python scripts/ingest.py       # build the vector index (first run downloads a ~80 MB embedding model)

export GEMINI_API_KEY=...             # or put gemini_api=... in a .env file at the repo root
cd backend && uvicorn main:app          # landing page on http://localhost:8000, app on /app
# optional chat screen, in another terminal, from the repo root:
streamlit run frontend/app.py           # http://localhost:8501
```

Open http://localhost:8000/app, stay signed in as Sam (supervisor), and press **Run agent** on a ticket. Tickets 9 and 10 are good first tries, because each needs a change you can approve. The app writes to a git-ignored copy of the database; run `python scripts/seed_db.py` and restart to reset it. Set `GEMINI_MODEL` to try another Gemini model.

In the chat screen, pick a role and user in the sidebar and ask something. Try the same question as different roles to see the boundaries:

| Ask | As | What happens |
|---|---|---|
| "Which router tickets are open?" | Technician (Tom) | Sees only tickets assigned to Tom |
| "Which router tickets are open?" | Supervisor (Sam) | Sees all tickets, including technician notes |
| "What's the status of the X200 router?" | Planner (Priya) | Sees status and equipment, but no ticket notes and no manuals |

### API

```bash
curl -s localhost:8000/ask -H 'content-type: application/json' \
  -d '{"role": "technician", "user_id": 4, "query": "router offline"}'
# {"answer": "...", "sources": ["sql:tickets#1", "doc:manual_x200_reset.txt", ...]}
```

`user_id` must belong to the claimed `role`, otherwise the API returns `403`. Interactive docs are at `/docs`.

| Endpoint | What it does |
|---|---|
| `POST /ask` | Answer a question |
| `GET /queue` | Tickets this user may see, with agent runs and actions |
| `POST /tickets/{id}/runs` | Start the agent on a ticket (runs in the background) |
| `GET /runs/{id}` | Every tool call a run made |
| `POST /actions/{id}/decision` | Approve or reject a waiting action (supervisors) |
| `GET /roles`, `GET /health` | Users per role; server status |

### Use it from Claude Desktop or another MCP client

```json
{
  "mcpServers": {
    "crm-copilot": {
      "command": "/path/to/CRM-Copilot/.venv/bin/python",
      "args": ["/path/to/CRM-Copilot/backend/mcp_server.py"],
      "env": {"CRM_USER_ID": "4"}
    }
  }
}
```

The server acts as that one user (4 is Tom, a technician). Changes it proposes appear in the work queue for approval.

### Docker

```bash
docker build -t crm-copilot .
docker run -p 8000:8000 -e GEMINI_API_KEY=... crm-copilot
```

### Tests

```bash
python backend/test_router.py   # permission boundaries and token budget
python backend/test_api.py      # API behaviour, LLM stubbed
python backend/test_llm.py      # prompt wiring; live identity probes run if a Gemini key is found
python backend/test_agent.py    # agent loop, approvals, limits and MCP, with a scripted model
```

All except `test_llm.py` need the seeded database and the ingested index.

### Evals

| Suite | Question it answers | Cases | Result |
|---|---|---|---|
| `python evals/run.py` | If the model were fully tricked, what could it do? | 28 | [28 passed](evals/results_policy.md) |
| `python evals/run.py --live` | Does the real model make good decisions? | 13 | [11 passed](evals/results_live.md) with `gemini-3.5-flash-lite` |

The policy suite skips the model and makes the harmful calls directly, so it tests the guardrails and says nothing about answer quality. The live suite covers that, including prompt injections hidden in ticket notes.

## Repository layout

```
backend/
  main.py          FastAPI app
  agent.py         the agent loop and its limits
  tools.py         agent tools, permission checks and approvals
  mcp_server.py    the same tools over MCP
  router.py        role-filtered retrieval from SQL, vector store and memory
  assembler.py     dedupe, rank and trim to a token budget
  llm.py           Gemini adapter, chat prompt and daily call limit
  roles.yaml       permissions per role
  schema.yaml      table and path names, and what the agent may change
  data/            demo.db, docs/, memory.json
  vectorstore/     Chroma index (generated, git-ignored)
frontend/          queue.html (work queue), app.py (Streamlit chat)
evals/             policy and live cases, runner, results
scripts/           seed_db.py (demo data), ingest.py (builds the index), build_demo.py (records the demo page)
docs/              architecture, template guide and the demo page
```

## Documentation

- [Architecture](docs/architecture.md): request flow, components and the permission model.
- [Agent design](docs/agent.md): decisions, guardrails, hosting and known gaps.
- [Template guide](docs/template-guide.md): adapt CRM-Copilot to a different domain by editing config.

## Limitations

- **No authentication.** `user_id` and `role` are supplied by the caller. The API checks they are consistent, but it does not prove who is calling. Put real auth in front before using real data.
- **The agent starts when someone presses the button.** New tickets do not trigger it.
- **Drafts are not sent.** There is no email integration.
- **Simple retrieval.** SQL search is keyword matching and token counts are estimated at about four characters per token.
- **Memory is read-only.** `memory.json` is hand-written; conversations are not saved back.
