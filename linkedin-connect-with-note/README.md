# Skill: `/linkedin-connection-msg`

Send LinkedIn connection requests **with a personalised note** to contacts from your Excel tracker.

**Verified live 2026-08-03** — 2 connection requests sent and confirmed.

## What it does

1. Runs `scripts/connect-planner.js` → reads your Excel MASTER LIST, filters uncontacted rows
2. For each contact: navigates Chrome → clicks Connect (or More → Connect) → Add a note
3. Reframes messages that exceed the **200-char LinkedIn limit** (keeps same pitch + CTA)
4. Sends the connection request and confirms via toast notification
5. Runs `scripts/update-contacted.py` to mark sent contacts in the xlsx

## Setup

```bash
# Install Node dependency (xlsx reader)
cd scripts && npm install

# Install Python dependency (xlsx writer)
pip install openpyxl

# Set your Excel file path
set XLSX_PATH=C:\path\to\your\contacts.xlsx   # Windows
export XLSX_PATH=/path/to/contacts.xlsx        # Mac/Linux
```

**Required Excel columns** (MASTER LIST sheet):
`#` · `Name` · `Company` · `Role` · `City` · `LinkedIn URL` · `Personalised LinkedIn Message` · `Contacted?` · `Date`

## Usage (in Claude Code chat)

```
/linkedin-connection-msg connect to next 5 contacts
/linkedin-connection-msg send outreach to contacts 3,7,12
```

## Scripts

| File | Purpose |
|---|---|
| `scripts/connect-planner.js` | Reads xlsx → emits JSON targets for Claude |
| `scripts/update-contacted.py` | Marks `Contacted? = Y` after sends |
| `scripts/package.json` | npm deps (xlsx) |

```bash
node scripts/connect-planner.js --limit 5
node scripts/connect-planner.js --num 1,2,3
node scripts/connect-planner.js --xlsx "/path/to/file.xlsx" --limit 10

python scripts/update-contacted.py --json results.json
python scripts/update-contacted.py 2 5 9
```

## Key limits

| Limit | Value |
|---|---|
| Note character cap | **200 chars** (LinkedIn free account) |
| Monthly personalised invite quota | Shown in the connect modal |

If quota hits 0 → switch to `/linkedin-connection-nomsg`.

## Live test results (2026-08-03)

| Contact | Company | Result |
|---|---|---|
| Arulselvar Thomas | Briskinfosec | ✅ Sent (162/200 chars) |
| Srinivasan M S | Auriseg Consulting | ✅ Sent (156/200 chars) |

Send personalised LinkedIn connection requests with a note, reading targets from an Excel tracker.

## What it does

- Reads `Surya_MASTER_Contacts.xlsx` for uncontacted rows with a LinkedIn URL and personalised message
- Navigates to each profile in Chrome
- Clicks Connect (or More → Connect for 2nd-degree connections)
- Clicks "Add a note" and types the reframed message (≤200 chars)
- Sends the connection request
- Confirms via toast notification
- Updates the xlsx to mark contacts as done

## Trigger phrases

- "send connection requests with note"
- "outreach to the next 5 contacts"
- "connect with personalised message"

## Usage

```bash
# Plan for next N contacts
node linkedin-automation/connect-planner.js --limit 5

# Specific contacts
node linkedin-automation/connect-planner.js --num 1,2,3

# Mark as contacted after sending
python linkedin-automation/update-contacted.py --json results.json
```

## Prerequisites

- Claude Code with `claude-in-chrome` MCP connected
- Chrome open and logged into LinkedIn
- `Surya_MASTER_Contacts.xlsx` with MASTER LIST sheet

## Key limits (verified 2026-08-03)

| Limit | Value |
|---|---|
| Note character cap | **200 chars** (LinkedIn free) |
| Monthly personalised invite quota | Shown in the connect modal |

## Message reframing

When the original message exceeds 200 chars, Claude reframes it:
- Same pitch and context
- Same call-to-action question
- No meaning lost — only filler removed
- Target: ≤195 chars (5-char buffer)

## Live test results (2026-08-03)

| Contact | Company | Result |
|---|---|---|
| Arulselvar Thomas | Briskinfosec | ✅ Sent (162/200 chars) |
| Srinivasan M S | Auriseg Consulting | ✅ Sent (156/200 chars) |
