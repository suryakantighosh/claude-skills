# Skill: linkedin-connect-no-note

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
