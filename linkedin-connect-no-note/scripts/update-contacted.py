"""
Mark contacts as contacted in your Excel tracker (MASTER LIST sheet).

Setup:
  pip install openpyxl

Configuration (in order of priority):
  1. Pass --xlsx /path/to/file.xlsx
  2. Set XLSX_PATH environment variable
  3. Default: looks two levels up for Surya_MASTER_Contacts.xlsx

Usage:
  python update-contacted.py 2 5 9
  python update-contacted.py --json results.json
  python update-contacted.py --json results.json --xlsx /path/to/contacts.xlsx

results.json format: [{"num": 1, "status": "sent"}, ...]
Only rows with status="sent" or status="sent_no_note" are marked.
"""
import sys, json, os, datetime
from pathlib import Path

try:
    import openpyxl
except ImportError:
    print("ERROR: openpyxl not installed. Run: pip install openpyxl")
    sys.exit(1)

TODAY = datetime.date.today().strftime("%Y-%m-%d")


def resolve_xlsx_path(argv):
    if "--xlsx" in argv:
        idx = argv.index("--xlsx")
        return argv[idx + 1]
    if os.environ.get("XLSX_PATH"):
        return os.environ["XLSX_PATH"]
    # Default: 2 levels up from scripts/ folder
    default = Path(__file__).parent.parent.parent / "Surya_MASTER_Contacts.xlsx"
    return str(default)


def main():
    argv = sys.argv[1:]
    xlsx_path = resolve_xlsx_path(argv)

    if not Path(xlsx_path).exists():
        print(f"ERROR: Excel file not found: {xlsx_path}")
        print("Set XLSX_PATH env var or pass --xlsx /path/to/file.xlsx")
        sys.exit(1)

    wb = openpyxl.load_workbook(xlsx_path)
    if "MASTER LIST" not in wb.sheetnames:
        print(f"ERROR: Sheet 'MASTER LIST' not found. Available: {wb.sheetnames}")
        sys.exit(1)
    ws = wb["MASTER LIST"]
    headers = [c.value for c in ws[1]]

    try:
        num_col       = headers.index("#") + 1
        contacted_col = headers.index("Contacted?") + 1
        date_col      = headers.index("Date") + 1
    except ValueError as e:
        print(f"ERROR: Required column missing: {e}")
        sys.exit(1)

    # Parse which contact numbers to mark
    if "--json" in argv:
        idx = argv.index("--json")
        results = json.load(open(argv[idx + 1], encoding="utf-8"))
        sent_statuses = {"sent", "sent_no_note"}
        nums_to_mark = {r["num"] for r in results if r.get("status") in sent_statuses}
    else:
        nums_to_mark = {int(x) for x in argv if x.isdigit()}

    if not nums_to_mark:
        print("Nothing to mark (no contact numbers provided).")
        return

    updated = []
    for row in ws.iter_rows(min_row=2):
        row_num = row[num_col - 1].value
        if row_num in nums_to_mark:
            row[contacted_col - 1].value = "Y"
            row[date_col - 1].value = TODAY
            updated.append(row_num)

    wb.save(xlsx_path)
    print(f"Marked as contacted ({TODAY}): {sorted(updated)}")
    missing = nums_to_mark - set(updated)
    if missing:
        print(f"WARNING: not found in sheet: {sorted(missing)}")


if __name__ == "__main__":
    main()
