# Skill: linkedin-easy-apply

Apply to LinkedIn Easy Apply jobs automatically using Claude Code browser automation.

## What it does

- Navigates to a LinkedIn job URL
- Clicks the Easy Apply button
- Progresses through the 5-page application modal
- Fills phone, email, selects uploaded resume
- Submits the application
- Logs the result

## Trigger phrases

- "apply to this job: [URL]"
- "easy apply to [job URL]"
- "apply to these 5 jobs"

## Usage

```bash
# Plan one job
node linkedin-automation/autonomous-agent.js --jobs "https://www.linkedin.com/jobs/view/JOBID/"

# Search and apply
node linkedin-automation/autonomous-agent.js --search "python developer" --location "India" --limit 5
```

Claude Code reads the plan JSON and drives Chrome to apply.

## Prerequisites

- Claude Code with `claude-in-chrome` MCP connected
- Chrome open and logged into LinkedIn
- Resume previously uploaded to LinkedIn (skill uses the cached one)
- `linkedin-automation/autonomous-agent.js` in project

## Key gotchas

- **Last button ref in dialog = primary action** (Next / Review / Submit)
- Scroll the dialog to reveal navigation buttons
- `form_input` may fail React validation — fall back to `computer type`
- Session is already active in Chrome — no login code needed

## Verified

First real application submitted: Python Developer @ Crossing Hurdles (2026-08-01).
