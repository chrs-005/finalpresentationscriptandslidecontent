"""BLE pilot scanner: logs signal strength (RSSI) of nearby devices to a CSV.

Setup (once):   pip install bleak
Run:            python ble_scan.py "test1 1seat hand"
                (the quoted label is saved with every reading)

Scans for 10 seconds, prints every device it heard (strongest first),
and appends the readings to pilot_readings.csv in the same folder.
Find the broadcasting iPhone by its name (e.g. the LightBlue virtual
device name) and keep an eye on that row.
"""
import asyncio, csv, sys, time
from datetime import datetime
from bleak import BleakScanner

SECONDS = 10
label = sys.argv[1] if len(sys.argv) > 1 else "unlabelled"
# Optional 2nd argument: only keep devices whose name contains these words,
# e.g.  python ble_scan.py "t1 1seat hand" "PILOT,tati"
only = [w.strip().lower() for w in sys.argv[2].split(",")] if len(sys.argv) > 2 else []

async def main():
    readings = {}  # address -> (name, [rssi, ...])

    def seen(device, adv):
        name = adv.local_name or device.name or "?"
        entry = readings.setdefault(device.address, [name, []])
        if entry[0] == "?" and name != "?":
            entry[0] = name
        entry[1].append(adv.rssi)

    async with BleakScanner(detection_callback=seen):
        await asyncio.sleep(SECONDS)

    rows = []
    for addr, (name, rssis) in readings.items():
        if only and not any(w in name.lower() for w in only):
            continue
        avg = sum(rssis) / len(rssis)
        rows.append((avg, name, addr, rssis))
    rows.sort(reverse=True)

    print(f"\n{label} — {len(rows)} devices heard in {SECONDS}s\n")
    print(f"{'avg dBm':>8}  {'n':>3}  name")
    for avg, name, addr, rssis in rows[:15]:
        print(f"{avg:8.1f}  {len(rssis):3d}  {name}  ({addr})")

    with open("pilot_readings.csv", "a", newline="") as f:
        w = csv.writer(f)
        if f.tell() == 0:
            w.writerow(["time", "label", "name", "address", "avg_rssi", "n", "all_rssi"])
        now = datetime.now().isoformat(timespec="seconds")
        for avg, name, addr, rssis in rows:
            w.writerow([now, label, name, addr, round(avg, 1), len(rssis),
                        " ".join(map(str, rssis))])
    print("\nSaved to pilot_readings.csv")

asyncio.run(main())