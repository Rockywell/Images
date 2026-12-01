"""Build original 32x32 semantic UI glyph PNGs from their checked-in pixel grids."""
from pathlib import Path
import json
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1] / "assets" / "semantic-icons"
def rgb(value):
    return bytes.fromhex(value.removeprefix("#")) + b"\xff"

def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))

def png(rows, colors):
    colors = {**dict(zip("iah", map(rgb, colors))), "x": rgb("#1d1727"), "o": rgb("#ff8254"), "d": rgb("#fff6df"), "t": rgb("#eee5d4"), ".": b"\0"*4}
    w, h = max(map(len, rows)), len(rows)
    if w > 16 or h > 16:
        raise ValueError("icon pixel grid exceeds 16x16")
    xoff, yoff = (16-w)//2, (16-h)//2
    raw = bytearray()
    for y in range(16):
        row = rows[y-yoff] if yoff <= y < yoff+h else ""
        line = b"\0" + b"".join(colors[row[x-xoff] if xoff <= x < xoff+len(row) else "."]*2 for x in range(16))
        raw.extend(line*2)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 32, 32, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")

if __name__ == "__main__":
    chart = json.loads((ROOT / "pixels.json").read_text())
    for name, pattern in sorted(chart.items()):
        if not name.isascii() or not name.isalpha():
            raise ValueError("invalid icon file key")
        (ROOT / (name + ".png")).write_bytes(png(pattern["grid"], pattern["palette"]))
