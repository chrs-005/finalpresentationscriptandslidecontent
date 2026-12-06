"""Class test scanner: records every Bluetooth reading from student phones.

Keeps only devices whose sent name is a seat code like C07 (one letter + 2 digits).
Saves every single reading with its time, so nothing is averaged away.

Setup (once):  pip install bleak
Run:           python ble_class_scan.py B04          (B04 = the seat this laptop sits on)
               python ble_class_scan.py B04 600      (listen 600 seconds = 10 min, the default)
Stop early:    Ctrl + C  (readings so far are kept)

Output: class_<seat>.csv in this folder, one row per reading:
        time, laptop_seat, code, rssi, address
"""
import asyncio, csv, re, sys, time
from datetime import datetime
from bleak import BleakScanner

seat = sys.argv[1].upper() if len(sys.argv) > 1 else "LAPTOP"
SECONDS = int(sys.argv[2]) if len(sys.argv) > 2 else 600
CODE = re.compile(r"^[A-Z][0-9]{2}$")
OUT = f"class_{seat}.csv"

async def main():
    f = open(OUT, "a", newline="")
    w = csv.writer(f)
    if f.tell() == 0:
        w.writerow(["time", "laptop_seat", "code", "rssi", "address"])
    counts = {}

    def cb(device, adv):
        name = (adv.local_name or "").strip().upper()
        if not CODE.match(name):
            return
        w.writerow([datetime.now().isoformat(timespec="milliseconds"), seat, name, adv.rssi, device.address])
        counts[name] = counts.get(name, 0) + 1

    print(f"Laptop at {seat}: listening {SECONDS} s. Saving to {OUT}. Ctrl+C to stop.")
    start = time.time()
    try:
        async with BleakScanner(detection_callback=cb):
            while time.time() - start < SECONDS:
                await asyncio.sleep(10)
                f.flush()
                left = int(SECONDS - (time.time() - start))
                print(f"{left:4d} s left | {len(counts)} codes heard: {' '.join(sorted(counts))}")
    except (KeyboardInterrupt, asyncio.CancelledError):
        pass
    finally:
        f.close()
        print(f"\nDone. {sum(counts.values())} readings from {len(counts)} codes saved to {OUT}")

try:
    asyncio.run(main())
except KeyboardInterrupt:
    pass
