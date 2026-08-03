#!/usr/bin/env node
/**
 * LinkedIn Connect Planner
 *
 * Reads your contacts Excel file (MASTER LIST sheet),
 * filters uncontacted rows that have a LinkedIn URL and personalised message,
 * then emits a JSON plan for Claude Code to drive the browser.
 *
 * Setup:
 *   npm install xlsx
 *   set XLSX_PATH=C:\path\to\your\contacts.xlsx   (or pass --xlsx flag)
 *
 * Usage:
 *   node connect-planner.js                              # all pending contacts
 *   node connect-planner.js --limit 5                   # first 5 pending
 *   node connect-planner.js --from 10 --limit 5         # rows 10-14 (by #)
 *   node connect-planner.js --num 3,7,12                # specific contact numbers
 *   node connect-planner.js --xlsx /path/to/file.xlsx   # override xlsx path
 *
 * Required Excel columns (MASTER LIST sheet):
 *   #, Name, Company, Role, City, LinkedIn URL, Personalised LinkedIn Message, Contacted?, Date
 *
 * Output JSON: { targets: [...], instructions: "..." }
 */

const fs   = require("fs");
const path = require("path");

const LI_NOTE_LIMIT = 200; // LinkedIn free account hard cap

function resolveXlsxPath(argv) {
  const flag = argv.indexOf("--xlsx");
  if (flag !== -1 && argv[flag + 1]) return argv[flag + 1];
  if (process.env.XLSX_PATH) return process.env.XLSX_PATH;
  // Default: look two levels up (works when script lives in skill/scripts/)
  return path.join(__dirname, "..", "..", "Surya_MASTER_Contacts.xlsx");
}

function readXlsx(xlsxPath) {
  if (!fs.existsSync(xlsxPath)) {
    throw new Error(
      `Excel file not found: ${xlsxPath}\n` +
      `Set XLSX_PATH env var or pass --xlsx /path/to/file.xlsx`
    );
  }
  try {
    const xlsx = require("xlsx");
    const wb   = xlsx.readFile(xlsxPath);
    const ws   = wb.Sheets["MASTER LIST"];
    if (!ws) throw new Error('Sheet "MASTER LIST" not found in workbook.');
    return xlsx.utils.sheet_to_json(ws, { defval: null });
  } catch (e) {
    if (e.message.includes("Cannot find module")) {
      throw new Error('xlsx package not installed. Run: npm install xlsx');
    }
    throw e;
  }
}

function parseArgs(argv) {
  const out = { limit: Infinity, from: 1, nums: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--limit") out.limit = parseInt(argv[++i], 10);
    else if (a === "--from")  out.from = parseInt(argv[++i], 10);
    else if (a === "--num")   out.nums = argv[++i].split(",").map(Number);
    else if (a === "--xlsx")  ++i; // consumed above
  }
  return out;
}

function main() {
  const xlsxPath = resolveXlsxPath(process.argv);
  const args     = parseArgs(process.argv);
  const allRows  = readXlsx(xlsxPath);

  const pending = allRows.filter(row => {
    if (!row["#"] || !row["LinkedIn URL"] || !row["Personalised LinkedIn Message"]) return false;
    if (row["Contacted?"]) return false;
    if (args.nums) return args.nums.includes(Number(row["#"]));
    return Number(row["#"]) >= args.from;
  });

  const slice = pending.slice(0, args.limit === Infinity ? pending.length : args.limit);

  const targets = slice.map(row => {
    const rawMsg = (row["Personalised LinkedIn Message"] || "").trim();
    const needsReframe = rawMsg.length > LI_NOTE_LIMIT;
    return {
      num:          row["#"],
      name:         row["Name"],
      company:      row["Company"],
      role:         row["Role"],
      city:         row["City"],
      url:          row["LinkedIn URL"],
      msg:          rawMsg,           // always full original — agent reframes if needed
      msg_len:      rawMsg.length,
      needs_reframe: needsReframe,
      note: needsReframe
        ? `Message is ${rawMsg.length} chars — reframe to ≤${LI_NOTE_LIMIT - 1} chars, same pitch, same CTA.`
        : null,
    };
  });

  const overLimit = targets.filter(t => t.needs_reframe).length;

  console.log(JSON.stringify({
    total_pending:  pending.length,
    this_batch:     targets.length,
    needs_reframe:  overLimit,
    xlsx_path:      xlsxPath,
    targets,
    instructions: [
      `LinkedIn note hard cap: ${LI_NOTE_LIMIT} chars`,
      "",
      "For EACH target in targets[]:",
      "  1. Navigate to target.url in Chrome",
      "  2. Find Connect button:",
      "     - If 'Connect' visible → click it",
      "     - If 'More' visible → click More → click Connect",
      "     - If 'Pending' → log already_pending, skip",
      "     - If only 'Message' → log already_connected, skip",
      "  3. In modal: click 'Add a note'",
      "     - Check monthly quota shown in modal. If 0 left → cancel, switch to no-note skill",
      "  4. Prepare message:",
      `     - If needs_reframe=true: rewrite to ≤${LI_NOTE_LIMIT - 1} chars, keep pitch + CTA`,
      "     - If needs_reframe=false: use msg as-is",
      "  5. Type message into note textarea",
      "  6. Verify character counter ≤ 200 / 200",
      "  7. Click Send. Confirm toast: 'Invitation sent to [Name].'",
      "  8. Log: { num, name, company, status: 'sent'|'failed'|..., note_used }",
      "",
      "PARALLEL: up to 5 contacts simultaneously.",
      "After ALL done: run update-contacted.py to mark xlsx.",
    ].join("\n"),
  }, null, 2));
}

try {
  main();
} catch (err) {
  console.error(JSON.stringify({ error: err.message }));
  process.exit(1);
}
