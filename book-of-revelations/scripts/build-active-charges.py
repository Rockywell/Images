#!/usr/bin/env python3
"""Build compact active-item facts from two SHA-256-verified extracted game XMLs.

Usage: python3 scripts/build-active-charges.py REPENTANCE_XML REPENTANCE_PLUS_XML
Get the exact input URLs from SOURCES below. No fetch or dependency is needed
during the production Worker build. Only charge facts are included in the output.
"""
import hashlib
import json
from pathlib import Path
import re
import sys
from xml.etree.ElementTree import fromstring

SOURCES = {
    "repentance": {
        "patch": "1.7.9b",
        "url": "https://raw.githubusercontent.com/Derugon/TBoIR-resources/981154036f62fede2b8e34b033eaf74385dd15ff/1.7.9b.J835/resources-dlc3/items.xml",
        "sha256": "c568f4924b2b2cbe41d97c548445a1037366d0d24112582524bf30c975229086",
    },
    "repentance-plus": {
        "patch": "1.9.7.15",
        "url": "https://raw.githubusercontent.com/Derugon/TBoIR-resources/9927c3ea3502ddd9a01a4eeae24b7938eb8d5f5f/resources/items.xml",
        "sha256": "c21ffd5513bd7da93ab461c4640843d4c445c4a34efd208d877bb45c31bef431",
    },
}

# Names differ only where checked against the stable XML ID and artwork.
NAME_TO_ID = {"brokenshovel1handle":550,"glasscannonbroken":474,"glasscannonfixed":352,"sulfer":556}
ONE_USE = {127,297,347,475,483,515,536,577,622,628,636}
# Unlimited-use items may require a resource or another condition. Zero is
# their normal charge-pip requirement, not a claim they're free to activate.
UNLIMITED = {40,126,133,135,137,177,186,282,290,295,396,434,487,555,623,640,653,710,715}
ROOM_PIPS = {1,2,3,4,6,12}

def classify(item_id, fields):
    kind = fields.get("chargetype", "normal")
    n = int(fields.get("maxcharges", "0"))
    if item_id in {263,286,348,489}:
        return {"kind":"variable","pips":None,"defaultPips":n,"reference":True}
    if item_id in {422,638}:
        return {"kind":"floor","pips":None,"usesPerFloor":3 if item_id==422 else 1,"reference":True}
    if item_id in {611,720}:
        return {"kind":"rooms","pips":n,"minimumPips":1,"reference":True}
    if item_id == 490:
        return {"kind":"rooms","pips":n,"minimumPips":n,"oneUse":True,"reference":True}
    if item_id == 704:
        return {"kind":"damage","pips":None,"reference":True}
    if item_id == 585:
        return {"kind":"special","pips":None,"requirement":n,"unit":"half-soul-hearts","oneUse":True,"reference":True}
    if item_id in {147,323}:
        return {"kind":"special","pips":None,"capacity":n,"unit":"swings" if item_id==147 else "shots","reference":True}
    if item_id in ONE_USE:
        return {"kind":"one-use","pips":None,"reference":True}
    if item_id in UNLIMITED:
        return {"kind":"unlimited","pips":0,"reference":True}
    if kind == "timed" and n > 0:
        return {"kind":"time","pips":None,"cooldownTicks":n}
    if kind == "normal" and n in ROOM_PIPS:
        return {"kind":"rooms","pips":n,"minimumPips":n}
    return None

def normalize(name):
    return re.sub(r"[^a-z0-9]", "", name.lower())

def from_xml(edition, path):
    raw = Path(path).read_bytes()
    if hashlib.sha256(raw).hexdigest() != SOURCES[edition]["sha256"]:
        raise ValueError(f"XML checksum mismatch for {edition}")
    active = fromstring(raw).findall("active")
    official_id = {int(e.get("id")): e.attrib for e in active}
    named = {}
    for n, fields in official_id.items():
        key = normalize(fields["name"].removeprefix("#").removesuffix("_NAME"))
        if key in named:
            raise ValueError(f"Ambiguous XML identity: {key}")
        named[key] = n
    return official_id, named

def main():
    work = Path(__file__).resolve().parents[1]
    paths = sys.argv[1:]
    if len(paths) != 2:
        raise SystemExit(__doc__)
    entries = {}
    entity_ids = {}
    for edition, path in zip(SOURCES, paths):
        official_id, named = from_xml(edition, path)
        edition_data = {}
        for n, fields in official_id.items():
            payload = classify(n, fields)
            if payload:
                edition_data[str(n)] = payload
        for file in sorted((work / "data" / "catalog").glob("*.json")):
            catalog = json.loads(file.read_text())["entities"]
            for entity in catalog:
                if entity.get("type") != "collectible" or entity.get("subtype") != "Active":
                    continue
                key = normalize(entity["name"])
                n = NAME_TO_ID.get(key, named.get(key))
                if n is not None:
                    if entity["id"] in entity_ids and entity_ids[entity["id"]] != n:
                        raise ValueError(f"Edition identity mismatch: {entity['id']}")
                    entity_ids[entity["id"]] = n
        entries[edition] = edition_data
    target = work / "data" / "active-charges.json"
    out = {"schemaVersion":1,"sources":SOURCES,"entityIds":entity_ids,"editions":entries}
    target.write_text(json.dumps(out, sort_keys=True, separators=(",",":")) + "\n")

if __name__ == "__main__":
    main()
