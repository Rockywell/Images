#!/usr/bin/env python3
# Join only exact relative asset paths from the recovered user-owned published search index.
import json
from pathlib import Path
from urllib.parse import urlsplit, unquote
from collections import defaultdict
import sys

root=Path(__file__).resolve().parents[1]
src=json.loads(Path(sys.argv[1]).read_text())
assert src["workerVersionNumber"]==30 and src["workerModuleSha256"]=="99d71f7ce1c32f41424a9553713efe9778c233f43e188ebda586ea0b2dfcd581"
assets={}
for shard in (root/"data/catalog").glob("*.json"):
    for asset in json.loads(shard.read_text())["assets"]:
        assets[asset["id"]]=asset["entityId"]
corrections=json.loads((root/"data/source/config.json").read_text())["fixes"]
joined=defaultdict(list)
seen=set()
for row in src["records"]:
    url=urlsplit(row["imageUrl"])
    prefix="/gh/Rockywell/Images@v1.0.0/"
    assert url.hostname=="cdn.jsdelivr.net" and url.path.startswith(prefix)
    path=unquote(url.path[len(prefix):])
    path=corrections.get(path,{}).get("path",path)
    assert path in assets, path
    key=row["categoryPath"]+"/"+row["canonicalName"]
    assert key not in seen,key
    seen.add(key)
    joined[assets[path]].append({"sourceKey":key,"fields":row["Stats"]})
assert len(seen)==src["publishedMechanicsEntries"]==1151
out={"source":"Original Book of Revelations mechanics (legacy search index, Worker v30)",
     "edition":None,"inputCount":len(seen),"entityCount":len(joined),"records":dict(sorted(joined.items()))}
(root/"data/legacy-reference.json").write_text(json.dumps(out,ensure_ascii=False,separators=(",",":"))+"\n")
print(f'Recovered {len(seen)} records across {len(joined)} stable entities; no unmatched records.')
