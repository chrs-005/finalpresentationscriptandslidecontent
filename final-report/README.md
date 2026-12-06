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
- [x] Vaghefi et al. reference: confirmed (IEEE Trans. Signal Process. 61(6):1389-1403, 2013, doi 10.1109/TSP.2012.2232664).
- [x] Seat spacing is still assumed (0.5 m x 0.8 m); the report says so (class-test section and Limitations).
- [x] Standards table: kept ISO/IEC 29100, 27001, ISO/IEC/IEEE 29148, Law 81/2018; added IEEE C95.1-2019 and WCAG 2.2 to back the health-and-safety and accessibility constraints.
- [ ] Team read-through of chapters 3 and 5.
- [ ] Resources table "New to learn?" column: confirm each entry with the team.

## Changes on 6 Dec (template and rubric pass)
- Headings renamed to the Moodle LaTeX template: Motivation, Desired Needs, Requirement Specifications / Deliverables (now separate sections), Project Constraints > Technical / Non-Technical Constraints, Applicable Standards, chapter 5 "Progress Description" with Preliminary Design Alternatives and Preliminary Implementation and Testing, Appendix A "List of Resources and Engineering Tools Needed".
- Non-technical constraints now cover all seven template categories (added environmental, sustainability, manufacturability, health and safety, political).
- Executive summary shortened to one page (template limit).
- Session sequence diagram added to chapter 3 (Fig. 3.2).
- Resources table: "New to learn?" column (template asks for it); CVXPY and networkx added.
- Spring Gantt: owners, weekly meetings and milestones; stage gates and fallback described.
- New ALH figures from the final method (`scripts/alh_mle.py`, `scripts/alh_figures.py`): class-test setup (Fig. 5.2), MLE reconstruction map (Fig. 5.4), witness example for seat C8 (Fig. 5.5). The superseded weighted-MDS map figure was removed. Extra figures are generated but not used: `alh_rssi_matrix.png`, `alh_closest_hits.png`, `alh_offsets.png`.
- Shortened: chapter 2 condensed (about 1,150 words cut, all sources and tables kept), duplicated milestone table, workflow figure and "results against specifications" subsection removed, forced page break removed. There is no official length limit (only the one-page executive summary).
- Mid-semester feedback from MSFEA CREATES applied; see `MIDREPORT_FEEDBACK.md` for the 12 comments and the action on each.
