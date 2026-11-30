"""Print the `verify: true` specs from the PARTS JSON in index.html as a Markdown checklist.
Usage: python3 tools/list-verify-items.py >> NOTES.md   (or just run it to review)"""
import json
import pathlib

html = (pathlib.Path(__file__).parent.parent / "index.html").read_text()
start_tag = '<script type="application/json" id="parts-zd230">'
body = html.split(start_tag, 1)[1].split("</script>", 1)[0]
data = json.loads(body)

for part_id, part in data["parts"].items():
    for spec in part["specs"]:
        if spec.get("verify"):
            print(f"- [ ] **{part_id} {part['name']}** — {spec['k']}: {spec['v']}")
