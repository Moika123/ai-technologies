"""Build browser CSS from the editable sources in design/styles.
Install build dependency with: python -m pip install rcssmin==1.3.0
Run from any directory: python scripts/build-styles.py
"""
from pathlib import Path
import sys
import rcssmin

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "design" / "styles"
NAMES = ("styles.css", "home.css", "catalog.css", "assistant-page.css",
         "privacy-page.css", "intro-prerender.css")
check = "--check" in sys.argv
failed = False
for name in NAMES:
    source = (SOURCE / name).read_text(encoding="utf-8-sig")
    result = rcssmin.cssmin(source) + "\n"
    output = ROOT / name
    if check:
        if output.read_text(encoding="utf-8") != result:
            print("Desactualizado:", name)
            failed = True
    else:
        output.write_text(result, encoding="utf-8", newline="\n")
        print(name, len(source.encode()), "->", len(result.encode()), "bytes")
if failed:
    raise SystemExit(1)
