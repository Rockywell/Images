#!/usr/bin/env python3
"""Build edition-bound quality, pool membership, fixed pickup grants, and in-game summaries.

Pass a directory holding the pinned inputs named in build(). Factual
descriptions cover only unconditional entries; never merge synergies, runtime
conditions, or Repentance+ descriptions into Repentance. No runtime fetches.
"""
import hashlib
import json
from collections import defaultdict
from pathlib import Path
import re
import runpy
import sys
from xml.etree.ElementTree import fromstring

ROOT = Path(__file__).resolve().parent.parent
INPUTS = runpy.run_path(str(ROOT / "scripts/build-active-charges.py"))["SOURCES"]
EXTRA = {
    "repentance": {
        "itempools": "0db54b0a57ed38200a7c6365c12ab7cdcf761edc96201d24f414f51eb7df00aa",
        "items_metadata": "16555b88e7ddb6f40d58f509a86711fd05cca250577fa130ef865438ba82a58a",
    },
    "repentance-plus": {
        "itempools": "9261ce14b4b65e15045deaac240c7ac46ccb87e55f455e2b0df95fcee4928ede",
        "items_metadata": "a3f33024c3aa455b5a44cae50ae012a355f86bd7a21366ded592845f1d057bdd",
        "info_display": "d14486644158f03829c5dcdcb49fab1a7619c6a51f3bc8660cb57ad0f9e395e3",
    },
}
POOLS = dict(treasure="Treasure Room", shop="Shop", boss="Boss Room", devil="Devil Room", angel="Angel Room",
    secret="Secret Room", library="Library", shellGame="Shell Game", goldenChest="Golden Chest", redChest="Red Chest",
    beggar="Beggar", demonBeggar="Demon Beggar", curse="Curse Room", keyMaster="Key Master", batteryBum="Battery Bum",
    momsChest="Mom's Chest", greedTreasure="Greed Treasure Room", greedBoss="Greed Boss Room", greedShop="Greed Shop",
    greedCurse="Greed Curse Room", greedDevil="Greed Devil Room", greedAngel="Greed Angel Room",
    greedSecret="Greed Secret Room", craneGame="Crane Game", ultraSecret="Ultra Secret Room", bombBum="Bomb Bum",
    planetarium="Planetarium", oldChest="Old Chest", babyShop="Baby Shop", woodenChest="Wooden Chest", rottenBeggar="Rotten Beggar")
TYPES = {"active":"collectible", "passive":"collectible", "familiar":"collectible", "trinket":"trinket"}

def normalize(value):
    return re.sub(r"[^a-z0-9]", "", value.lower())

# Only explicit pickup grants. Cache flags say which stats the game recalculates,
# not what value it adds. Red-heart refill (hearts) is stored separately in
# half-hearts so it is never confused with a new container or a literal gain.
GRANTS = {"maxhearts": ("redHeartContainers", 2), "soulhearts": ("soulHearts", 2),
          "blackhearts": ("blackHearts", 2), "coins": ("coins", 1),
          "bombs": ("bombs", 1), "keys": ("keys", 1)}

def pickup_grants(items):
    result = {}
    for x in items:
        if TYPES[x.tag] != "collectible":
            continue
        stats = {name: int(x.get(attr,"0"))/units
                 for attr,(name,units) in GRANTS.items() if int(x.get(attr,"0")) != 0}
        heal = int(x.get("hearts","0"))
        if stats or heal:
            result[x.get("id")] = {"stats":stats, **({"redHeartRefillHalfUnits":heal} if heal else {})}
    return result

def build(directory):
    entities = [e for shard in (ROOT / "data/catalog").glob("*.json")
                for e in json.loads(shard.read_text())["entities"] if e["type"] in TYPES.values()]
    result = {}
    for edition, source in INPUTS.items():
        sha = {"items":source["sha256"], **EXTRA[edition]}
        urls = {key: source["url"].replace("items.xml", key+".xml") for key in sha}
        paths = {key:directory / (edition + ("" if key=="items" else "-"+key) + ".xml") for key in sha}
        raw = {key:p.read_bytes() for key,p in paths.items()}
        assert all(hashlib.sha256(v).hexdigest()==sha[k] for k,v in raw.items()), "Input checksum mismatch"
        items = [x for x in fromstring(raw["items"]) if x.tag in TYPES and x.get("id") and x.get("name")]
        ids = {(TYPES[x.tag],x.get("id")) for x in items}
        names = defaultdict(set)
        for x in items:
            name=x.get("name").removeprefix("#").removesuffix("_NAME")
            names[(TYPES[x.tag],normalize(name))].add(x.get("id"))
        mapping = {}
        for e in entities:
            known=re.fullmatch(r"(collectible|trinket):(\d+)",e["id"])
            matches={known[2]} if known and known.groups() in ids else set().union(*(
                names[(e["type"],normalize(n))] for n in (e["name"],*e["aliases"])))
            if len(matches)==1:
                mapping[e["id"]]=("c" if e["type"]=="collectible" else "t")+next(iter(matches))
        quality = {x.get("id"):int(x.get("quality")) for x in fromstring(raw["items_metadata"]) if x.tag=="item" and x.get("quality","").isdigit()}
        pools = defaultdict(list)
        for p in fromstring(raw["itempools"]):
            label=POOLS[p.get("Name")]
            for item in p:
                if item.tag=="Item" and float(item.get("Weight","0"))>0 and label not in pools[item.get("Id")]:
                    pools[item.get("Id")].append(label)
        effects = {}
        if "info_display" in raw:
            for cat in list(fromstring(b"<root>"+raw["info_display"]+b"</root>"))[:2]:
                for x in cat:
                    texts = [" ".join(a.get("text","").split()) for a in x if a.tag=="info" and (set(a.attrib)=={"text"} or (set(a.attrib)=={"text","notcollectible"} and x.tag=="collectible" and a.get("notcollectible")==x.get("id")))]
                    base = [t for t in texts if t and "<" not in t and ">" not in t and len(t)<=240]
                    # Use base and first-copy descriptions, never hidden conditional synergies or game UI markup.
                    if base: effects[("c" if x.tag=="collectible" else "t")+x.get("id")]=list(dict.fromkeys(base))
        result[edition] = {"patch":source["patch"],"sources":urls,"entityIds":mapping,"effects":effects,"pickupGrants":pickup_grants(items),
             "collectibles":{i:[quality.get(i),pools.get(i,[])] for typ,i in sorted(ids) if typ=="collectible"}}
    return result

if __name__ == "__main__":
    (ROOT/"data/item-reference.json").write_text(json.dumps(build(Path(sys.argv[1])),ensure_ascii=False,separators=(",",":"))+"\n")
