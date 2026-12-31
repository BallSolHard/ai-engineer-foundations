# Andre's script. It reads Phoenix's logs, and says how many saves failed on each release.
#   python3 week-4/practice/python/failed_saves.py week-4/incident/world/logs.jsonl

import json
import sys

failed = {}
total = {}

with open(sys.argv[1]) as file:
    for line in file:
        entry = json.loads(line)
        if entry["method"] != "POST":
            continue
        release = entry["release"]
        total[release] = total.get(release, 0) + 1
        if entry["status"] >= 500:
            failed[release] = failed.get(release, 0) + 1

for release in total:
    bad = failed.get(release, 0)
    print(f"release {release}: {bad} of {total[release]} saves failed")
