# Experiments

- `algorithm-tests/`: the seat-reconstruction benchmark (code, `data/pairwise_rssi_mean_dbm.csv`, results). Rows and columns are seat codes.
  `data/listener_file_to_seat.csv` is **left out on purpose**: it maps classmates' real names to seats, and this repo is public. Ask Tatiana or Joey for it if you need to re-run something that reads it.
  The scripts in `../analysis/` expect this folder at `/tmp/fyp/FYP_algorithm_tests`; point them here instead.
- `class-test-2026-11-13/ble_scan_class.py`: the laptop BLE scanner used in the 13 Nov class test. The raw scan log is not stored, because it holds device MAC addresses and personal device names. The anonymised pairs, figures and report are in `../mid-report/class_test_2026-11-13/`.
