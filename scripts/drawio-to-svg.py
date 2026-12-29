"""Turn the Draw.io diagrams in static/downloads into the themed SVG files in src/diagrams.

Run it after editing one of the diagrams: python3 scripts/drawio-to-svg.py
Shapes need explicit geometry and connections need fixed exit and entry points, as in the current files.
"""

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NAMES = ("mips-soc", "mips-core", "fir-architecture")
# Draw.io stroke colours, and the side of the design each one stands for.
TONES = {"#266a9d": "rtl", "#087e77": "fw", "#6a51a1": "ink", "#92bad7": "neutral"}
# Labels that would sit on a line in the site's fonts, moved by this much.
NUDGES = {"Active / overflow": (9, 0), "Exception / ERET redirect": (-14, 0)}


def number(value):
    return f"{round(value, 1):g}"


def attributes(text):
    return dict(re.findall(r'(\w+)="([^"]*)"', text))


def text(kind, x, y, value, anchor="middle"):
    kind = f' class="{kind}"' if kind else ""
    anchor = f' text-anchor="{anchor}"' if anchor else ""
    return f'<text{kind} x="{number(x)}" y="{number(y)}"{anchor}>{html.escape(value)}</text>'


def label_kind(value):
    # The names between pipeline stages have to fit the gap.
    return "tiny" if re.fullmatch(r"[A-Z]+/[A-Z]+", value) else "small"


def shape(cell, style, value, box):
    """Return the layer a shape belongs to and its markup."""
    x, y, width, height = (box[key] for key in ("x", "y", "width", "height"))
    middle = x + width / 2
    area = f'x="{number(x)}" y="{number(y)}" width="{number(width)}" height="{number(height)}"'
    if style.get("strokeColor") == "none":
        return "text", text(label_kind(value), middle, y + height / 2 + 5, value)
    if style.get("verticalAlign") == "top":
        kind = "neutral" if cell["id"] == "boundary" else "inner"
        return "back", f'<rect class="box {kind}" {area} rx="8"/>' + text("scope", x + 18, y + 28, value, None)
    kind = "plain" if style["fillColor"] == "#ffffff" else TONES[style["strokeColor"]]
    title = re.search(r"<b>(.*?)</b>", value)[1]
    lines = re.search(r"<span[^>]*>(.*?)</span>", value)[1].split("<br>")
    top = y + height / 2 - len(lines) * 19 / 2 + 3
    details = "".join(text("", middle, top + 23 + index * 19, line) for index, line in enumerate(lines))
    return "box", f'<rect class="box {kind}" {area} rx="6"/>' + text("name", middle, top + 2, title) + details


def straighten(points):
    """Snap near misses, so that every segment is horizontal or vertical."""
    path = [points[0]]
    for x, y in points[1:]:
        before_x, before_y = path[-1]
        if abs(x - before_x) < 4:
            x = before_x
        elif abs(y - before_y) < 4:
            y = before_y
        path.append((x, y))
    if len(path) > 2:
        (ax, ay), (bx, by) = path[-2:]
        if abs(ax - bx) >= 4 and abs(ay - by) < 4:
            path[-2] = (ax, by)
        if abs(ay - by) >= 4 and abs(ax - bx) < 4:
            path[-2] = (bx, ay)
    return path


def arrowhead(tip, before):
    dx, dy = tip[0] - before[0], tip[1] - before[1]
    size = max(abs(dx), abs(dy))
    ux, uy = round(dx / size), round(dy / size)
    x, y = tip[0] - ux * 11, tip[1] - uy * 11
    return (f"M{number(tip[0])} {number(tip[1])}L{number(x - uy * 5)} {number(y + ux * 5)}"
            f"L{number(x + uy * 5)} {number(y - ux * 5)}Z")


def connection(cell, style, value, points, shapes):
    def port(end, side):
        box = shapes[cell[end]]
        return (box["x"] + box["width"] * float(style[side + "X"]), box["y"] + box["height"] * float(style[side + "Y"]))

    bends = [(x, y) for x, y, role in points if role != "offset"]
    path = straighten([port("source", "exit"), *bends, port("target", "entry")])
    tone = TONES[style["strokeColor"]].replace("ink", "dim")
    heads = arrowhead(path[-1], path[-2])
    if style.get("startArrow") == "block":
        heads += arrowhead(path[0], path[1])
    line = "M" + "L".join(f"{number(x)} {number(y)}" for x, y in path)
    dash = ' stroke-dasharray="6 5"' if style.get("dashed") == "1" else ""
    yield "edge", f'<path class="line-{tone}" d="{line}"{dash}/><path class="fill-{tone}" d="{heads}"/>'
    if not value:
        return
    # The label sits halfway along the path, plus its own offset.
    segments = list(zip(path, path[1:]))
    lengths = [abs(b[0] - a[0]) + abs(b[1] - a[1]) for a, b in segments]
    left = sum(lengths) / 2
    for (a, b), length in zip(segments, lengths):
        if left <= length:
            x, y = a[0] + (b[0] - a[0]) * left / length, a[1] + (b[1] - a[1]) * left / length
            break
        left -= length
    offset = next(((dx, dy) for dx, dy, role in points if role == "offset"), (0, 0))
    nudge = NUDGES.get(value, (0, 0))
    yield "text", text(label_kind(value), x + offset[0] + nudge[0], y + offset[1] + nudge[1] + 5, value)


def convert(name):
    source = (ROOT / f"static/downloads/{name}.drawio").read_text()
    shapes, connections, parts = {}, [], []
    for match in re.finditer(r"<mxCell ([^>]*?)(?:/>|>(.*?)</mxCell>)", source, re.S):
        cell, body = attributes(match[1]), match[2] or ""
        if cell["id"] in ("0", "1", "title", "subtitle"):
            continue
        style = dict(part.split("=", 1) for part in cell["style"].split(";") if "=" in part)
        value = html.unescape(cell.get("value", ""))
        if cell.get("edge"):
            points = [(float(point["x"]), float(point["y"]), point.get("as"))
                      for point in map(attributes, re.findall(r"<mxPoint ([^>]*)/>", body))]
            connections.append((cell, style, value, points))
            continue
        geometry = attributes(re.search(r"<mxGeometry ([^>]*)", body)[1])
        shapes[cell["id"]] = {key: float(geometry[key]) for key in ("x", "y", "width", "height")}
        parts.append(shape(cell, style, value, shapes[cell["id"]]))
    for item in connections:
        parts.extend(connection(*item, shapes))
    edge = shapes["boundary"]
    view = " ".join(number(value) for value in (edge["x"] - 14, edge["y"] - 14, edge["width"] + 28, edge["height"] + 28))
    body = "\n  ".join(markup for layer in ("back", "edge", "box", "text") for kind, markup in parts if kind == layer)
    target = ROOT / f"src/diagrams/{name}.svg"
    target.write_text(f'<svg class="diagram" xmlns="http://www.w3.org/2000/svg" viewBox="{view}" fill="none">\n  {body}\n</svg>\n')
    print(target.relative_to(ROOT))


for name in NAMES:
    convert(name)
