# Claude Skills — LinkedIn Automation Suite

A collection of Claude Code skills built by **Suryakanti Ghosh** to automate LinkedIn outreach and job applications using browser automation (`mcp__claude-in-chrome__*` tools).

These skills live as `.md` files inside `.claude/` in a Claude Code project. Claude reads the skill file and drives the real Chrome browser — no Selenium, no Puppeteer, no headless browser. Your existing LinkedIn session is reused directly.

---

## Skills

| Skill | What it does | File |
|---|---|---|
| **linkedin-easy-apply** | Apply to LinkedIn Easy Apply jobs | [linkedin-easy-apply/skill.md](linkedin-easy-apply/skill.md) |
| **linkedin-connect-with-note** | Send connection requests with personalised note (≤200 chars) | [linkedin-connect-with-note/skill.md](linkedin-connect-with-note/skill.md) |
| **linkedin-connect-no-note** | Send connection requests without a note (bulk / quota-safe) | [linkedin-connect-no-note/skill.md](linkedin-connect-no-note/skill.md) |

---

## How Claude Skills Work

A Claude skill is a Markdown file with a YAML frontmatter block:

```markdown
---
name: my-skill
description: One-line trigger description Claude uses to decide when to invoke this skill.
---

# Skill content — step-by-step instructions Claude follows
```

When you place a skill file in `.claude/` (or reference it in your project), Claude Code reads it before executing the task. The skill replaces the default approach with a precise, project-specific workflow.

**This is not a library — it's instructions Claude runs natively.** No runtime dependencies, no API keys, no setup beyond having Claude Code and a Chrome browser open.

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
Surya_MASTER_Contacts.xlsx  ←  source of truth
```

### Planner scripts (Node.js)

| Script | Purpose |
|---|---|
| `linkedin-automation/autonomous-agent.js` | Job application planner — emits job targets |
| `linkedin-automation/connect-planner.js` | Outreach planner — emits contact targets from xlsx |
| `linkedin-automation/update-contacted.py` | Marks contacts as done in xlsx after sends |

---

## Setup

1. **Claude Code** with `claude-in-chrome` MCP server connected
2. **Chrome** open and logged into LinkedIn
3. **Node.js** (for planner scripts)
4. **`Surya_MASTER_Contacts.xlsx`** in the project root (outreach skills)

No `.env` needed for outreach. For Easy Apply, add phone/email to `.env`:
```env
PHONE=+91XXXXXXXXXX
EMAIL=your@email.com
NAME=Your Name
```

---

## Key Discoveries (from live testing)

| Finding | Detail |
|---|---|
| LinkedIn note limit | **200 chars** (free account), not 300 |
| Monthly personalised invite cap | Shown in the connect modal |
| Connect button location | Usually hidden under "More" for 2nd-degree connections |
| Session persistence | Chrome stays logged in across Claude Code sessions |
| Easy Apply modal | 5 pages, last button ref in dialog = primary action |

---

## Status

| Skill | Status | Last Verified |
|---|---|---|
| linkedin-easy-apply | ✅ Production | 2026-08-01 |
| linkedin-connect-with-note | ✅ Production | 2026-08-03 |
| linkedin-connect-no-note | ✅ Production | 2026-08-03 |

---

*Built with [Claude Code](https://claude.ai/code) — Anthropic's agentic coding tool.*
