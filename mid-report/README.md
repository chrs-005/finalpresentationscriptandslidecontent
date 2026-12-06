# FYP Mid-Semester Report

LaTeX report for **Project 10: Privacy-Preserving Presence Verification**,
AUB EECE 501, 31 October 2026.

## Read or edit

- Main source: [`main.tex`](main.tex).
- Chapters: [`chapters/`](chapters/), following the supplied fall report template.
- Bibliography: [`references.bib`](references.bib).
- Pending technical items: [`OPEN_ITEMS.md`](OPEN_ITEMS.md).
- Radio data and scripts: [`data/`](data/) and [`scripts/`](scripts/)
  (`fit_pilot.py`, `sim_reconstruction.py`).
- Compiled report: [`output/pdf/FYP_Midsemester_Report.pdf`](output/pdf/FYP_Midsemester_Report.pdf).
- Classroom Bluetooth test (ALH, 13 Nov 2026): report, meeting slides, code and anonymised data in
  [`class_test_2026-11-13/`](class_test_2026-11-13/).

The report covers the executive summary, motivation, literature, methodology,
requirements, constraints/standards, alternatives, progress, evaluation plan,
resources, the project schedule, and six meeting records. The introduction states the agreed must/must-not
constraints and describes the initial inspiration from Prof. Bazzi's EECE 331 attendance-taking attempt and the broader recurrent-meeting scope. It does not
present theoretical voting examples as measured project results.

## Build

Compile **from the repository root**. With a standard TeX distribution:

```sh
latexmk -pdf -interaction=nonstopmode -halt-on-error main.tex
```

Or use Tectonic, which runs the required bibliography and cross-reference passes:

```sh
tectonic main.tex
```

Both commands create `main.pdf`; copy that file to
`output/pdf/FYP_Midsemester_Report.pdf` when publishing a reviewed build.
The required packages are declared in the preamble. Overleaf users can upload
the repository files and select `main.tex` as the main document, with pdfLaTeX.
The ZIP's obsolete bundled style files are intentionally not copied into the
build path; current TeX packages provide those functions.

## Source records and meeting forms

The original rubric, template PDFs/ZIP, and `minutes/` are preserved. Readable
transcriptions in `report-assets/minutes/meeting-records.tex` preserve filled
form values without the overlapping fields present in some source PDFs.
Regenerate them after changing source minutes:

```sh
python -m pip install pypdf
python scripts/prepare_minutes.py
```

Build intermediates, local tools, and working notes are excluded from Git.
The source documents and compiled report are versioned.

## Experimental results

The report distinguishes the radio pilot, preliminary reconstruction simulation,
and 30 October dry run from planned attendance trials. The pending technical
items list the data and scoring definitions needed for reproducibility.
