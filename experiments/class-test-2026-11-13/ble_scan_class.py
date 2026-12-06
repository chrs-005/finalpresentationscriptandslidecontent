"""In-class BLE scanner (Nov 2026 test): logs signal strength of every nearby device.

Setup (once):   pip install bleak
Run:            python ble_scan_class.py <laptop> <listening seat> <run> [seconds]
Example:        python ble_scan_class.py A C10 run1 30

- Saves EVERY device heard (nothing is filtered out), so no phone is lost
  if it shows a wrong name. Filtering happens later, in the analysis.
- On screen it lists the phones whose name looks like a seat code (A1 to G15).
- Readings are appended to class_test.csv in the folder you run it from.
"""
import asyncio, csv, re, sys
from datetime import datetime
from bleak import BleakScanner

if len(sys.argv) < 4:
    sys.exit("Usage: python ble_scan_class.py <laptop> <listening seat> <run> [seconds]   e.g. A C10 run1")
laptop, seat, run = sys.argv[1], sys.argv[2].upper(), sys.argv[3]
SECONDS = int(sys.argv[4]) if len(sys.argv) > 4 else 30
OUT = "class_test.csv"
# Seats: rows A to G, seats 1-19 (row G: 1-15). Accepts A1, c12, G 15, B-7.
SEAT_CODE = re.compile(r"^\s*[A-Ga-g]\s*-?\s*(1[0-9]|[1-9])\s*$")


async def main():
    readings = {}  # address -> [name, [rssi, ...]]

    def seen(device, adv):
        name = adv.local_name or device.name or "?"
        entry = readings.setdefault(device.address, [name, []])
        if entry[0] == "?" and name != "?":
            entry[0] = name
        entry[1].append(adv.rssi)

    start = datetime.now().isoformat(timespec="seconds")
    print(f"Laptop {laptop} at {seat}, {run}: listening for {SECONDS} s ...")
    async with BleakScanner(detection_callback=seen):
        await asyncio.sleep(SECONDS)

    rows = []
    for addr, (name, rssis) in readings.items():
        s = sorted(rssis)
        rows.append((s[len(s) // 2], sum(rssis) / len(rssis), name, addr, rssis))
    rows.sort(reverse=True)

    phones = [r for r in rows if SEAT_CODE.search(r[2])]
    print(f"\nHeard {len(rows)} devices; {len(phones)} have a seat-code name.\n")
    print(f"{'median':>7}  {'n':>3}  name")
    for med, avg, name, addr, rssis in phones:
        print(f"{med:7d}  {len(rssis):3d}  {name}")

    with open(OUT, "a", newline="") as f:
        w = csv.writer(f)
        if f.tell() == 0:
            w.writerow(["start_time", "laptop", "listen_seat", "run", "seconds", "name",
                        "looks_like_seat_code", "address", "median_rssi", "avg_rssi",
                        "n", "all_rssi"])
        for med, avg, name, addr, rssis in rows:
            w.writerow([start, laptop, seat, run, SECONDS, name,
                        bool(SEAT_CODE.search(name)), addr, med, round(avg, 1),
                        len(rssis), " ".join(map(str, rssis))])
    print(f"\nSaved {len(rows)} rows to {OUT}")


asyncio.run(main())
