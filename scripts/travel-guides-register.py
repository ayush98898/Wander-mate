# Register every India travel guide in src/content/travel-guides by regenerating
# src/lib/travel-guides-index.ts.
# Usage: python3 scripts/travel-guides-register.py
import os
import re

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
src = os.path.join(root, "src/content/travel-guides")
out = os.path.join(root, "src/lib/travel-guides-index.ts")

slugs = sorted(f[:-3] for f in os.listdir(src) if f.endswith(".ts"))


def ident(slug):
    return "t_" + re.sub(r"[^a-zA-Z0-9]", "_", slug)


body = """/*
 * India travel guides, one file each in src/content/travel-guides.
 * This file is generated: add a guide file, then run
 *   python3 scripts/travel-guides-register.py
 */

import type { TravelGuide } from "@/lib/travel-guides";
"""
body += "".join(f'import {ident(s)} from "@/content/travel-guides/{s}";\n' for s in slugs)
body += "\nexport const travelGuideFiles: TravelGuide[] = [\n" + "".join(f"  {ident(s)},\n" for s in slugs) + "];\n"

with open(out, "w") as f:
    f.write(body)
print(len(slugs), "travel guides registered")
