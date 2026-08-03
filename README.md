# Claude Skills — LinkedIn Automation Suite

A collection of Claude Code skills built by **Suryakanti Ghosh** to automate LinkedIn outreach and job applications using browser automation (`mcp__claude-in-chrome__*` tools).

These skills drive the real Chrome browser — no Selenium, no Puppeteer, no headless browser. Your existing LinkedIn session is reused directly.

---

## Skills

| Slash Command | What it does | Folder |
|---|---|---|
| `/linkedin-job-automation` | Apply to LinkedIn Easy Apply jobs | [linkedin-easy-apply/](linkedin-easy-apply/) |
| `/linkedin-connection-msg` | Send connection requests with personalised note (≤200 chars) | [linkedin-connect-with-note/](linkedin-connect-with-note/) |
| `/linkedin-connection-nomsg` | Send connection requests without a note (bulk / quota-safe) | [linkedin-connect-no-note/](linkedin-connect-no-note/) |

---

## Installation

### 1 — Install Claude Code

If you haven't already:
```bash
npm install -g @anthropic-ai/claude-code
```

### 2 — Connect the chrome-in-claude MCP

In Claude Code settings, add the `claude-in-chrome` MCP server. This lets Claude drive your real Chrome browser.

### 3 — Clone this repo

```bash
git clone https://github.com/suryakantighosh/claude-skills.git
cd claude-skills
```

### 4 — Install skill dependencies

Each skill has its own `scripts/` folder with a `package.json`:

```bash
# For connection skills (both with-note and no-note)
cd linkedin-connect-with-note/scripts && npm install
cd ../../linkedin-connect-no-note/scripts && npm install
pip install openpyxl

# For job application skill
cd linkedin-easy-apply/scripts && npm install
```

### 5 — Install the .skill files

Download the three `.skill` files from the [Releases](https://github.com/suryakantighosh/claude-skills/releases) page (or ask Claude to package them), then open each one in Claude Code — a "Save skill" button appears. After saving, the slash commands are live.

**Or** — copy each skill.md directly into your project's `.claude/` directory and they'll auto-load.

### 6 — Set your Excel file path (outreach skills only)

```bash
# Windows
set XLSX_PATH=C:\path\to\your\contacts.xlsx

# Mac / Linux
export XLSX_PATH=/path/to/your/contacts.xlsx
```

Your Excel file must have a **MASTER LIST** sheet with these columns:
`#` · `Name` · `Company` · `Role` · `City` · `LinkedIn URL` · `Personalised LinkedIn Message` · `Contacted?` · `Date`

### 7 — For Easy Apply only: set up .env

Create a `.env` file in your project root:
```env
PHONE=+91XXXXXXXXXX
EMAIL=your@email.com
NAME=Your Full Name
```

Then index your resumes (place PDFs in `sample-resumes/`):
```bash
node linkedin-easy-apply/skill.js <YourName> <ResumeId>
```

---

## Usage

Open a Claude Code chat and use the slash commands:

```
/linkedin-connection-msg connect to next 5 contacts
/linkedin-connection-nomsg bulk connect first 20 pending
/linkedin-job-automation apply to https://linkedin.com/jobs/view/1234567
```

Claude will:
1. Run the planner script → get JSON targets
2. Open Chrome tabs for each target
3. Drive the LinkedIn UI step by step
4. Confirm each action with a toast notification
5. Update your Excel tracker after completion

---

## Architecture

```
Your Chrome browser (logged into LinkedIn)
        ↑
mcp__claude-in-chrome__* tools
        ↑
Claude Code agent (reads skill, drives browser)
        ↑
Node.js planner (reads Excel, emits JSON targets)
        ↑
contacts.xlsx  ←  source of truth
```

### Bundled scripts

| Script | Skill | Purpose |
|---|---|---|
| `scripts/connect-planner.js` | connect-with-note, connect-no-note | Reads xlsx, filters pending contacts, emits targets JSON |
| `scripts/update-contacted.py` | connect-with-note, connect-no-note | Marks `Contacted? = Y` + date after sends |
| `scripts/autonomous-agent.js` | easy-apply | Semantic resume matcher, emits job targets JSON |

---

## Key Discoveries (from live testing)

| Finding | Detail |
|---|---|
| LinkedIn note limit | **200 chars** (free account) — not 300 |
| Monthly personalised invite cap | Shown in connect modal as "X personalised invitations remaining" |
| Connect button location | Hidden under "More" for 2nd-degree connections |
| Easy Apply modal | 5 pages — last button ref in dialog subtree = primary action |
| Session persistence | Chrome stays logged in across Claude Code sessions |

---

## Status

| Skill | Status | Last Verified |
|---|---|---|
| `/linkedin-job-automation` | ✅ Production | 2026-08-01 |
| `/linkedin-connection-msg` | ✅ Production | 2026-08-03 |
| `/linkedin-connection-nomsg` | ✅ Production | 2026-08-03 |

---

*Built with [Claude Code](https://claude.ai/code) — Anthropic's agentic coding tool.*
