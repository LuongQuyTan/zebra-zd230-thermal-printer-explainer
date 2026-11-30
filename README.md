# Máy in nhiệt in một con tem như thế nào

An interactive explainer (in Vietnamese) of how a Zebra ZD230 thermal label printer prints one label, drawn like an
engineering sheet: a Three.js line-art cutaway, a phase timeline (Lùi giấy → In → Đẩy → Xé), a print-speed gauge and a
live "how hot is the head" chart.

Click any of the 12 callouts (or a part in the 3D view) to open its detail view: the camera frames the part, the rest of
the machine fades to a ghost, and the left panel explains what the part does in each phase. Tick **Mặt cắt** for an
A–A section cut with hatched faces. Detail views have deep links such as `#chi-tiet-11`.

## Run

Everything is in `index.html` (HTML, CSS and vanilla JS, Three.js from a CDN), so there is no build step.

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765/index.html. Opening the file directly also works.

## Layout

| Path | What it is |
|---|---|
| `index.html` | The page. Part content for detail mode is the JSON block `#parts-zd230`. |
| `NOTES.md` | Build notes, design measurements, and the **Cần kiểm tra** list of specs not yet confirmed. |
| `tools/` | Playwright checks: `test-detail-interactions.mjs`, `shoot-details.mjs`, plus screenshot helpers (`npm install` inside `tools/` first). |

Specs marked `verify: true` in the part data are unconfirmed against Zebra documentation; see `NOTES.md`.
