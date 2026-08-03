---
name: linkedin-connection-nomsg
description: Send LinkedIn connection requests WITHOUT a personalised note — bulk, fast, and quota-safe. Use this skill when the user says "connect without note", "bulk connect", "just send the request", "personalised invites exhausted", or when the monthly personalised invite quota is 0. Also use when the user wants to send a high volume of connection requests (20+) quickly without typing individual messages.
---

# LinkedIn Connect without Note — Skill

Sends plain LinkedIn connection requests (no note) using `mcp__claude-in-chrome__*` tools.
Chrome session is already logged in — no login step needed.

Use this skill when:
- Monthly personalised invite quota is exhausted (shown as "0 personalized invitations remaining")
- Doing a high-volume first pass before following up with a message
- User explicitly says "just connect, no note"

## Prerequisites

```bash
cd linkedin-connect-no-note/scripts
npm install           # installs xlsx package
pip install openpyxl  # for update-contacted.py
```

Set your Excel file path (one-time):
```bash
# Windows
set XLSX_PATH=C:\path\to\your\contacts.xlsx
# Mac/Linux
export XLSX_PATH=/path/to/your/contacts.xlsx
```

## Quick Start

```bash
# Generate plan for first 10 pending contacts
node scripts/connect-planner.js --limit 10

# All pending
node scripts/connect-planner.js

# Override xlsx path inline
node scripts/connect-planner.js --limit 10 --xlsx "C:\path\to\contacts.xlsx"
```

Same planner as the with-note skill — same targets JSON. After all sends:

```bash
python scripts/update-contacted.py --json results.json
# Or pass contact numbers directly:
python scripts/update-contacted.py 5 6 7 8
```

---

## Step-by-Step (per target)

Given `{ num, name, company, url }`:

### Step 1 — Navigate to profile
```
mcp__claude-in-chrome__navigate { url: target.url }
mcp__claude-in-chrome__computer { action: "screenshot" }
```
If 404 / wrong page: log `status: "url_error"` and skip.

### Step 2 — Find Connect button

**Case A — "Connect" button directly visible:**
```
find "Connect" button → click it
```

**Case B — Connect NOT visible (Follow / Message / More shown):**
```
click "More" button → screenshot → click "Connect" in dropdown
```

**Case C — Profile shows "Pending":**
→ Log `status: "already_pending"` and skip.

**Case D — Profile shows "Message" only (already connected):**
→ Log `status: "already_connected"` and skip.

### Step 3 — Send without a note
Modal: "Add a note to your invitation?" → click **"Send without a note"**.

Connection request is sent immediately — no message needed.

### Step 4 — Confirm and log
Confirm: toast appears "Invitation sent to [Name]." AND profile button changes to "Pending".

```json
{
  "num": 5,
  "name": "Sudhakar Kathirvel",
  "company": "Vault Infosec",
  "status": "sent_no_note"
}
```

---

## Parallel Execution

Run up to **10 targets simultaneously** (more than with-note since no typing involved).
Each target gets its own tab via `mcp__claude-in-chrome__tabs_create_mcp`.

---

## When to Use Which Skill

| Scenario | Use |
|---|---|
| Personalised invites remaining > 0 | `linkedin-connect-with-note` |
| Personalised invites = 0 this month | `linkedin-connect-no-note` |
| Already connected, want to follow up | Direct message via LinkedIn |
| High-volume batch (50+) | `linkedin-connect-no-note` (faster) |

---

## Files

| File | Purpose |
|---|---|
| `scripts/connect-planner.js` | Reads xlsx, emits targets JSON |
| `scripts/update-contacted.py` | Marks rows as contacted in xlsx |
| `scripts/package.json` | Node dependencies (xlsx) |
| Your contacts xlsx | Source — needs MASTER LIST sheet with `#`, `Name`, `Company`, `LinkedIn URL`, `Contacted?`, `Date` columns |

---

## Result Statuses

| Status | Meaning |
|---|---|
| `sent_no_note` | Connection request sent (no note) ✅ |
| `already_pending` | Request already pending — skip |
| `already_connected` | Already connected |
| `url_error` | Profile 404 or wrong page |
| `no_connect_button` | Neither Connect nor More found |
| `failed` | Other error |
