# Skill: linkedin-connect-with-note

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
