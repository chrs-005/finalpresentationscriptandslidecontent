"""Transcribe filled meeting forms for a readable LaTeX appendix.

Run with Python and pypdf installed. Original PDFs are never modified.
"""
from pathlib import Path
import re
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    ("25 September 2026", "Student brainstorm", "Minutes_01_2026-09-25.pdf"),
    ("30 September 2026", "Problem constraints", "Minutes_02_2026-09-30.pdf"),
    ("6 October 2026", "Social protocol exploration", "Minutes_03_2026-10-06.pdf"),
    ("13 October 2026", "Bluetooth and photo verification", "Minutes_04_2026-10-13.pdf"),
    ("20 October 2026", "Pilot and graph reconstruction", "Minutes_05_2026-10-20.pdf"),
    ("27 October 2026", "Updated protocol and class test", "Minutes_06_2026-10-27.pdf"),
]
ESCAPE = {
    "\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$",
    "#": r"\#", "_": r"\_", "{": r"\{", "}": r"\}",
    "~": r"\textasciitilde{}", "^": r"\textasciicircum{}",
}

def tex(value):
    value = str(value).replace("\r\n", "\n").replace("\r", "\n")
    value = value.replace("–", "--").replace("—", "---").replace("’", "'")
    paragraphs = re.split(r"\n\s*\n", value.strip())
    return "\n\n".join("".join(ESCAPE.get(c, c) for c in re.sub(r"\s+", " ", p)) for p in paragraphs)

def main():
    output = ["% Generated from original PDF field values by scripts/prepare_minutes.py.\n"]
    for date, title, filename in SOURCES:
        fields = PdfReader(ROOT / "minutes" / filename).get_fields() or {}
        get = lambda key: fields.get(key, {}).get("/V", "")
        output += [r"\clearpage", "\\section{" + tex(date) + "}", r"\begingroup\footnotesize",
                   "\\textbf{" + tex(title) + "}\\par"]
        caller = "Students" if str(get("Group1")) == "/Choice1" else "Advisor"
        time = str(get("Time")) + " " + str(get("Dropdown2"))
        output += [
            r"\noindent\begin{tabularx}{\textwidth}{@{}P{2.1cm}YP{2cm}Y@{}}",
            "Meeting \\# & " + tex(get("Minutes Number")) + " & Time & " + tex(time) + r"\\",
            "Duration & " + tex(get("Duration")) + " & Called by & " + caller + r"\\",
            r"\end{tabularx}",
            "\\textbf{Minutes taker:} " + tex(get("Minutes Taker")) + r"\par",
            "\\textbf{Attendees:} " + tex(get("Attendees")) + r"\par",
            r"\subsection*{Main discussions}",
            tex(get("Briefly summarize the main discussions during the meeting")),
            r"\subsection*{Conclusions}",
            tex(get("Briefly summarize the conclusions drawn regarding the abovementioned discussions")),
            r"\subsection*{Assigned tasks}",
            r"\begin{longtable}{@{}P{8.7cm}P{3.4cm}P{2.6cm}@{}}",
            r"\toprule Task & Student(s) & Deadline\\\midrule\endhead",
        ]
        for suffix in ["", "Row2", "Row3", "Row4"]:
            task = get("Assigned Task  Per Student" + suffix)
            if not task:
                continue
            name = get("Student" if not suffix else "Name of the Student" + suffix)
            name = ", ".join(str(name).splitlines())
            output.append(tex(task) + " & " + tex(name) + " & " + tex(get("Deadline" + suffix)) + r"\\")
        output += [r"\bottomrule\end{longtable}", r"\endgroup"]
    destination = ROOT / "report-assets" / "minutes" / "meeting-records.tex"
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text("\n".join(output) + "\n", encoding="utf-8")
    print(destination.relative_to(ROOT))

if __name__ == "__main__":
    main()