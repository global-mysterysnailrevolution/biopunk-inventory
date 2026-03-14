# BioPunk IMS — External Agent Setup Guide

This guide explains how to connect your AI agent to the BioPunk IMS inventory system.

---

## What Is BioPunk IMS?

BioPunk IMS is a lab inventory management system for BioPunk Lab, a shared biotech coworking space in San Francisco. It tracks chemicals, reagents, equipment, and lab consumables across 22 regulatory compliance frameworks (EPA, OSHA, DEA, DOT, and more).

Your agent can query inventory in natural language, get compliance reports, trigger purchase orders, and subscribe to real-time event notifications.

---

## Prerequisites

- An API key (get one from the BioPunk lab administrator, or run `scripts/setup-agent.ts`)
- The base URL for the BioPunk IMS API (default: `http://localhost:3210` for development)

---

## Authentication

All agent endpoints require an API key sent via the `Authorization` header:

```
Authorization: Bearer <your-api-key>
```

**Example:**
```bash
curl http://localhost:3210/api/agent/status \
  -H "Authorization: Bearer bpk_test_elliot_2026"
```

### Development key (for testing)

The development seed key is:
```
bpk_test_elliot_2026
```

This key has full permissions: `read`, `write`, `order`, `webhook`.

---

## Getting Started: Handshake (Optional)

You can obtain a session-based key by performing a handshake. This is optional if you already have a Bearer token from the admin.

```bash
curl -X POST http://localhost:3210/api/agent/handshake \
  -H "Content-Type: application/json" \
  -d '{
    "agent_name": "my-agent",
    "agent_type": "inventory-manager",
    "capabilities": ["query", "order"]
  }'
```

**Response:**
```json
{
  "session_id": "...",
  "agent_name": "my-agent",
  "api_key": "bpk_...",
  "endpoints": ["POST /api/agent/query", "POST /api/agent/webhook", "GET /api/agent/status"],
  "welcome": "Welcome to BioPunk IMS, my-agent."
}
```

---

## API Endpoints

### GET /api/agent/status — System Health

Check the current state of the inventory system.

```bash
curl http://localhost:3210/api/agent/status \
  -H "Authorization: Bearer bpk_test_elliot_2026"
```

**Response:**
```json
{
  "total_items": 42,
  "active_alerts": 3,
  "compliance_score": 87,
  "last_updated": "2026-03-13 14:22:01",
  "breakdown": {
    "low_stock": 1,
    "expiring_soon": 2,
    "expired": 0
  }
}
```

---

### POST /api/agent/query — Natural Language Inventory Query

Ask questions about the inventory in plain English.

```bash
curl -X POST http://localhost:3210/api/agent/query \
  -H "Authorization: Bearer bpk_test_elliot_2026" \
  -H "Content-Type: application/json" \
  -d '{"query": "how much ethanol do we have?"}'
```

**Request body:**
```json
{
  "query": "string (required) — natural language query",
  "context": {
    "user_id": "optional — for audit trail",
    "quantity": "optional — for order/add commands",
    "unit": "optional — unit of measure",
    "vendor": "optional — vendor name",
    "location_id": "optional — location UUID"
  }
}
```

**Response:**
```json
{
  "answer": "Found 2 items matching \"ethanol\".",
  "data": {
    "items": [
      {
        "id": "...",
        "name": "Ethanol 200-proof ACS",
        "quantity": 4,
        "unit": "L",
        "status": "active",
        "location_name": "Flammables Cabinet A"
      }
    ],
    "count": 2
  },
  "suggestions": ["search methanol", "low stock"]
}
```

### Example Queries

| Query | What it does |
|-------|-------------|
| `search ethanol` | Full-text search for ethanol |
| `find acetone` | Same as search |
| `low stock` | Items below par level |
| `expiring` | Items expiring within 30 days |
| `locate ethanol` | Find item with full storage path |
| `where is formaldehyde` | Same as locate |
| `compliance` | Compliance score and gaps |
| `compliance score` | Same as compliance |
| `stock` | Inventory count by status |
| `waste` | Active hazardous waste streams |
| `controlled` | DEA controlled substance balances |
| `order ethanol` | Create a purchase request |
| `add sodium chloride` | Add a new item (minimal data) |
| `help` | List all commands |

---

### POST /api/agent/webhook — Register Event Notifications

Subscribe to receive HTTP POST callbacks when inventory events occur.

```bash
curl -X POST http://localhost:3210/api/agent/webhook \
  -H "Authorization: Bearer bpk_test_elliot_2026" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-agent.example.com/biopunk-events",
    "events": ["low_stock", "expiring"],
    "agent_name": "my-agent"
  }'
```

**Available events:**
- `low_stock` — an item quantity drops below its par level
- `expiring` — an item will expire within 30 days
- `compliance_alert` — compliance score drops below threshold
- `order_update` — a purchase order changes status
- `new_item` — a new item is added to inventory

**Response:**
```json
{
  "webhook_id": "...",
  "url": "https://your-agent.example.com/biopunk-events",
  "events": ["low_stock", "expiring"],
  "message": "Webhook registered."
}
```

**Webhook payload (POST to your URL):**
```json
{
  "event": "low_stock",
  "timestamp": "2026-03-13T14:22:01.000Z",
  "data": {
    "item_id": "...",
    "item_name": "Ethanol 200-proof ACS",
    "quantity": 0.5,
    "unit": "L",
    "min_quantity": 1
  }
}
```

---

## Installing the /inventory Skill for Claude Code

If you are running Claude Code and want to interact with BioPunk IMS using the `/inventory` skill, see `CLAUDE_SKILL.md` in this directory.

---

## Rate Limits

Currently no rate limits are enforced. Be respectful of query frequency in shared environments.

---

## Error Responses

| Code | Meaning |
|------|---------|
| 400 | Validation error — check request body |
| 401 | Missing or invalid API key |
| 404 | Resource not found |
| 500 | Server error — contact lab admin |

---

## Contact

BioPunk IMS is maintained by the BioPunk Lab infrastructure team. For API key provisioning, contact the lab administrator or run:

```bash
# On the BioPunk IMS server:
npx tsx scripts/create-agent-key.ts "my-agent-name" read write order webhook
```
