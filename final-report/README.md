# EECE 501 final report (fall)

Draft of the fall-semester final report for Project 10, due on Moodle **Sun 6 Dec 2026, 23:59**.

- **PDF:** `FYP_Final_Report.pdf` (copy of the latest build)
- **Source:** `main.tex` + `chapters/`, bibliography in `references.bib`, figures in `figures/`
- **Build:** run `latexmk -pdf main.tex` in this folder, then copy `main.pdf` to `FYP_Final_Report.pdf`

Structure follows the course template and the final-report rubric (`../course/rubrics/2_Final_Report_Rubric.pdf`):

| Chapter | Rubric items covered |
|---|---|
| Executive summary | Executive summary |
| 1 Introduction | Needs and motivation, research questions, must / must-not constraints |
| 2 Technical background | Research, literature review, gap table, novelty check |
| 3 Methodology | Protocol, reconstruction model (MLE with offsets), metrics, specs R1–R12, deliverables |
| 4 Constraints and standards | Technical and non-technical constraints (quantified), standards |
| 5 Alternatives, implementation, testing | Design alternatives, decisions, iterations, pilot, class test, 20-algorithm benchmark |
| 6 Conclusion | Achievements, spring plan |
| Appendices | Resources, schedule (fall + spring Gantt), all 9 meeting minutes |

Built from the mid-semester report (`../mid-report/`), `../PROJECT_CONTEXT.md`, `../SLIDES.md`, the experiment results and the minutes.
`figures/minutes/` holds flattened copies of `../minutes/*.pdf` (the originals are PDF forms whose text does not render when embedded).

## Check before submitting
- [ ] Vaghefi et al. reference (`vaghefi2013` in `references.bib`): confirm volume/issue/year on IEEE Xplore; page numbers were left out.
- [ ] Seat spacing is still assumed (0.5 m × 0.8 m); the report says so.
- [ ] Standards table cites ISO/IEC 29100, ISO/IEC 27001, ISO/IEC/IEEE 29148 and Lebanese Law 81/2018; keep or trim.
- [ ] Team read-through of chapters 3 and 5.
