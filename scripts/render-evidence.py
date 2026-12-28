"""Render project visuals from QuestaSim VCD captures and the FIR golden coefficients."""

import argparse
from pathlib import Path
from xml.etree import ElementTree as ET

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch
import numpy as np


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "static/assets"
DOWNLOADS = ROOT / "static/downloads"
DARK = "#1c1736"
LAVENDER = "#c5adff"
TEAL = "#85dfcc"
PALE = "#ede4ff"
MONO = "DejaVu Sans Mono"


def save(figure, filename):
    figure.savefig(ASSETS / filename, dpi=140, pil_kwargs={"quality": 92})
    plt.close(figure)


def read_vcd(path):
    """Read scalar and vector changes, retaining times in the 1 ps capture units."""
    data = {}
    keys = {}
    time = 0
    for line in path.read_text().splitlines():
        if line.startswith("$var "):
            _, _, width, key, name, *suffix = line.split()
            if width == "1" and suffix[0].startswith("["):
                name += suffix[0]
            keys[key] = name
            data[name] = []
        elif line.startswith("#"):
            time = int(line[1:])
        elif line.startswith("b"):
            value, key = line[1:].split()
            if key in keys:
                data[keys[key]].append((time, value))
        elif line[:1] in {"0", "1", "x", "z"} and line[1:] in keys:
            data[keys[line[1:]]].append((time, line[0]))
    return data


def as_signed(bits):
    value = int(bits, 2)
    return value - 65536 if value >= 32768 else value


def render_wave(filename, title, subtitle, signals, window, unit, filename_out):
    data = read_vcd(DOWNLOADS / filename)
    figure = plt.figure(figsize=(10.6, 4.65), facecolor=DARK)
    figure.text(0.075, 0.91, title, color=PALE, fontsize=21, fontweight="bold")
    figure.text(0.077, 0.847, subtitle, color="#b7a8da", fontsize=10, family=MONO)
    left, right = window
    lower, upper = 0.17, 0.76
    height = (upper - lower) / len(signals)
    for index, (signal, color, analog) in enumerate(signals):
        axes = figure.add_axes([0.218, upper - (index + 1) * height, 0.68, height * 0.91])
        axes.set_facecolor(DARK)
        # The last value at each timestamp is the settled value after delta cycles.
        samples = [(t / unit[0], v) for t, v in dict(data[signal]).items()]
        previous = next((v for t, v in reversed(samples) if t <= left), "x")
        visible = [(left, previous)] + [(t, v) for t, v in samples if left < t <= right]
        visible.append((right, visible[-1][1]))
        x, values = zip(*visible)
        convert = as_signed if analog else int
        y = [convert(value) if set(value) <= {"0", "1"} else np.nan for value in values]
        axes.step(x, y, where="post", linewidth=1.7, color=color)
        if not analog:
            axes.set_ylim(-0.42, 1.42)
            rising = [t for (t, v), (next_t, _) in zip(visible[1:], visible[2:])
                      if v == "1" and next_t - t < (right - left) / 200]
            if rising:
                axes.scatter(rising, [1] * len(rising), color=color, s=9, zorder=3)
        axes.set_xlim(left, right)
        axes.set_yticks([])
        axes.set_ylabel(signal, rotation=0, labelpad=13, loc="center",
                        color=PALE, fontsize=9.2, family=MONO).set_ha("right")
        axes.grid(axis="x", color="#3b3155", linewidth=0.65)
        axes.tick_params(axis="x", colors="#b7a8da", length=2, labelsize=9)
        for spine in axes.spines.values():
            spine.set_visible(False)
        if index < len(signals) - 1:
            axes.set_xticklabels([])
        else:
            axes.set_xlabel("Simulation time (" + unit[1] + ")", color="#b7a8da", fontsize=9)
    save(figure, filename_out)


def response_plot(coeff_path):
    words = [int(line, 16) for line in coeff_path.read_text().splitlines()]
    taps = np.array([word - 65536 if word >= 32768 else word for word in words]) / 32768
    frequency = np.linspace(0, 0.5, 2048)
    response = np.exp(-2j * np.pi * frequency[:, None] * np.arange(len(taps))) @ taps
    magnitude = np.maximum(20 * np.log10(np.maximum(abs(response), 1e-6)), -83)
    figure, axes = plt.subplots(figsize=(10.6, 4.65), facecolor=DARK)
    figure.subplots_adjust(left=0.115, right=0.92, bottom=0.19, top=0.73)
    figure.text(0.075, 0.91, "Fixed-point FIR response", color=PALE, fontsize=21, fontweight="bold")
    figure.text(0.077, 0.846, "16 Q15 TAPS  /  COEFFICIENTS FROM PYTHON GOLDEN MODEL",
                color="#baabd7", fontsize=10, family=MONO)
    axes.set_facecolor(DARK)
    axes.grid(color="#3b3155", linewidth=0.7)
    axes.plot(frequency, magnitude, color=LAVENDER, linewidth=2.1)
    axes.fill_between(frequency, magnitude, -85, color="#9672ff", alpha=0.17)
    axes.axvline(0.18, color=TEAL, linestyle="--", linewidth=1)
    axes.set(xlim=(0, 0.5), ylim=(-85, 5), xlabel="Normalized frequency (cycles/sample)", ylabel="Magnitude (dB)")
    axes.tick_params(colors=PALE, labelsize=9)
    axes.xaxis.label.set_color(PALE)
    axes.yaxis.label.set_color(PALE)
    for spine in axes.spines.values():
        spine.set_color("#625276")
    save(figure, "fir-response.webp")


def diagram(file, title, subtitle, nodes, edges, palette, editable=False):
    bg, foreground, line, fill, border = palette
    figure, axes = plt.subplots(figsize=(10.6, 4.65), facecolor=bg)
    axes.set_position([0, 0, 1, 1])
    axes.set(xlim=(0, 1060), ylim=(0, 465))
    axes.axis("off")
    for x in range(26, 1060, 31):
        axes.axvline(x, color=line, lw=0.45, alpha=0.24, zorder=0)
    for y in range(18, 465, 31):
        axes.axhline(y, color=line, lw=0.45, alpha=0.24, zorder=0)
    axes.text(58, 408, title, color=foreground, fontsize=23, fontweight="bold", va="center")
    axes.text(60, 368, subtitle, color=foreground, fontsize=9.5, family=MONO, va="center")
    for _, (x, y, width, height, name, detail) in nodes.items():
        patch = FancyBboxPatch((x, y), width, height, boxstyle="round,pad=0.7,rounding_size=12",
                               ec=border, fc=fill, linewidth=1.4, zorder=2)
        axes.add_patch(patch)
        axes.text(x + width / 2, y + height * 0.61, name, color=foreground,
                  ha="center", va="center", fontsize=14, fontweight="bold", zorder=3)
        axes.text(x + width / 2, y + height * 0.31, detail, color=foreground,
                  ha="center", va="center", fontsize=8.5, family=MONO, zorder=3)
    for source, target, first, last in edges:
        axes.add_patch(FancyArrowPatch(first, last, color=border, linewidth=1.5,
                                       arrowstyle="-|>", mutation_scale=12, zorder=1))
    save(figure, file)
    if editable:
        write_drawio(title, subtitle, nodes, edges, palette)


def write_drawio(title, subtitle, nodes, edges, palette):
    bg, foreground, _, fill, border = palette
    wrapper = ET.Element("mxfile", host="app.diagrams.net")
    page = ET.SubElement(wrapper, "diagram", name="Digital PHY", id="ucie-phy")
    model = ET.SubElement(page, "mxGraphModel", dx="1070", dy="465", grid="1", gridSize="10",
                          page="1", pageWidth="1060", pageHeight="465", background=bg)
    root = ET.SubElement(model, "root")
    ET.SubElement(root, "mxCell", id="0")
    ET.SubElement(root, "mxCell", id="1", parent="0")

    def vertex(key, value, x, y, width, height, style):
        node = ET.SubElement(root, "mxCell", id=key, value=value, style=style, vertex="1", parent="1")
        args = {"x": str(x), "y": str(y), "width": str(width), "height": str(height), "as": "geometry"}
        ET.SubElement(node, "mxGeometry", **args)

    vertex("title", title, 58, 31, 945, 53, f"text;align=left;fontSize=34;fontStyle=1;fontColor={foreground};")
    vertex("subtitle", subtitle, 58, 87, 945, 26, f"text;align=left;fontSize=14;fontColor={foreground};")
    for key, (x, y, width, height, name, detail) in nodes.items():
        style = f"rounded=1;arcSize=14;whiteSpace=wrap;html=1;fillColor={fill};strokeColor={border};fontColor={foreground};fontSize=16;"
        vertex(key, f"<b>{name}</b><br><font style='font-size:11px'>{detail}</font>", x, 465 - y - height, width, height, style)
    for index, (source, target, _, _) in enumerate(edges):
        edge = ET.SubElement(root, "mxCell", id=f"link-{index}", source=source, target=target,
                             style=f"edgeStyle=orthogonalEdgeStyle;rounded=0;endArrow=block;strokeColor={border};",
                             edge="1", parent="1")
        ET.SubElement(edge, "mxGeometry", relative="1", **{"as": "geometry"})
    ET.ElementTree(wrapper).write(DOWNLOADS / "ucie-phy.drawio", encoding="utf-8", xml_declaration=True)


def render_diagrams():
    dark = (DARK, "#f3ebff", "#54466d", "#322657", "#bca3ff")
    peach = ("#fbefea", "#422e3d", "#e9c7bc", "#fff8f4", "#ac617a")
    blue = ("#eaf0fa", "#243152", "#a8b9da", "#f5f8ff", "#657eb1")
    ucie = {
        "adapter": (57, 164, 200, 94, "Adapter", "RAW DIE-TO-DIE"),
        "sm": (374, 241, 264, 85, "MainSM", "RDI STATE + LINK TRAINING"),
        "sb": (374, 137, 264, 85, "Sideband", "TRAINING + REGISTER ACCESS"),
        "mb": (374, 33, 264, 85, "Mainband", "512-BIT FLIT PATH"),
        "partner": (794, 164, 207, 94, "Link partner", "MAINBAND + SIDEBAND")
    }
    diagram("ucie-diagram.webp", "UCIe 3.0 Digital PHY", "STANDARD PACKAGE  /  LOGICAL PHY PARTITIONING",
            ucie, [
                ("adapter", "sm", (257, 241), (374, 278)),
                ("adapter", "sb", (257, 207), (374, 180)),
                ("adapter", "mb", (257, 172), (374, 77)),
                ("sb", "partner", (638, 180), (794, 232)),
                ("mb", "partner", (638, 77), (794, 185))
            ], dark, editable=True)
    diagram("avr-diagram.webp", "ATmega32 firmware stack", "BARE-METAL C  /  REUSABLE PERIPHERAL DRIVERS", {
        "apps": (85, 243, 890, 69, "Application layer", "CALCULATOR  ·  TRAFFIC SIGNAL  ·  ADC / TIMER EXAMPLES"),
        "hal": (85, 146, 890, 69, "Hardware abstraction layer", "LCD  ·  KEYPAD  ·  SEVEN-SEGMENT  ·  LM35"),
        "mcal": (85, 49, 890, 69, "Microcontroller abstraction layer", "GPIO  ·  ADC  ·  TIMER  ·  SPI  ·  USART  ·  TWI")
    }, [("apps", "hal", (530, 243), (530, 215)), ("hal", "mcal", (530, 146), (530, 118))], peach)
    diagram("spi-diagram.webp", "SPI slave + RAM", "HIERARCHICAL UVM  /  PASSIVE ENVIRONMENT REUSE", {
        "spi": (66, 221, 355, 91, "SPI slave", "SERIAL COMMAND + DATA"),
        "ram": (639, 221, 355, 91, "Single-port RAM", "ADDRESSABLE STORAGE"),
        "env": (210, 59, 640, 92, "Wrapper verification environment", "PASSIVE SPI + RAM MONITORS  ·  ASSERTIONS  ·  COVERAGE")
    }, [("spi", "ram", (421, 266), (639, 266)), ("spi", "env", (242, 221), (360, 151)),
        ("ram", "env", (814, 221), (699, 151))], blue)
    diagram("fifo-diagram.webp", "Synchronous FIFO verification", "TRANSACTIONS  /  REFERENCE CHECKS  /  COVERAGE", {
        "stimulus": (65, 142, 260, 117, "Stimulus", "READ / WRITE / RESET"),
        "dut": (400, 142, 260, 117, "FIFO RTL", "DATA + STATUS FLAGS"),
        "checks": (735, 142, 260, 117, "Checks", "SCOREBOARD + COVERAGE")
    }, [("stimulus", "dut", (325, 200), (400, 200)), ("dut", "checks", (660, 200), (735, 200))], blue)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("coefficients", type=Path, help="Hex coefficients emitted by fir_golden_model.py")
    args = parser.parse_args()
    render_diagrams()
    response_plot(args.coefficients)
    render_wave("ucie-sideband.vcd", "UCIe Sideband controller", "QUESTASIM  /  TRAINING + ADAPTER HANDSHAKES",
                [("trn_vld_send", LAVENDER, False), ("adapter_vld_send", TEAL, False),
                 ("mapper_rdy", "#ffcc98", False), ("ser_vld_send", "#9dbaff", False),
                 ("ser_rdy", "#9dbaff", False)],
                (530, 760), (1, "ps"), "ucie-sideband-wave.webp")
    render_wave("uart-loopback.vcd", "APB UART loopback", "QUESTASIM  /  UVM SERIAL TX + RX",
                [("tx_serial", LAVENDER, False), ("rx_serial", TEAL, False),
                 ("irq_tx_done", "#ffcc98", False)],
                (0, 1210), (1e6, "µs"), "uart-wave.webp")
    render_wave("uart-loopback.vcd", "APB select pulses", "QUESTASIM  /  PSEL DETAIL",
                [("PSEL", "#9dbaff", False)], (80, 400), (1e3, "ns"), "uart-apb-wave.webp")
    render_wave("mips-test11.vcd", "MIPS32 SoC integration", "QUESTASIM  /  TEST 11 GPIO + UART LOOPBACK",
                [("PAD[3]", "#ffcc98", False), ("uart_tx", LAVENDER, False), ("uart_rx", TEAL, False)],
                (0, 7080), (1e3, "ns"), "mips-wave.webp")
    render_wave("fir-stream.vcd", "FIR stream backpressure", "QUESTASIM  /  RANDOMIZED DOWNSTREAM STALLS",
                [("s_axis_tvalid", LAVENDER, False), ("s_axis_tready", LAVENDER, False),
                 ("m_axis_tvalid", TEAL, False), ("m_axis_tready", TEAL, False),
                 ("m_axis_tdata", "#ffcc98", True)],
                (3450, 3910), (1e3, "ns"), "fir-wave.webp")


if __name__ == "__main__":
    main()
