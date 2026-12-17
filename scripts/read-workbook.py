#!/usr/bin/env python3
"""Read reviewed public fields from the BTC and ETH worksheets of a local XLSX.

Usage: python3 scripts/read-workbook.py workbook.xlsx > holdings.json
Use an Excel file saved after recalculation. Python reads only cached numbers.
No formulas, external links, workbook paths or unreviewed text enter the JSON.
"""
import argparse
from datetime import date, timedelta
import json
import math
import posixpath
import re
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile

M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
RID = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
# Verify the row order before interpreting numbers. Publish only these labels.
LABELS = {
    "BTC": [
        ("GBTC", "Grayscale（灰度）", "美国"),
        ("BTC", "Grayscale（灰度）", "美国"),
        ("IBIT", "BlackRock（贝莱德）", "美国"),
        ("FBTC", "Fidelity（富达）", "美国"),
        ("ARKB", "ARK 21Shares（木头姐）", "美国"),
        ("BITB", "Bitwise", "美国"),
        ("HODL", "VanEck", "美国"),
        ("BRRR", "Valkyrie", "美国"),
        ("BTCO", "Invesco Galaxy", "美国"),
        ("EZBC", "Franklin Templeton（富兰克林邓普顿）", "美国"),
        ("DEFI", "Hashdex Bitcoin ETF", "美国"),
        ("MSBT", "Morgan Stanley（摩根士丹利）", "美国"),
        ("BTCW", "WisdomTree（美国）", "美国"),
        ("BTCW / WBIT", "WisdomTree（全球）", "全球"),
        ("3042 / 83042 / 9042", "華夏比特幣ETF", "香港"),
        ("BRRAP", "博時HashKey比特幣ETF", "香港"),
        ("03439 / 09439", "嘉实比特币现货ETF", "香港"),
        ("BTCC", "Purpose Bitcoin ETF", "加拿大"),
        ("BTCX.B", "CI Galaxy Bitcoin ETF", "加拿大"),
        ("BTCQ", "3iQ Bitcoin ETF", "加拿大"),
        ("EBIT", "Evolve Bitcoin ETF", "加拿大"),
        ("BTCE", "ETC Group Physical Bitcoin", "德国"),
    ],
    "ETH": [
        ("ETHE", "Grayscale（灰度）", "美国"),
        ("ETH", "Grayscale（灰度）", "美国"),
        ("ETHA", "BlackRock（贝莱德）", "美国"),
        ("ETHB", "BlackRock（贝莱德）", "美国"),
        ("FETH", "Fidelity（富达）", "美国"),
        ("ETHW", "Bitwise", "美国"),
        ("ETHV", "VanEck", "美国"),
        ("EZET", "Franklin Templeton（富兰克林邓普顿）", "美国"),
        ("QETH", "Invesco Galaxy", "美国"),
        ("TETH", "21Shares", "美国"),
        ("3046/83046/9046", "華夏ETHETF", "香港"),
        ("03009/09009", "博時HashKeyETHETF", "香港"),
        ("03179/09179", "嘉实ETH现货ETF", "香港"),
    ],
}


def column(n):
    s = ""
    while n:
        n, digit = divmod(n - 1, 26)
        s = chr(65 + digit) + s
    return s


def address(ref):
    m = re.fullmatch(r"([A-Z]{1,3})([1-9][0-9]{0,6})", ref)
    if not m:
        raise ValueError("Invalid worksheet address")
    col = 0
    for ch in m[1]:
        col = col * 26 + ord(ch) - 64
    return col, int(m[2])


def read_sheet(z, target, asset, epoch):
    # Never follow external links or extract the workbook to disk.
    path = posixpath.normpath(posixpath.join("xl", target)).lstrip("/")
    if not re.fullmatch(r"xl/worksheets/[^/]+\.xml", path):
        raise ValueError(f"{asset} worksheet location unsupported")
    root = ET.fromstring(z.read(path))
    labels = LABELS[asset]
    ticker = 3 if asset == "BTC" else 4
    total_row = len(labels) + 4
    rows = range(3, total_row - 1)
    extra_labels = (["灰度持仓变化", "其他持仓变化"] if asset == "BTC" else
                    ["灰度持仓变化", "美国持仓变化", "美国持仓变化（除灰度外）/增比", "其他持仓变化"])
    cells = {}
    for c in root.iter(M + "c"):
        x, y = address(c.attrib["r"])
        if y <= total_row + len(extra_labels):
            cells[x, y] = c

    # Merged institution/region labels use the upper-left cell of the range.
    for node in root.iter(M + "mergeCell"):
        start, end = node.attrib["ref"].split(":")
        x1, y1 = address(start)
        x2, y2 = address(end)
        if x1 <= ticker and y1 <= total_row and (x1, y1) in cells:
            for y in range(y1, min(y2, total_row) + 1):
                for x in range(x1, min(x2, ticker) + 1):
                    cells[x, y] = cells[x1, y1]

    expected = {(ticker, 1): "ETF", (ticker, total_row): f"今日总量（{asset}）"}
    for y, (code, name, region) in zip(rows, labels):
        expected.update({(1, y): name, (2, y): region, (ticker, y): code})
    for y, label in enumerate(extra_labels, total_row + 1):
        expected[ticker, y] = label

    def string_value(node):
        return "".join(t.text or "" for t in node.iter(M + "t"))

    # Retain only shared-string entries referenced by known labels.
    needed = {int(c.findtext(M + "v")) for key, c in cells.items()
              if key in expected and c.get("t") == "s"}
    shared = {}
    if needed:
        with z.open("xl/sharedStrings.xml") as source:
            index = 0
            for _, node in ET.iterparse(source, events=("end",)):
                if node.tag != M + "si":
                    continue
                if index in needed:
                    shared[index] = string_value(node)
                    if len(shared) == len(needed):
                        break
                node.clear()
                index += 1
    for (x, y), label in expected.items():
        c = cells.get((x, y))
        value = None
        if c is not None:
            kind, value = c.get("t"), c.findtext(M + "v")
            if kind == "s":
                value = shared.get(int(value))
            elif kind == "inlineStr":
                value = string_value(c)
        if value != label:
            raise ValueError(f"Review {asset} template at {column(x)}{y}")

    def number(x, y):
        c = cells.get((x, y))
        if c is None:
            return None
        v = c.findtext(M + "v")
        if c.get("t") == "e" or (not v and c.find(M + "f") is not None):
            raise ValueError(f"Recalculate {asset} at {column(x)}{y}")
        if not v or c.get("t", "n") != "n":
            return None
        n = float(v)
        if not math.isfinite(n) or abs(n) >= 1e12:
            raise ValueError(f"Review {asset} number at {column(x)}{y}")
        return n

    funds = [dict(row=y, code=code, name=name, region=region,
                  fee=number(3, y) if asset == "ETH" else None)
             for y, (code, name, region) in zip(rows, labels)]
    headers = {}
    for x, y in cells:
        if y != 2 or x <= ticker:
            continue
        serial = number(x, y)
        if serial is not None and 43000 <= serial <= 73050 and serial.is_integer():
            headers[x] = (epoch + timedelta(days=int(serial))).isoformat()
    first = "2024-01-10" if asset == "BTC" else "2024-07-22"
    if not headers or min(headers.values()) != first:
        raise ValueError(f"Missing {asset} initial date")

    def record(x, day):
        def hold(y):
            return number(x, y)

        def change(y):
            return None if day == first else number(x + 1, y)

        if day != first and x + 1 in headers:
            raise ValueError(f"Missing change column for {asset} {column(x)}")
        extra = [hold(y) for y in range(total_row + 1, total_row + len(extra_labels) + 1)]
        if asset == "ETH":
            extra.append(change(20))
        return dict(date=day, col=column(x), total=hold(total_row), delta=change(total_row),
                    p=[[hold(y), change(y)] for y in rows],
                    extra=[None] * len(extra) if day == first else extra)

    # Empty weekend/holiday placeholders are excluded. Keep partial days and
    # multiple source columns for a date. Undated columns never acquire a date.
    days, loose = [], []
    for x, day in sorted(headers.items(), key=lambda pair: (pair[1], pair[0])):
        total = number(x, total_row)
        if not any(number(x, y) is not None for y in rows):
            if total not in (None, 0):
                raise ValueError(f"Missing {asset} holdings at {column(x)}")
            continue
        if total is None:
            raise ValueError(f"Missing {asset} total at {column(x)}")
        days.append(record(x, day))
    if not days or days[0]["date"] != first:
        raise ValueError(f"Missing {asset} initial holdings")
    for x in range(min(headers), max(headers)):
        if x in headers or x - 1 in headers or x + 1 in headers:
            continue
        if (number(x, total_row) is not None and number(x + 1, total_row) is not None
                and any(number(x, y) is not None for y in rows)):
            loose.append(record(x, None))
    return dict(funds=funds, days=days, loose=loose)


def read_workbook(path):
    with ZipFile(path) as z:
        book = ET.fromstring(z.read("xl/workbook.xml"))
        props = book.find(M + "workbookPr")
        use_1904 = props is not None and props.get("date1904") in ("1", "true")
        epoch = date(1904, 1, 1) if use_1904 else date(1899, 12, 30)
        rels = {node.attrib["Id"]: node.attrib["Target"]
                for node in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
                if node.get("Type", "").endswith("/worksheet")
                and node.get("TargetMode", "Internal") == "Internal"}
        data = {}
        for asset in LABELS:
            matches = [s for s in book.iter(M + "sheet") if s.get("name") == asset + "现货ETF"]
            if len(matches) != 1 or matches[0].get(RID) not in rels:
                raise ValueError(f"Missing or ambiguous {asset} worksheet")
            data[asset] = read_sheet(z, rels[matches[0].get(RID)], asset, epoch)
        return data


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("workbook")
    result = read_workbook(cli.parse_args().workbook)
    body = json.dumps(result, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    sys.stdout.buffer.write((body + "\n").encode("utf-8"))
