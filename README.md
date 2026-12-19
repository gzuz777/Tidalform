# Tidalform — Kochi in motion

An independent, AI-assisted product design study by Athul H.

Explore Kochi, frame a scene, and size a city relief for a 3D printer. The studio uses a Kochi STL and map exported from [TerraPrinter](https://terraprinter.com/) with data by [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

- [Studio](index.html)
- [City tour](scenes.html)
- [Edappally Metro](scenes.html#edappally)

Drag to orbit, use the timeline to pause, and use keys 1–4 for scene detail. Press H for a clean view. The camera button saves a PNG.

The illustrated scenes have simulated motion and approximate architecture. The Edappally study interprets the [station theme](https://www.onmanorama.com/news/kerala/2017/06/08/periyar-aluva-edappally-metro-stations-reflect-kerala-cultural-heritage.html) and [pedestrian links](https://www.flickr.com/photos/kochimetrorail/30368664244). It is independent of Kochi Metro. The studio STL covers a different area. Check exported reliefs in a slicer before printing.

## Run locally

Serve the repository root with a static web server such as `python -m http.server 8000` and open http://localhost:8000/. There is no build step. GitHub Pages can serve the root of main.
