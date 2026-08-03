# Skill: `/linkedin-connection-nomsg`

Send LinkedIn connection requests **without a personalised note** — bulk, fast, and quota-safe.

## What it does

1. Runs `scripts/connect-planner.js` → reads your Excel MASTER LIST, filters pending contacts
2. For each contact: navigates Chrome → clicks Connect (or More → Connect) → Send without a note
3. Confirms via toast notification — no typing needed
4. Runs `scripts/update-contacted.py` to mark sent contacts in the xlsx

No message typing = faster. Supports up to 10 parallel tabs.

## When to use this vs. with-note

| Scenario | Use |
|---|---|
| Monthly personalised invites remaining > 0 | `/linkedin-connection-msg` |
| Monthly personalised invites = 0 | **this skill** |
| Sending 20+ requests quickly | **this skill** |

## Setup

```bash
cd scripts && npm install
pip install openpyxl
set XLSX_PATH=C:\path\to\your\contacts.xlsx   # Windows
export XLSX_PATH=/path/to/contacts.xlsx        # Mac/Linux
```

**Required Excel columns** (MASTER LIST sheet):
`#` · `Name` · `Company` · `LinkedIn URL` · `Contacted?` · `Date`

## Usage (in Claude Code chat)

```
/linkedin-connection-nomsg bulk connect first 20 pending
/linkedin-connection-nomsg connect to contacts 5,6,7,8 no note
```

## Scripts

| File | Purpose |
|---|---|
| `scripts/connect-planner.js` | Reads xlsx → emits JSON targets for Claude |
| `scripts/update-contacted.py` | Marks `Contacted? = Y` after sends |
| `scripts/package.json` | npm deps (xlsx) |

```bash
node scripts/connect-planner.js --limit 10
node scripts/connect-planner.js --num 5,6,7,8
node scripts/connect-planner.js --xlsx "/path/to/file.xlsx" --limit 20

python scripts/update-contacted.py --json results.json
python scripts/update-contacted.py 5 6 7 8
```

Send LinkedIn connection requests without a personalised note — faster and quota-safe.

## What it does

- Reads `Surya_MASTER_Contacts.xlsx` for uncontacted rows with a LinkedIn URL
- Navigates to each profile in Chrome
- Clicks Connect (or More → Connect)
- Clicks "Send without a note" — no typing needed
- Confirms via toast notification
- Updates the xlsx

## When to use this vs. with-note

| Scenario | Use |
|---|---|
| Personalised invites remaining > 0 | `linkedin-connect-with-note` |
| Personalised invites = 0 this month | **this skill** |
| High-volume batch (50+) | **this skill** (faster, no typing) |
| First-touch before a follow-up message | **this skill** |

## Trigger phrases

- "connect without a note"
- "bulk connect"
- "just send the request, no message"
- "personalised invites exhausted, connect anyway"

## Usage

```bash
# Same planner as with-note
node linkedin-automation/connect-planner.js --limit 10

# Mark as contacted after sending
python linkedin-automation/update-contacted.py --json results.json
```

## Prerequisites

- Claude Code with `claude-in-chrome` MCP connected
- Chrome open and logged into LinkedIn
- `Surya_MASTER_Contacts.xlsx` with MASTER LIST sheet

## Speed advantage

No message typing = faster per contact. Can run up to 10 parallel tabs vs. 5 for the with-note skill.
