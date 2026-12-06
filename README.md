# Final presentation: content and script

Shared workspace for the EECE 501 final presentation (18 min + 7 min Q&A).

- **`PRESENTATION_TODO.md`**: to-do list before Tuesday (missing template slides, wording to match the final report, Q&A prep). **Read this first.**
- **`SLIDES.md`**: every slide's on-screen text, spoken script and visual. **Start here.**
- **Live deck**: https://claude.ai/artifact/Jc3GpJ4akDYkTBBz36SZ3X (opens only if Christophe has shared it with you; otherwise use `deck/index.html`)
- **`PROJECT_CONTEXT.md`**: the whole project background (progression, midterm, experiments, results, novelty check, spring plan, slide decisions). Read it if anything in the slides is unclear.
- **`deck/`**: the 3D deck. Open `deck/index.html` in Chrome to present. To edit slide text, change `deck/src/slides.js` and rebuild (see `deck/README.md`).
- **`analysis/`**: scripts behind the witness-quality numbers on slide 12. They run on `FYP_algorithm_tests/data/pairwise_rssi_mean_dbm.csv` and import `bench.py` from that folder (now stored in `experiments/algorithm-tests/`).

## Course material and project records (for the presentation and final report)
- **`course/`**: everything from the EECE 501 Moodle page: rubrics, grade weights, templates, deadlines, our presentation slot. **Read `course/README.md` first.**
- **`minutes/`**: all group meeting minutes 1–9 in date order, with a table of what each meeting decided.
- **`progress-reports/`**: weekly progress reports, one folder per teammate (`joey/` has all 9; `tatiana/` and `christophe/` have the copies we had).
- **`mid-report/`**: the full mid-semester report: LaTeX source, compiled PDF (`FYP_Midsemester_Report.pdf`, the version submitted on Moodle), figures, the 13 Nov class-test code, data and report.
- **`experiments/`**: algorithm benchmark code, data and results, and the class-test scanner.
- **`research/`**: project proposal, technical plan, seat-reconstruction summary, reading list.

Every folder of PDFs has a `text/` subfolder with plain-text copies for searching.

## How to review
1. Read `SLIDES.md` top to bottom with a timer, saying the script out loud.
2. Fix things directly in `SLIDES.md` (small wording changes), or open an issue / leave a comment for bigger changes.
3. Tick or add items in the **Open items** list at the bottom.
4. Write your name next to the slides you want to present.
