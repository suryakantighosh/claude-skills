---
name: linkedin-easy-apply
description: Apply to LinkedIn Easy Apply jobs using browser automation. Use when given one or more LinkedIn job URLs and asked to apply. Reads resumes from Surya_MASTER_Contacts context, fills the 5-step Easy Apply modal, and submits. Triggers on "apply to job", "easy apply", a linkedin.com/jobs/view URL.
---

# LinkedIn Easy Apply — Skill

Applies to LinkedIn Easy Apply jobs via browser automation using `mcp__claude-in-chrome__*` tools.
The user's LinkedIn session is already active in Chrome — no login needed.

## Quick Start

```bash
# Generate a plan for one or more job URLs
node linkedin-automation/autonomous-agent.js --jobs "https://www.linkedin.com/jobs/view/JOBID/"

# Or search and apply
node linkedin-automation/autonomous-agent.js --search "python developer" --location "India" --limit 5
```

The planner emits JSON with `targets[]`. Claude Code then drives the browser per target.

---

## Step-by-Step (per job)

Given a target `{ jobUrl, company, resumePath, persona }`:

### Step 1 — Navigate to the job
```
mcp__claude-in-chrome__navigate { url: target.jobUrl }
```

### Step 2 — Find and click Easy Apply
```
mcp__claude-in-chrome__read_page { filter: "interactive" }
→ find button "Easy Apply" → click it
```
If no Easy Apply button visible: log `status: "no_easy_apply"` and skip.

### Step 3 — Progress through the modal (up to 5 pages)

For each page of the modal:
1. `read_page { filter: "interactive" }` inside the dialog
2. Fill any empty fields:
   - **Phone**: use `persona.phone` or `.env PHONE`
   - **Email**: select the option matching `persona.email`
   - **Resume**: LinkedIn uses the previously-uploaded resume (no file upload needed)
3. Click the primary action button (last button ref in the dialog subtree)

**Typical 5-page structure:**
- Page 1: Contact info (phone, email)
- Page 2: Resume selection
- Page 3: Work experience review
- Page 4: Education review
- Page 5: Final review → "Submit application"

### Step 4 — Submit
Click "Submit application". Confirm: page shows "Your application was sent to [Company]!"

### Step 5 — Log result
```json
{ "jobUrl": "...", "company": "...", "status": "applied", "resume": "..." }
```

---

## Key Gotchas (Verified 2026-08-01)

- Dialog buttons: use **last ref** in the dialog subtree (not the labeled one — labels can be off)
- Must scroll the dialog to reveal Back/Next buttons
- `form_input` may not fire React validation → click field first, then `computer type`
- `find` tool can miss button labels — use `read_page` directly

---

## Files

| File | Purpose |
|---|---|
| `linkedin-automation/autonomous-agent.js` | Planner — emits targets JSON |
| `linkedin-automation/.claude/apply-log-autonomous.json` | Append-only log of submissions |
| `Surya_MASTER_Contacts.xlsx` | Master contacts (not used for apply, for reference) |

---

## Result Statuses

| Status | Meaning |
|---|---|
| `applied` | Application submitted successfully |
| `no_easy_apply` | Job doesn't have Easy Apply button |
| `already_applied` | Already applied (badge detected) |
| `failed` | Modal error or unexpected state |
