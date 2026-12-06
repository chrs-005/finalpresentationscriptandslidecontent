# Classroom Bluetooth test: ALH, 13 Nov 2026

The in-class test in Prof. Bazzi's class: 39 phones broadcast their seat (`ATT_<seat>`),
34 recorded every phone they heard, giving 1,134 phone pairs with known true seats.

**Main findings**

- Closer phones are louder (about −6 dB each time the distance doubles), but noisy: about 6 dB spread.
- Exact seats can't be recovered: the best method puts phones about 1 m off.
- Finding who sits near you works: the best method (weighted MDS + learned phone loudness)
  finds a phone's real closest neighbour among its 3 picks 83% of the time, against 74% for
  "ask the 3 loudest". It uses no room information.
- Caveat: one session, and the winner was picked as the best of 10 methods on the same data.

## What's here

| Folder | Contents |
| --- | --- |
| `report/` | Full results report (PDF), with all figures and sources |
| `slides/` | Source files of the Nov 17 meeting deck (`deck.json`, `deck.css`, one HTML file per slide) |
| `code/` | Analysis and reconstruction scripts |
| `code/simulation/` | Question-design simulation v2, with the real Bluetooth noise |
| `data/` | Anonymised phone-pair data and result tables |
| `figures/` | All charts and room maps |

The live report and deck are claude.ai artifacts; the PDF and slide files here are copies.
To get the deck as PowerPoint or PDF, use the deck's Share › Export menu.

## Code

| Script | What it does |
| --- | --- |
| `make_pairs.py` | Builds `pairs.csv` from `../data/pairs_anonymised.csv`. **Run this first.** |
| `algos.py` | Runs the 10 neighbour-finding / map methods with generic settings (−60 dBm at 1 m, n = 2) and scores them |
| `anchors.py` | Tests the beacon and lectern calibration ideas |
| `nocal.py` | Checks the best method still works with different starting signal settings |
| `figs.py` | Draws the ALH heatmaps, rebuilt map and accuracy heatmap |
| `reconstruct.py` | Earlier, superseded version of the map methods (used settings fitted on the true distances) |
| `load.py`, `analyze.py` | Read the raw phone recordings and build the pair table. They need the raw files, which are not in the repo (see Data) |
| `geo.py` | Seat code → position in metres (rows 0.8 m apart, about 0.29 m higher per row, seats 0.5 m) |
| `simulation/sim2.py`, `run2.py`, `run3.py` | Question-design simulation v2; results in `data/results2.json`, `data/results3.json` |

Needs Python 3 with `numpy`, `pandas`, `scipy`, `scikit-learn`, `matplotlib`.

```sh
cd class_test_2026-11-13/code
python make_pairs.py
python algos.py
```

## Data and privacy

`data/pairs_anonymised.csv` has one row per (listening phone, broadcasting phone) pair:
the two seat codes, the listener's phone type, the median signal, the number of readings,
and the true distance. It contains **no student names**.

The raw recordings and form responses are **not** in this repo, because their file names
and contents include students' names and phone names. They are kept in the form owner's Google Drive.

## Numbers that are our own choices

- −60 dBm at 1 m: a round starting value, not a published rule (ALH measured about −66; Android's calibration target is −55).
- Seat spacing 0.5 m: not measured yet; 0.3 m gives the same results.
- In the simulation: honest face-spotting accuracy (90% nearby, 5% false "yes"), 5% random tappers,
  and the 2% honest-miss cut-off are guesses until a behavioural test measures them.
