# MSFEA CREATES feedback on the mid-semester report, and how the final report applies it

Source: annotated PDF from MSFEA CREATES (12 comments: one overall note, 11 highlights). It contained no tracked wording changes.
The criteria are purpose and audience, content and evidence, organization, writing, tables and figures, and format.

## What they liked (kept in the final report)
- The problem definition separates person, account and device.
- Each literature topic ends with what carries over to this project.
- The analysis is honest: it tests our own threshold against the false-acceptance target and replaces earlier, more optimistic figures with newer ones.
- The progress chapter is clear about what has and has not been achieved.

## Comments and actions
| # | Criterion | Comment | Final report action |
|---|---|---|---|
| 1 | Overall | Reduce repetition; strengthen privacy and ethics; Table 4.1 had only 2 privacy specs | Repeated plans replaced by cross-references; new Section 3.5 *Data Protection and Research Ethics*; privacy specs R13-R16 added |
| 2 | Purpose and audience | The introduction should open with the problem and objective, then the origin | Section 1.1 now opens with credential vs person and the objective; the EECE 331 origin comes later |
| 3 | Organization | Meeting-by-meeting history does not belong in the introduction | Kept out of the introduction; dates live in the design-iterations table and Appendix C (the separate milestone table was removed as a duplicate) |
| 4 | Format | F/G/U/P/D prefixes were undefined and out of order | One prefix (R1-R16) in order, grouped under five labelled category rows |
| 5 | Writing | Limitation disclaimers repeated throughout | Scope stated once per section; the full list is only in the Limitations section |
| 6 | Organization | Class-test plan written twice, with no heading | Spring test plan kept only in Table B.1; conclusion and summary point to it |
| 7 | Content and evidence | Show how each option meets C1-C10 | Table 5.2 columns tagged with C1, C4, C5, C6; mapping explained in the text |
| 8 | Tables and figures | Style labels A, B, F... had gaps | Styles are listed by name, not letters |
| 9 | Writing | Device roles unclear; team members named | Dry run now gives each device's role; no team names in the method text |
| 10 | Tables and figures | Heatmap: small text, internal title, "your seat" | Redrawn from raw data (`scripts/pilot_heatmap.py`): no internal title, "Broadcaster", larger range text; internal title and footnote also removed from Figs 5.2 and 5.3 |
| 11 | Tables and figures | Introduce, present, interpret every visual | Intro sentence added before every table and figure that lacked one; interpretation sentences added after the constraint, standards, collection and schedule visuals |
| - | Overall | Open the executive summary with the core problem | Executive summary now opens with "credential/device vs person" |
| - | Overall | Cite Law 81/2018 and ISO/IEC 29100; state ethics approval | Both cited and applied in Section 3.5; AUB IRB approval is a spring gate (R16, Table B.1) |

## To confirm with the team
- R14: session data kept pseudonymized until course end (team decision: needed for clique detection and algorithm refinement); confirm with AUB IRB.
- R16: confirm which AUB IRB track applies to the spring trials.
