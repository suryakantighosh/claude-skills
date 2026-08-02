---
name: linkedin-connect-with-note
description: Send LinkedIn connection requests WITH a personalised note to targets from Surya_MASTER_Contacts.xlsx. Use when asked to "connect with message", "send personalised connection", or "outreach with note". Reads uncontacted rows, reframes messages to fit the 200-char limit, and sends via Chrome browser automation.
---

# LinkedIn Connect with Note — Skill

Sends personalised LinkedIn connection requests using `mcp__claude-in-chrome__*` tools.
Chrome session is already logged in — no login step needed.

**Verified live on 2026-08-03** (Arulselvar Thomas, Srinivasan M S — both confirmed sent).

## Quick Start

```bash
# Generate plan for first 5 pending contacts
node linkedin-automation/connect-planner.js --limit 5

# Specific contacts by number
node linkedin-automation/connect-planner.js --num 1,2,3

# All 273 pending
node linkedin-automation/connect-planner.js
```

The planner reads `Surya_MASTER_Contacts.xlsx` (MASTER LIST sheet), filters uncontacted rows with a LinkedIn URL and personalised message, and emits a JSON plan.

After all sends complete:
```bash
python linkedin-automation/update-contacted.py --json results.json
```

---

## Step-by-Step (per target)

Given `{ num, name, company, url, msg, msg_len, needs_reframe }`:

### Step 1 — Navigate to profile
```
mcp__claude-in-chrome__navigate { url: target.url }
mcp__claude-in-chrome__computer { action: "screenshot" }  ← verify profile loaded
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

### Step 3 — Click "Add a note"
Modal: "Add a note to your invitation?" → click **"Add a note"** (NOT "Send without a note").

> **Note:** LinkedIn shows how many personalised invites remain this month.
> If 0 remaining → use the no-note skill instead, or skip.

### Step 4 — Prepare the message

**Character limit: 200 chars (LinkedIn free account hard cap)**

If `target.needs_reframe` is `true` (msg > 200 chars):
- Reframe: SAME pitch, SAME context, SAME call-to-action
- Shorten filler phrases, merge sentences
- Never cut mid-thought — always end with the CTA question
- Target ≤ 195 chars to leave buffer

If `target.needs_reframe` is `false`:
- Use `target.msg` as-is

### Step 5 — Type the message
```
click the note textarea
mcp__claude-in-chrome__computer { action: "type", text: finalMsg }
```
Verify the character counter shows ≤ 200/200 before sending.

### Step 6 — Send
```
click "Send" button
```
Confirm: toast appears "Invitation sent to [Name]." AND profile button changes to "Pending".

### Step 7 — Log result
```json
{
  "num": 2,
  "name": "Arulselvar Thomas",
  "company": "Briskinfosec",
  "status": "sent",
  "note_used": "Hi Arulselvar - final-year cybersec engineer at SRM KTR..."
}
```

---

## Key Gotchas (Verified 2026-08-03)

- **200 char limit** (not 300) — LinkedIn free account caps connection notes at 200 chars
- **Monthly personalised invite limit** — shown in the modal ("X personalized invitations remaining for this month")
- Connect button is usually hidden under "More" for 2nd-degree connections
- The "Add a note" modal has a "Send without a note" button — do NOT click that one

---

## Files

| File | Purpose |
|---|---|
| `linkedin-automation/connect-planner.js` | Reads xlsx, emits targets JSON |
| `linkedin-automation/update-contacted.py` | Marks rows as contacted in xlsx |
| `Surya_MASTER_Contacts.xlsx` | Source (MASTER LIST sheet, `Contacted?` + `Date` columns) |

---

## Result Statuses

| Status | Meaning |
|---|---|
| `sent` | Connection request sent with note ✅ |
| `already_pending` | Request already pending — skip |
| `already_connected` | Already connected — use Message instead |
| `url_error` | Profile 404 or wrong page |
| `no_connect_button` | Neither Connect nor More found |
| `no_invites_left` | Monthly personalised invite quota exhausted |
| `failed` | Other error |
