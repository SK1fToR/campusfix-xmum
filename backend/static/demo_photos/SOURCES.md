# Demo & Evaluation Reference Photographs — Open-License Sources (`SOURCES.md`)

All 4 reference photographs in `backend/static/demo_photos/` are **real-world, open-licensed photographs** downloaded from **Wikimedia Commons** (NOT AI-generated). Each file has been visually verified to contain **zero human faces, zero watermarks, and zero Personal, Non-Public, or Confidential (PNC) data**, and has been resized to RGB JPEG (`<= 1280px`) with all EXIF/GPS metadata stripped.

| Filename | Real Photograph Description | Author / Creator | Open License | Exact Wikimedia Commons Source URL |
| --- | --- | --- | --- | --- |
| `socket_hazard.jpg` | Real close-up photograph of a burned, charred, and melted white electrical wall receptacle/outlet. Used for Visual-vs-Text Contradiction (`MM-01`) and Mandarin Electrical Hazard (`MM-02`) evaluation. | Karl Palutke | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | https://commons.wikimedia.org/wiki/File:Burned_Receptacle.jpg |
| `corridor_leak.jpg` | Real photograph of severe water-leak staining and moisture damage on an indoor suspended drop-ceiling tile panel above a tiled institutional wall. Used for Malay Cross-Language Water Leak Deduplication (`MM-03`) evaluation. | Atomicdragon136 | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | https://commons.wikimedia.org/wiki/File:Ceiling_water_damage.jpg |
| `projector_fault.jpg` | Real photograph of an electronic display showing static noise and an explicit `"NO SIGNAL"` error warning. Used for Lecturer Classroom AV/Projector Glitch (`MM-04`) evaluation. | Liz Sullivan (`Lazyliz23`) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | https://commons.wikimedia.org/wiki/File:No_Signal_23.JPG |
| `unrelated_coffee.jpg` | Real photograph of an ordinary glass cup of coffee on a saucer over a wooden table, completely unrelated to campus building defects. Used for Stage 1 Spam & Prompt-Injection Guardrail (`MM-05`) evaluation. | Artem Beliaikin | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | https://commons.wikimedia.org/wiki/File:The_cup_of_coffee_on_a_wooden_table_(47939081677).jpg |

## Zero-PNC & Privacy Compliance
- **Zero real XMUM private premises or identifiable individuals:** All photographs depict generic, publicly licensed real-world scenes sourced from Wikimedia Commons.
- **EXIF / GPS Metadata Stripped:** Saved as clean RGB JPEGs without EXIF tags, and additionally re-stripped at runtime by Stage 0 (`backend/app/media.py::preprocess_image()`).
- **Full Attribution:** Author credits and Creative Commons license links are preserved verbatim above in compliance with CC BY / CC BY-SA terms.
