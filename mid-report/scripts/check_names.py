"""Check which name a nearby phone sends.

Shows two names for every device it hears:
  phone name  = the name the system shows (e.g. "Marc's iPhone")
  sent name   = the hidden name inside the signal (e.g. "Marc", from LightBlue)

Setup (once):  pip install bleak
Run:           python check_names.py            (shows everything, 15 seconds)
               python check_names.py marc       (only devices with "marc" in either name)
               python check_names.py marc 30    (listen 30 seconds)
"""
import asyncio, sys
from bleak import BleakScanner

word = sys.argv[1].lower() if len(sys.argv) > 1 else ""
SECONDS = int(sys.argv[2]) if len(sys.argv) > 2 else 15

async def main():
    seen = {}  # address -> dict

    def cb(device, adv):
        d = seen.setdefault(device.address, {"phone": None, "sent": None, "rssi": []})
        if device.name:
            d["phone"] = device.name
        if adv.local_name:
            d["sent"] = adv.local_name
        d["rssi"].append(adv.rssi)

    print(f"Listening for {SECONDS} seconds...")
    async with BleakScanner(detection_callback=cb):
        await asyncio.sleep(SECONDS)

    rows = []
    for addr, d in seen.items():
        names = f"{d['phone'] or ''} {d['sent'] or ''}".lower()
        if word and word not in names:
            continue
        s = sorted(d["rssi"])
        rows.append((s[len(s) // 2], d["phone"] or "-", d["sent"] or "-", len(s), addr))
    rows.sort(reverse=True)

    print(f"\n{'signal':>6}  {'phone name':<25} {'sent name':<20} {'reads':>5}  address")
    for med, phone, sent, n, addr in rows:
        print(f"{med:6d}  {phone[:25]:<25} {sent[:20]:<20} {n:5d}  {addr}")
    if not rows:
        print("Nothing found. Check Bluetooth is on and the virtual device is switched on.")

asyncio.run(main())
