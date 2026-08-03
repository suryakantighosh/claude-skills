# Skill: `/linkedin-job-automation`

Apply to LinkedIn Easy Apply jobs using Chrome browser automation.

**Verified live 2026-08-01** — full 5-page modal flow confirmed.

## What it does

1. Runs `scripts/autonomous-agent.js` → semantic resume matching against job requirements
2. For each job: navigates Chrome → clicks Easy Apply → fills 5-page modal → submits
3. Confirms submission: "Your application was sent to [Company]!"
4. Logs results to `.claude/apply-log-autonomous.json`

## Setup

```bash
# Install Node dependencies
cd scripts && npm install

# Create .env in your project root
PHONE=+91XXXXXXXXXX
EMAIL=you@example.com
NAME=Your Full Name

# Place your resume PDFs in sample-resumes/ at project root

# Index resumes (first time only)
node skill.js <YourName> <ResumeId>
```

## Usage (in Claude Code chat)

```
/linkedin-job-automation apply to https://linkedin.com/jobs/view/1234567
/linkedin-job-automation search "python developer" India apply top 5
```

## Scripts

| File | Purpose |
|---|---|
| `scripts/autonomous-agent.js` | Semantic resume matcher + plan emitter |
| `scripts/package.json` | npm deps (mammoth, pdf-parse) |

```bash
node scripts/autonomous-agent.js --jobs "https://linkedin.com/jobs/view/123"
node scripts/autonomous-agent.js --search "python developer" --location "India" --limit 5
```

## Easy Apply modal — 5-page structure

| Page | Content |
|---|---|
| 1 | Contact info (phone, email) |
| 2 | Resume selection |
| 3 | Work experience review |
| 4 | Education review |
| 5 | Final review → Submit |

## Gotchas (verified 2026-08-01)

- Last button ref in the dialog subtree = primary action (Next / Review / Submit)
- Scroll dialog to reveal hidden buttons
- If `form_input` doesn't stick: click field first, then type via `computer`
- Claude asks for confirmation before the very first submission

## Result statuses

| Status | Meaning |
|---|---|
| `applied` | Application submitted ✅ |
| `no_easy_apply` | Job doesn't have Easy Apply |
| `url_error` | Page 404 or wrong URL |
| `failed` | Modal error or unexpected state |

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
