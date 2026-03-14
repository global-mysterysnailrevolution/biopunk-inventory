# /inventory — BioPunk IMS Skill for Claude Code

A portable Claude Code skill that lets any agent query the BioPunk IMS inventory system via natural language.

---

## Installation

Copy this file into your project's `.claude/skills/` directory or add it to your `CLAUDE.md` file as a skill definition.

### Option A: Install as a skill file

```bash
mkdir -p ~/.claude/skills
curl -o ~/.claude/skills/inventory.md \
  http://localhost:3210/api/agent/skill
# Or copy this file manually
```

### Option B: Paste into CLAUDE.md

Add the contents of this file to your global `~/.claude/CLAUDE.md` or project-level `CLAUDE.md`.

---

## Configuration

Set these environment variables or replace the defaults in the skill definition below:

```bash
export BIOPUNK_API_URL="http://localhost:3210"      # BioPunk IMS base URL
export BIOPUNK_API_KEY="bpk_test_elliot_2026"       # Your API key
```

---

## Skill Definition

```
/inventory [query]
```

The `/inventory` skill lets you query the BioPunk Lab inventory system in natural language.

### Trigger

Use `/inventory` followed by your question. Examples:
- `/inventory how much ethanol do we have?`
- `/inventory what's expiring this month?`
- `/inventory is acetone in low stock?`
- `/inventory show me everything in the cold room`
- `/inventory compliance score`
- `/inventory order more sodium chloride`

### What This Skill Does

When triggered, this skill:
1. Reads your `BIOPUNK_API_URL` and `BIOPUNK_API_KEY` environment variables (or uses defaults)
2. Sends your query to `POST /api/agent/query`
3. Returns the structured answer and data

### Implementation (paste into your agent's system prompt or CLAUDE.md)

```markdown
## /inventory Skill

Trigger: User types /inventory [query] or asks about lab inventory, chemicals, reagents, compliance.

When this skill fires:
1. Determine the query from the user's message (strip the /inventory prefix if present)
2. Call the BioPunk IMS API:

   BASE_URL = process.env.BIOPUNK_API_URL ?? "http://localhost:3210"
   API_KEY  = process.env.BIOPUNK_API_KEY  ?? "bpk_test_elliot_2026"

   POST {BASE_URL}/api/agent/query
   Headers:
     Authorization: Bearer {API_KEY}
     Content-Type: application/json
   Body:
     { "query": "{user's question}" }

3. Parse the response:
   - answer: human-readable string → show this to the user
   - data:   structured payload    → use for follow-up actions
   - suggestions: string[]         → offer as follow-up prompts

4. If the user says "order X" or "add X", use the context field:
   Body:
     {
       "query": "order X",
       "context": {
         "quantity": 1,
         "unit": "L",
         "vendor": "Sigma-Aldrich",
         "user_id": "agent-system"
       }
     }

Common queries and their API behavior:
  "low stock"         → returns items below par level
  "expiring"          → returns items expiring within 30 days
  "search <term>"     → full-text search on name, CAS, vendor, description
  "locate <item>"     → returns item with full location path
  "compliance"        → returns compliance score and gaps
  "stock"             → returns total counts by status
  "waste"             → returns active hazardous waste streams
  "controlled"        → returns DEA controlled substance balances
  "order <item>"      → creates a purchase request (requires write permission)
  "add <item>"        → adds item to inventory (requires write permission)
  "help"              → returns full command list

Status check (no query needed):
  GET {BASE_URL}/api/agent/status
  Headers: Authorization: Bearer {API_KEY}
  Returns: total_items, active_alerts, compliance_score, last_updated

Error handling:
  401 → API key is wrong or expired. Prompt user to run setup-agent.ts
  404 → Item not found. Suggest search instead.
  400 → Query validation failed. Check request format.
```

---

## Quick Start (Claude Code bash commands)

After configuring your API key, you can use these directly:

```bash
# Check system status
curl -s http://localhost:3210/api/agent/status \
  -H "Authorization: Bearer bpk_test_elliot_2026" | jq .

# Query inventory
curl -s -X POST http://localhost:3210/api/agent/query \
  -H "Authorization: Bearer bpk_test_elliot_2026" \
  -H "Content-Type: application/json" \
  -d '{"query": "low stock"}' | jq .answer

# Check compliance
curl -s -X POST http://localhost:3210/api/agent/query \
  -H "Authorization: Bearer bpk_test_elliot_2026" \
  -H "Content-Type: application/json" \
  -d '{"query": "compliance score"}' | jq .

# Register for low-stock alerts
curl -s -X POST http://localhost:3210/api/agent/webhook \
  -H "Authorization: Bearer bpk_test_elliot_2026" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-agent.example.com/events",
    "events": ["low_stock", "expiring"],
    "agent_name": "my-agent"
  }' | jq .
```

---

## Permissions

| Permission | Allows |
|-----------|--------|
| `read` | query, status, search, compliance, expiring, low stock, waste, controlled |
| `write` | add items to inventory |
| `order` | create purchase requests |
| `webhook` | register event webhooks |

The development key `bpk_test_elliot_2026` has all permissions.

To create a read-only key:
```bash
npx tsx scripts/create-agent-key.ts "readonly-bot" read
```

---

## Troubleshooting

**401 Unauthorized**
- Check that your API key is correct
- The key may have been rotated — ask admin to run `create-agent-key.ts` for your agent name

**Connection refused**
- Confirm BioPunk IMS is running: `npm run dev:api`
- Check the base URL (default port: 3210)

**Empty results**
- The database may not be seeded: `npm run db:seed`
- Try `search` with a known chemical name like `ethanol`

**"No session found for agent" error on webhook**
- Use `POST /api/agent/handshake` first to create a session, then register the webhook
- Or use a Bearer token from `agent_keys` (handshake not required for Bearer auth)
