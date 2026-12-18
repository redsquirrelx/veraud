#!/usr/bin/env python3
"""Build the black-box test appendix directly as PDF or DOCX from existing artifacts.

This script uses only the Python standard library. It reads the flat artifacts
directory, functional test specifications, and screenshots under artifacts/screenshots.
It never runs Playwright, starts a
service, or writes into the test-artifact directories.
The output format is selected with --format (default: pdf).
"""

from __future__ import annotations

import argparse
import binascii
import json
import re
import struct
import unicodedata
import zipfile
import zlib
from pathlib import Path
from typing import Any
from xml.sax.saxutils import escape as xml_escape

from content.scenarios import Scenario, SCENARIOS


REPORTING_DIR = Path(__file__).resolve().parent
ROOT = REPORTING_DIR.parents[1]
DEFAULT_RESULTS = ROOT / "artifacts"
DEFAULT_OUTPUT = ROOT / "artifacts" / "Black_Box_Test_Report.pdf"
PAGE_W, PAGE_H = 612.0, 792.0  # US Letter
LEFT, RIGHT, TOP, BOTTOM = 50.0, 50.0, 48.0, 46.0
TEXT_W = PAGE_W - LEFT - RIGHT
NAVY = (0.09, 0.21, 0.36)
BLUE = (0.12, 0.31, 0.48)
GRAY = (0.33, 0.37, 0.42)
BLACK = (0.13, 0.16, 0.20)


def safe_pdf_text(text: str) -> bytes:
    """Encode text as a PDF literal string using WinAnsi/CP1252."""
    raw = text.encode("cp1252", errors="replace")
    out = bytearray(b"(")
    for byte in raw:
        if byte in (40, 41, 92):
            out.extend(b"\\" + bytes([byte]))
        elif byte < 32 or byte > 126:
            out.extend(f"\\{byte:03o}".encode("ascii"))
        else:
            out.append(byte)
    out.extend(b")")
    return bytes(out)


HELVETICA_WIDTHS = {
    " ": 278, "!": 278, '"': 355, "#": 556, "$": 556, "%": 889, "&": 667, "'": 191,
    "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333, ".": 278, "/": 278,
    "0": 556, "1": 278, "2": 556, "3": 556, "4": 556, "5": 556, "6": 556, "7": 556, "8": 556, "9": 556,
    ":": 278, ";": 278, "<": 584, "=": 584, ">": 584, "?": 556, "@": 1015,
    "A": 667, "B": 667, "C": 722, "D": 722, "E": 667, "F": 611, "G": 778, "H": 722, "I": 278, "J": 500, "K": 667, "L": 556, "M": 833, "N": 722, "O": 778, "P": 667, "Q": 778, "R": 722, "S": 667, "T": 611, "U": 722, "V": 667, "W": 944, "X": 667, "Y": 667, "Z": 611,
    "[": 278, "\\": 278, "]": 278, "^": 469, "_": 556, "`": 333,
    "a": 556, "b": 556, "c": 500, "d": 556, "e": 556, "f": 278, "g": 556, "h": 556, "i": 222, "j": 222, "k": 500, "l": 222, "m": 833, "n": 556, "o": 556, "p": 556, "q": 556, "r": 333, "s": 500, "t": 278, "u": 556, "v": 500, "w": 722, "x": 500, "y": 500, "z": 500,
    "{": 334, "|": 260, "}": 334, "~": 584,
}


def text_width(text: str, size: float, bold: bool = False) -> float:
    total = 0.0
    for char in text:
        if unicodedata.combining(char):
            continue
        base = unicodedata.normalize("NFD", char)[0]
        width = HELVETICA_WIDTHS.get(base, 556)
        if bold:
            width *= 1.045
        total += width * size / 1000
    return total


def wrap_words(text: str, width: float, size: float, bold: bool = False) -> list[str]:
    lines: list[str] = []
    for paragraph in text.splitlines() or [""]:
        words = paragraph.split()
        if not words:
            lines.append("")
            continue
        line = ""
        for word in words:
            candidate = word if not line else line + " " + word
            if text_width(candidate, size, bold) <= width:
                line = candidate
            elif not line:
                piece = ""
                for char in word:
                    if piece and text_width(piece + char, size, bold) > width:
                        lines.append(piece)
                        piece = char
                    else:
                        piece += char
                line = piece
            else:
                lines.append(line)
                line = word
        if line:
            lines.append(line)
    return lines or [""]


def png_rgb(path: Path) -> tuple[int, int, bytes]:
    data = path.read_bytes()
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError(f"Invalid PNG file: {path}")
    offset = 8
    width = height = bit_depth = color_type = None
    compressed = bytearray()
    while offset < len(data):
        length = struct.unpack(">I", data[offset:offset + 4])[0]
        kind = data[offset + 4:offset + 8]
        chunk = data[offset + 8:offset + 8 + length]
        offset += length + 12
        if kind == b"IHDR":
            width, height, bit_depth, color_type, compression, filtering, interlace = struct.unpack(">IIBBBBB", chunk)
        elif kind == b"IDAT":
            compressed.extend(chunk)
        elif kind == b"IEND":
            break
    if bit_depth != 8 or color_type != 2:
        raise ValueError(f"PNG is incompatible with the standard decoder (expected 8-bit RGB): {path}")
    raw = zlib.decompress(bytes(compressed))
    stride = width * 3
    previous = bytearray(stride)
    rgb = bytearray(height * stride)
    cursor = 0
    for row in range(height):
        filter_type = raw[cursor]
        cursor += 1
        source = raw[cursor:cursor + stride]
        cursor += stride
        result = bytearray(stride)
        for i, value in enumerate(source):
            left = result[i - 3] if i >= 3 else 0
            up = previous[i]
            upper_left = previous[i - 3] if i >= 3 else 0
            if filter_type == 0:
                predictor = 0
            elif filter_type == 1:
                predictor = left
            elif filter_type == 2:
                predictor = up
            elif filter_type == 3:
                predictor = (left + up) // 2
            elif filter_type == 4:
                p = left + up - upper_left
                pa, pb, pc = abs(p - left), abs(p - up), abs(p - upper_left)
                predictor = left if pa <= pb and pa <= pc else up if pb <= pc else upper_left
            else:
                raise ValueError(f"Unknown PNG filter ({filter_type}): {path}")
            result[i] = (value + predictor) & 255
        start = row * stride
        rgb[start:start + stride] = result
        previous = result
    return width, height, bytes(rgb)


class DirectPDF:
    def __init__(self, output: Path):
        self.output = output
        self.objects: list[bytes | None] = [None]
        self.catalog_id = self.reserve()
        self.pages_id = self.reserve()
        self.font_regular = self.add_object(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
        self.font_bold = self.add_object(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")
        self.font_italic = self.add_object(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>")
        self.pages: list[dict[str, Any]] = []
        self.current: dict[str, Any] | None = None
        self.page_no = 0
        self.new_page()

    def reserve(self) -> int:
        self.objects.append(None)
        return len(self.objects) - 1

    def add_object(self, value: bytes) -> int:
        self.objects.append(value)
        return len(self.objects) - 1

    def set_object(self, object_id: int, value: bytes) -> None:
        self.objects[object_id] = value

    def new_page(self) -> None:
        self.page_no += 1
        self.current = {"content": bytearray(), "xobjects": {}}
        self.pages.append(self.current)
        self.y = PAGE_H - TOP

    def ensure(self, height: float) -> None:
        if self.current is None:
            self.new_page()
        if self.y - height < BOTTOM:
            self.new_page()

    def command(self, text: str) -> None:
        self.current["content"].extend(text.encode("ascii"))
        self.current["content"].extend(b"\n")

    def draw_line(self, text: str, x: float, font_size: float, font: str = "F1", color: tuple[float, float, float] = BLACK) -> None:
        y = self.y
        escaped = safe_pdf_text(text)
        self.command(f"{color[0]:.3f} {color[1]:.3f} {color[2]:.3f} rg BT /{font} {font_size:.2f} Tf 1 0 0 1 {x:.2f} {y:.2f} Tm ".rstrip().encode("ascii").decode("ascii") + escaped.decode("ascii") + " Tj ET")

    def paragraph(self, text: str, *, size: float = 9.5, font: str = "F1", color: tuple[float, float, float] = BLACK,
                  indent: float = 0.0, after: float = 5.0, leading: float | None = None,
                  centered: bool = False, keep_next: bool = False) -> None:
        leading = leading or size * 1.32
        lines = wrap_words(text, TEXT_W - indent, size, font == "F2")
        if keep_next:
            self.ensure(leading * (len(lines) + 1) + after)
        else:
            self.ensure(leading * len(lines) + after)
        for line in lines:
            x = LEFT + indent
            if centered:
                x = LEFT + max(0.0, (TEXT_W - text_width(line, size, font == "F2")) / 2)
            self.draw_line(line, x, size, font, color)
            self.y -= leading
        self.y -= after

    def heading(self, text: str, level: int = 1) -> None:
        if level == 1:
            self.paragraph(text, size=14.2, font="F2", color=NAVY, after=8, leading=17.5, keep_next=True)
            self.y -= 3
        else:
            self.paragraph(text, size=11.3, font="F2", color=BLUE, after=5, leading=14.0, keep_next=True)

    def label(self, label: str, text: str, *, after: float = 5.0) -> None:
        self.paragraph(label, size=9.5, font="F2", color=BLACK, after=1.2, leading=12.4, keep_next=True)
        self.paragraph(text, size=9.5, font="F1", color=BLACK, after=after, leading=12.4)

    def list_item(self, marker: str, text: str, *, size: float = 9.5, after: float = 5.0, leading: float | None = None) -> None:
        """Numbered/bulleted item with a bold marker and hanging indent:
        wrapped lines align under the text column, not under the marker."""
        leading = leading or size * 1.32
        marker_x = LEFT + 14
        text_x = marker_x + text_width(marker, size, True) + 6.0
        lines = wrap_words(text, PAGE_W - RIGHT - text_x, size, False)
        self.ensure(leading * len(lines) + after)
        for index, line in enumerate(lines):
            if index == 0:
                self.draw_line(marker, marker_x, size, "F2")
            self.draw_line(line, text_x, size, "F1")
            self.y -= leading
        self.y -= after

    def bullet(self, text: str) -> None:
        self.list_item("•", text, size=9.2, after=3.2, leading=11.7)

    def image(self, path: Path, caption: str, crop: tuple[int, int, int, int] | None = None) -> None:
        width, height, pixels = png_rgb(path)
        if crop:
            x, y, crop_w, crop_h = crop
            if x < 0 or y < 0 or crop_w <= 0 or crop_h <= 0 or x + crop_w > width or y + crop_h > height:
                raise ValueError(f"Image crop is out of bounds for {path}: {crop} against {width}x{height}")
            cropped = bytearray(crop_w * crop_h * 3)
            for row in range(crop_h):
                src = ((y + row) * width + x) * 3
                dst = row * crop_w * 3
                cropped[dst:dst + crop_w * 3] = pixels[src:src + crop_w * 3]
            width, height, pixels = crop_w, crop_h, bytes(cropped)
        max_w, max_h = TEXT_W, 300.0
        scale = min(max_w / width, max_h / height)
        draw_w, draw_h = width * scale, height * scale
        caption_lines = wrap_words(caption, TEXT_W - 20, 8.2)
        caption_h = len(caption_lines) * 10.5
        self.ensure(draw_h + 10 + caption_h + 12)
        image_object = self.add_object(pdf_image_object(width, height, pixels))
        name = f"Im{image_object}"
        self.current["xobjects"][name] = image_object
        x = LEFT + (TEXT_W - draw_w) / 2
        self.command(f"q {draw_w:.2f} 0 0 {draw_h:.2f} {x:.2f} {self.y - draw_h:.2f} cm /{name} Do Q")
        self.y -= draw_h + 10
        for line in caption_lines:
            line_w = text_width(line, 8.2, True)
            self.draw_line(line, LEFT + (TEXT_W - line_w) / 2, 8.2, "F2", GRAY)
            self.y -= 10.5
        self.y -= 12

    def finish(self) -> None:
        page_refs = []
        for page_no, page in enumerate(self.pages, start=1):
            content = page["content"]
            footer = f"BT /F1 8 Tf 0.35 0.39 0.44 rg 1 0 0 1 {PAGE_W/2-18:.2f} 23 Tm ({page_no}) Tj ET\n".encode("ascii")
            stream = zlib.compress(bytes(content) + footer, 9)
            content_id = self.add_object(b"<< /Length " + str(len(stream)).encode() + b" /Filter /FlateDecode >>\nstream\n" + stream + b"\nendstream")
            xobjects = " ".join(f"/{name} {obj_id} 0 R" for name, obj_id in page["xobjects"].items())
            resources = f"/Resources << /Font << /F1 {self.font_regular} 0 R /F2 {self.font_bold} 0 R /F3 {self.font_italic} 0 R >> /XObject << {xobjects} >> >>"
            page_obj = self.add_object(f"<< /Type /Page /Parent {self.pages_id} 0 R /MediaBox [0 0 {PAGE_W:.0f} {PAGE_H:.0f}] {resources} /Contents {content_id} 0 R >>".encode("ascii"))
            page_refs.append(f"{page_obj} 0 R")
        kids = " ".join(page_refs)
        self.set_object(self.pages_id, f"<< /Type /Pages /Kids [{kids}] /Count {len(page_refs)} >>".encode("ascii"))
        self.set_object(self.catalog_id, f"<< /Type /Catalog /Pages {self.pages_id} 0 R /Lang (es-ES) >>".encode("ascii"))
        write_pdf(self.output, self.objects, self.catalog_id, title="Documento de Pruebas de Caja Negra")


def pdf_image_object(width: int, height: int, rgb: bytes) -> bytes:
    compressed = zlib.compress(rgb, 9)
    header = f"<< /Type /XObject /Subtype /Image /Width {width} /Height {height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length {len(compressed)} >>\nstream\n".encode("ascii")
    return header + compressed + b"\nendstream"


def write_pdf(path: Path, objects: list[bytes | None], root_id: int, title: str) -> None:
    info_id = len(objects)
    info = f"<< /Title {safe_pdf_text(title).decode('ascii')} /Creator (generate_pdf.py) /Producer (Python standard library PDF writer) >>".encode("ascii")
    all_objects = objects + [info]
    out = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets = [0]
    for object_id, value in enumerate(all_objects[1:], start=1):
        if value is None:
            raise ValueError(f"Uninitialized PDF object: {object_id}")
        offsets.append(len(out))
        out.extend(f"{object_id} 0 obj\n".encode("ascii"))
        out.extend(value)
        out.extend(b"\nendobj\n")
    xref_offset = len(out)
    out.extend(f"xref\n0 {len(all_objects)}\n".encode("ascii"))
    out.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        out.extend(f"{offset:010d} 00000 n \n".encode("ascii"))
    out.extend(f"trailer\n<< /Size {len(all_objects)} /Root {root_id} 0 R /Info {info_id} 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode("ascii"))
    path.write_bytes(out)


def _docx_hex(rgb: tuple[float, float, float]) -> str:
    return "".join(f"{round(channel * 255):02X}" for channel in rgb)


def _zip_entry(name: str) -> zipfile.ZipInfo:
    """ZIP entry with fixed metadata so the DOCX bytes do not depend on the clock."""
    entry = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
    entry.compress_type = zipfile.ZIP_DEFLATED
    return entry


def _encode_png(width: int, height: int, rgb: bytes) -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        crc = binascii.crc32(kind + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", crc)

    stride = width * 3
    raw = bytearray()
    for row in range(height):
        raw.append(0)
        raw.extend(rgb[row * stride : (row + 1) * stride])
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )


def _docx_image(path: Path, crop: tuple[int, int, int, int] | None) -> tuple[int, int, bytes]:
    if not crop:
        data = path.read_bytes()
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError(f"Invalid PNG file: {path}")
        width, height = struct.unpack(">II", data[16:24])
        return width, height, data
    width, height, pixels = png_rgb(path)
    x, y, crop_w, crop_h = crop
    if x < 0 or y < 0 or crop_w <= 0 or crop_h <= 0 or x + crop_w > width or y + crop_h > height:
        raise ValueError(f"Image crop is out of bounds for {path}: {crop} against {width}x{height}")
    cropped = bytearray(crop_w * crop_h * 3)
    for row in range(crop_h):
        src = ((y + row) * width + x) * 3
        dst = row * crop_w * 3
        cropped[dst : dst + crop_w * 3] = pixels[src : src + crop_w * 3]
    return crop_w, crop_h, _encode_png(crop_w, crop_h, bytes(cropped))


class DirectDOCX:
    """Minimal standard-library DOCX writer mirroring the DirectPDF interface."""

    def __init__(self, output: Path):
        self.output = output
        self.body: list[str] = []
        self.media: list[bytes] = []
        self.y = 0.0  # compatibility with compose layout tweaks (no-op here)

    def _run(
        self,
        text: str,
        *,
        bold: bool = False,
        italic: bool = False,
        size: float | None = None,
        color: tuple[float, float, float] | None = None,
    ) -> str:
        props: list[str] = []
        if bold:
            props.append("<w:b/>")
        if italic:
            props.append("<w:i/>")
        if color is not None:
            props.append(f'<w:color w:val="{_docx_hex(color)}"/>')
        if size is not None:
            half = round(size * 2)
            props.append(f'<w:sz w:val="{half}"/><w:szCs w:val="{half}"/>')
        rpr = f"<w:rPr>{''.join(props)}</w:rPr>" if props else ""
        return f'<w:r>{rpr}<w:t xml:space="preserve">{xml_escape(text)}</w:t></w:r>'

    def _para(
        self,
        runs: str,
        *,
        style: str | None = None,
        jc: str | None = None,
        after_twips: int | None = None,
        keep_next: bool = False,
        ind_left: int | None = None,
        hanging: int | None = None,
    ) -> str:
        props: list[str] = []
        if style:
            props.append(f'<w:pStyle w:val="{style}"/>')
        if keep_next:
            props.append("<w:keepNext/>")
        if after_twips is not None:
            props.append(f'<w:spacing w:after="{after_twips}"/>')
        if jc:
            props.append(f'<w:jc w:val="{jc}"/>')
        if ind_left is not None:
            hang = f' w:hanging="{hanging}"' if hanging else ""
            props.append(f'<w:ind w:left="{ind_left}"{hang}/>')
        ppr = f"<w:pPr>{''.join(props)}</w:pPr>" if props else ""
        return f"<w:p>{ppr}{runs}</w:p>"

    def paragraph(
        self,
        text: str,
        *,
        size: float = 9.5,
        font: str = "F1",
        color: tuple[float, float, float] = BLACK,
        indent: float = 0.0,
        after: float = 5.0,
        leading: float | None = None,
        centered: bool = False,
        keep_next: bool = False,
    ) -> None:
        runs = self._run(text, bold=font == "F2", italic=font == "F3", size=size, color=color)
        self.body.append(
            self._para(
                runs,
                jc="center" if centered else None,
                after_twips=round(after * 20),
                keep_next=keep_next,
                ind_left=round(indent * 20) if indent else None,
                hanging=round(indent * 20) if indent else None,
            )
        )

    def heading(self, text: str, level: int = 1) -> None:
        if level == 1:
            runs = self._run(text, bold=True, size=14.2, color=NAVY)
            self.body.append(self._para(runs, style="Heading1", after_twips=160, keep_next=True))
        else:
            runs = self._run(text, bold=True, size=11.3, color=BLUE)
            self.body.append(self._para(runs, style="Heading2", after_twips=100, keep_next=True))

    def label(self, label: str, text: str, *, after: float = 5.0) -> None:
        self.paragraph(label, size=9.5, font="F2", color=BLACK, after=1.2, keep_next=True)
        self.paragraph(text, size=9.5, font="F1", color=BLACK, after=after)

    def list_item(
        self,
        marker: str,
        text: str,
        *,
        size: float = 9.5,
        after: float = 5.0,
        leading: float | None = None,
    ) -> None:
        runs = self._run(marker + "  ", bold=True, size=size) + self._run(text, size=size)
        self.body.append(self._para(runs, after_twips=round(after * 20), ind_left=420, hanging=240))

    def bullet(self, text: str) -> None:
        self.list_item("•", text, size=9.2, after=3.2)

    def image(self, path: Path, caption: str, crop: tuple[int, int, int, int] | None = None) -> None:
        width, height, data = _docx_image(path, crop)
        scale = min(TEXT_W / width, 300.0 / height)
        cx = round(width * scale * 12700)
        cy = round(height * scale * 12700)
        self.media.append(data)
        number = len(self.media)
        rid = f"rId{number + 2}"
        name = f"image{number}.png"
        drawing = (
            '<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'
            f'<wp:extent cx="{cx}" cy="{cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>'
            f'<wp:docPr id="{number}" name="Picture {number}"/><wp:cNvGraphicFramePr/>'
            '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
            '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:nvPicPr><pic:cNvPr id="0" name="{name}"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>'
            '</a:graphicData></a:graphic></wp:inline></w:drawing>'
        )
        self.body.append(self._para(f"<w:r>{drawing}</w:r>", jc="center", after_twips=200))
        self.paragraph(caption, size=8.2, font="F2", color=GRAY, centered=True, after=12)

    def finish(self) -> None:
        ns_w = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
        sect = (
            '<w:sectPr><w:footerReference w:type="default" r:id="rId2"/>'
            '<w:pgSz w:w="12240" w:h="15840"/>'
            '<w:pgMar w:top="960" w:right="1000" w:bottom="920" w:left="1000" w:header="720" w:footer="720" w:gutter="0"/>'
            '</w:sectPr>'
        )
        document = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            f'<w:document xmlns:w="{ns_w}" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
            'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">'
            f"<w:body>{''.join(self.body)}{sect}</w:body></w:document>"
        )
        styles = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            f'<w:styles xmlns:w="{ns_w}">'
            '<w:docDefaults><w:rPrDefault><w:rPr>'
            '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="19"/><w:szCs w:val="19"/>'
            '</w:rPr></w:rPrDefault></w:docDefaults>'
            '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>'
            '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/>'
            f'<w:pPr><w:keepNext/><w:spacing w:before="240" w:after="160"/></w:pPr><w:rPr><w:b/><w:color w:val="{_docx_hex(NAVY)}"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>'
            '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/>'
            f'<w:pPr><w:keepNext/><w:spacing w:before="200" w:after="100"/></w:pPr><w:rPr><w:b/><w:color w:val="{_docx_hex(BLUE)}"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style>'
            '</w:styles>'
        )
        footer = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            f'<w:ftr xmlns:w="{ns_w}"><w:p><w:pPr><w:jc w:val="center"/></w:pPr>'
            '<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
            '<w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>'
            '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
            '<w:r><w:t>1</w:t></w:r>'
            '<w:r><w:fldChar w:fldCharType="end"/></w:r>'
            '</w:p></w:ftr>'
        )
        rels = [
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>',
        ]
        for index in range(len(self.media)):
            rels.append(
                f'<Relationship Id="rId{index + 3}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image{index + 1}.png"/>'
            )
        document_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            + "".join(rels)
            + "</Relationships>"
        )
        core = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
            'xmlns:dc="http://purl.org/dc/elements/1.1/">'
            '<dc:title>Documento de Pruebas de Caja Negra</dc:title><dc:creator>generate_pdf.py</dc:creator>'
            '</cp:coreProperties>'
        )
        content_types = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Default Extension="png" ContentType="image/png"/>'
            '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
            '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
            '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
            '</Types>'
        )
        root_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
            '</Relationships>'
        )
        with zipfile.ZipFile(self.output, "w", zipfile.ZIP_DEFLATED) as package:
            for name, data in (
                ("[Content_Types].xml", content_types),
                ("_rels/.rels", root_rels),
                ("docProps/core.xml", core),
                ("word/document.xml", document),
                ("word/styles.xml", styles),
                ("word/footer1.xml", footer),
                ("word/_rels/document.xml.rels", document_rels),
            ):
                package.writestr(_zip_entry(name), data)
            for index, data in enumerate(self.media):
                package.writestr(_zip_entry(f"word/media/image{index + 1}.png"), data)


def load_report_index(report: dict[str, Any]) -> dict[tuple[str, str], dict[str, Any]]:
    index: dict[tuple[str, str], dict[str, Any]] = {}

    def walk(suites: list[dict[str, Any]]) -> None:
        for suite in suites:
            suite_file = suite.get("file", "").replace("\\", "/")
            for spec in suite.get("specs", []):
                file_path = spec.get("file", suite_file).replace("\\", "/")
                tests = spec.get("tests", [])
                if not tests:
                    continue
                result = (tests[0].get("results") or [{}])[-1]
                errors = result.get("errors", [])
                index[(file_path, unicodedata.normalize("NFC", spec["title"]))] = {
                    "status": result.get("status", tests[0].get("status", "unknown")),
                    "error": errors[0].get("message", "") if errors else "",
                }
            walk(suite.get("suites", []))

    walk(report.get("suites", []))
    return index


def compose_report(output: Path, scenarios: list[Scenario], report_index: dict[tuple[str, str], dict[str, Any]], execution: dict[str, Any], environment: dict[str, Any], summary: str, fmt: str = "pdf") -> tuple[int, int]:
    pdf = DirectPDF(output) if fmt == "pdf" else DirectDOCX(output)
    image_count = 0
    pdf.heading("Documento de Pruebas de Caja Negra", 1)
    pdf.heading("Descripción del Caso de Prueba:", 2)
    pdf.label("Tipo de prueba a realizar:", "Pruebas de Caja Negra")
    pdf.label("Descripción:", "Se evaluaron nueve funcionalidades de Veraud mediante pruebas de interfaz automatizadas: inicio y registro observado de proyectos, resumen y navegación del proyecto, lectura del contexto arquitectónico, historial y cancelación de auditorías, explorador de ejecuciones, configuración y consulta del manual. Se comprobaron entradas válidas e inválidas, estados visibles, filtros, navegación, persistencia de preferencias y respuestas presentadas por la aplicación. Las operaciones Sync, Analyze, alta válida de repositorio y llamadas a proveedores no se consideran ejecutadas cuando las aserciones solo comprobaron controles u opciones.")
    pdf.y -= 5
    for scenario_number, scenario in enumerate(scenarios, start=1):
        image_letter = 0
        for c in scenario.cases:
            key = (f"{scenario.feature}/{scenario.spec}", unicodedata.normalize("NFC", c.title))
            if key not in report_index:
                raise ValueError(f"Execution report does not contain test {key}.")
            c.result = report_index[key]
            c.resolved_evidence = []
            for evidence in c.evidence:
                attachment_name = Path(evidence["file"]).stem
                filename = f"{scenario.feature}-{c.number:02d}-{safe_artifact_name(attachment_name)}.png"
                path = ROOT / "artifacts" / "screenshots" / filename
                if not path.is_file():
                    if c.result["status"] != "passed":
                        continue
                    raise FileNotFoundError(f"Referenced screenshot is missing: {path}")
                image_letter += 1
                evidence_copy = dict(evidence)
                evidence_copy["path"] = path
                evidence_copy["letter"] = chr(ord("a") + image_letter - 1)
                evidence_copy["condition"] = c.number
                c.resolved_evidence.append(evidence_copy)

        pdf.heading(f"Escenario {scenario_number}: {scenario.name}", 1)
        pdf.heading("Datos de Entrada:", 2)
        pdf.paragraph(scenario.intro)
        pdf.label("Entorno:", scenario.environment)
        pdf.paragraph("Parámetros:", size=9.5, font="F2", color=BLACK, after=3, keep_next=True)
        for parameter in scenario.parameters:
            pdf.bullet(parameter)
        pdf.label("Respuesta de otros módulos:", scenario.response)
        pdf.paragraph("Condiciones iniciales:", size=9.5, font="F2", color=BLACK, after=3, keep_next=True)
        for c in scenario.cases:
            pdf.list_item(f"{c.number}.", c.input, after=4.0, leading=12.4)

        pdf.heading("Datos de Salida:", 2)
        pdf.paragraph("Resultados entregados:", size=9.5, font="F2", color=BLACK, after=3, keep_next=True)
        for c in scenario.cases:
            expected = c.expected.strip().rstrip(".; ")
            observed = c.observed.strip().rstrip(".; ")
            if expected:
                expected = expected[0].upper() + expected[1:]
            if observed:
                observed = observed[0].upper() + observed[1:]
            refs = []
            if c.citation:
                refs.append(c.citation)
            refs.extend(f"Ilustración {scenario_number}({img['letter']})" for img in c.resolved_evidence)
            citation = f" (véase {', '.join(refs)})." if refs else "."
            if c.result["status"] != "passed":
                text = f"Esperado: {expected}. Resultado de esta ejecución: {c.result['status']}; no se atribuye un resultado observado satisfactorio ni se infiere un defecto funcional. Consulte el log de la prueba para el diagnóstico técnico."
            else:
                text = f"Esperado: {expected}. Observado: {observed}{citation}"
            pdf.list_item(f"{c.number}.", text, after=6.5, leading=12.8)

        pdf.paragraph("Estado final de las variables:", size=9.5, font="F2", color=BLACK, after=4, keep_next=True)
        if scenario.evidence_intro:
            pdf.paragraph(scenario.evidence_intro, after=6)
        if any(c.resolved_evidence for c in scenario.cases):
            pdf.paragraph(f"Ilustración {scenario_number}: {scenario.figure_title}", size=9.2, font="F2", color=NAVY, after=8, leading=11.5, keep_next=True)
        scenario_images = [(c, img) for c in scenario.cases for img in c.resolved_evidence]
        for i, (c, img) in enumerate(scenario_images):
            pdf.image(img["path"], f"Ilustración {scenario_number}({img['letter']}). Condición {c.number}: {img['caption']}", img.get("crop"))
            image_count += 1
        if scenario_images:
            pdf.paragraph("Fuente: Capturas originales de la ejecución automatizada de Veraud con Playwright y Chromium; se insertaron recortes solo dentro del documento cuando ayudaban a leer la evidencia.", size=8, font="F3", color=GRAY, after=8, leading=10.2)

        pdf.heading("Requisitos de configuración para hacer la prueba:", 2)
        pdf.label("Método de Prueba:", scenario.method)
        pdf.label("Módulos:", scenario.modules)
        pdf.label("Hardware y Software:", f"La ejecución se realizó en el host {environment['os']} con Chromium automatizado y los servicios locales del proyecto. El modelo de dispositivo físico no quedó registrado. Las versiones de herramientas y puertos se detallan en el Listado técnico.")
        pdf.heading("Procedimientos o herramientas necesarios:", 2)
        pdf.paragraph(scenario.procedure)
        pdf.heading("Dependencias o relación con otros casos de prueba:", 2)
        pdf.paragraph(scenario.dependencies, after=10)

    total = int(re.search(r"Tests: (\d+);", summary).group(1))
    passed = int(re.search(r"passed: (\d+);", summary).group(1))
    failed = int(re.search(r"failed: (\d+);", summary).group(1))
    skipped = int(re.search(r"skipped: (\d+);", summary).group(1))
    timed_out = int(re.search(r"timed out: (\d+);", summary).group(1))
    interrupted = int(re.search(r"interrupted: (\d+)", summary).group(1))

    pdf.heading("Listado técnico:", 1)
    pdf.heading("Archivos Involucrados:", 2)
    pdf.paragraph("Las pruebas funcionales automatizadas se organizaron por escenario en los siguientes archivos:")
    for number, scenario in enumerate(scenarios, start=1):
        pdf.bullet(f"tests/{scenario.feature}/{scenario.spec} — condiciones observables del Escenario {number}.")
    pdf.paragraph("El soporte de ejecución y evidencia comprende playwright.config.ts, run.cmd, runner/bootstrap.ps1, runner/run.mjs, runner/global-setup.ts, runner/fixtures/prepare.mjs, seed.mjs, synthetic-repository.mjs, stack.mjs, helpers.ts, test.ts, evidence.ts y runner/reporting/generate_pdf.py. Las fixtures preparan SQLite y un repositorio Git sintético; los helpers registran resultados y capturas.", after=7)
    pdf.paragraph("Componentes de interfaz (frontend) por área:")
    for component in (
        "frontend/src/pages/home/HomePage.tsx",
        "frontend/src/features/project-management/ProjectRegistrationForm.tsx",
        "frontend/src/features/project-management/ProjectList.tsx",
        "frontend/src/features/project-management/ProjectCard.tsx",
        "frontend/src/pages/project/ProjectDetailPage.tsx",
        "frontend/src/pages/project/ProjectSidebar.tsx",
        "frontend/src/pages/project/ProjectHeader.tsx",
        "frontend/src/pages/project/ProjectAuditSummary.tsx",
        "frontend/src/features/project-management/ArchitectureContextCard.tsx",
        "frontend/src/features/project-management/ArchitectureContextCoverage.tsx",
        "frontend/src/features/project-management/QualityAudits.tsx",
        "frontend/src/features/project-management/QualityAuditResults.tsx",
        "frontend/src/shared/execution-explorer/ExecutionExplorerModal.tsx",
        "frontend/src/shared/execution-explorer/ExecutionList.tsx",
        "frontend/src/shared/execution-explorer/ExecutionInspector.tsx",
        "frontend/src/shared/execution-explorer/ExecutionTree.tsx",
        "frontend/src/pages/settings/SettingsPage.tsx",
        "frontend/src/pages/settings/AgentsSettings.tsx",
        "frontend/src/pages/help/HelpModal.tsx",
        "frontend/src/pages/help/HelpPage.tsx",
        "frontend/src/pages/help/HelpContent.tsx",
    ):
        pdf.bullet(component)
    pdf.paragraph("Controladores backend participantes:")
    for controller in (
        "backend/src/modules/project/project.controller.ts",
        "backend/src/modules/quality-audit/quality-audit.controller.ts",
        "backend/src/modules/agent-execution/agent-execution.controller.ts",
        "backend/src/modules/ai-provider/ai-provider.controller.ts",
    ):
        pdf.bullet(controller)
    pdf.paragraph("Se indican componentes funcionales; las pruebas no inspeccionaron su lógica interna.", after=8)

    pdf.heading("Sistemas y Bibliotecas:", 2)
    pdf.paragraph(f"El entorno registrado fue {environment['os']} ({environment['architecture']}); Node.js {environment['node']}; pnpm {environment['pnpm']}; Playwright {environment['playwright']}; {environment['browser']}, proyecto {environment['browserProject']}. Frontend, backend y agent-server se ejecutaron localmente en 127.0.0.1:7600, :7601 y :7602. La interfaz usa React (versión no registrada). SQLite y Git se utilizaron para la base y el repositorio sintéticos; sus versiones y las de los servicios no se consignaron. No se realizaron llamadas a proveedores de modelos. No se registraron especificaciones del equipo físico ni versiones mínimas compatibles.", after=8)

    pdf.heading("Errores:", 2)
    if failed == 0 and timed_out == 0 and interrupted == 0:
        pdf.paragraph(f"La ejecución documentada registró {total} pruebas aprobadas, ninguna fallida y {skipped} omitidas. En el alcance ejercitado no se detectaron incumplimientos de los resultados esperados. Esto no permite afirmar que el software esté libre de defectos. La URL inválida y la auditoría con estado Failed eran condiciones deliberadas; sus respuestas visibles se comprobaron según las expectativas de las pruebas.", after=8)
    else:
        pdf.paragraph(f"La ejecución documentada registró {failed} fallidas, {timed_out} agotadas por tiempo, {interrupted} interrumpidas y {skipped} omitidas, de {total} pruebas. Los artefactos disponibles no bastan por sí solos para atribuir cada fallo a un defecto funcional.", after=8)

    pdf.heading("Notas:", 2)
    scope_note = "Los datos de proyecto, Git, proveedores, auditorías, ejecuciones y contexto parcial fueron sintéticos y preparados por la fixture de la suite. El contexto parcial se leyó desde un artefacto existente; no se generó con un agente durante esta ejecución. La presencia de Sync y Analyze no demuestra el funcionamiento de esas operaciones. La configuración se consultó sin guardar modelos ni credenciales. Las capturas muestran estados finales e intermedios de Chromium; no se registró modelo de dispositivo ni requisitos mínimos compatibles."
    if execution.get("selectedFeature"):
        scope_note += " Este documento corresponde únicamente a una ejecución parcial de la funcionalidad seleccionada y no sustituye el informe completo de la suite."
    pdf.paragraph(scope_note, after=8)
    pdf.finish()
    return total, image_count


def build_scenarios() -> list[Scenario]:
    """Narrative and traceability authored from the existing specs and logs."""
    # Keep case text in the source script so a later regeneration reproduces
    # the same report without deriving requirements from application behavior.
    return SCENARIOS


def safe_artifact_name(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text)
    ascii_name = "".join(char for char in normalized if not unicodedata.combining(char))
    return re.sub(r"^-|-$", "", re.sub(r"[^a-zA-Z0-9._-]+", "-", ascii_name))[:80] or "evidence"


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the Spanish PDF or DOCX directly from existing black-box test artifacts; does not run tests.")
    parser.add_argument("--format", choices=("pdf", "docx"), default="pdf", help="Output format (default: pdf).")
    parser.add_argument("--output", type=Path, default=None, help="Output path (default depends on --format).")
    parser.add_argument("--results", type=Path, default=DEFAULT_RESULTS, help="Execution artifact directory.")
    parser.add_argument("--feature", choices=[scenario.feature for scenario in SCENARIOS], help="Build a feature-only report rather than the full-suite report.")
    args = parser.parse_args()
    results_dir = args.results.resolve()
    for filename in ("results.md", "playwright-results.json", "execution.json", "environment.json"):
        if not (results_dir / filename).is_file():
            raise FileNotFoundError(f"Required execution artifact is missing: {results_dir / filename}")
    results_text = (results_dir / "results.md").read_text(encoding="utf-8")
    summary_match = re.search(r"^Tests: .*?$", results_text, re.MULTILINE)
    if not summary_match:
        raise ValueError("No verifiable test summary was found in artifacts/results.md")
    summary = summary_match.group(0)
    report = json.loads((results_dir / "playwright-results.json").read_text(encoding="utf-8"))
    execution = json.loads((results_dir / "execution.json").read_text(encoding="utf-8"))
    environment = json.loads((results_dir / "environment.json").read_text(encoding="utf-8"))
    index = load_report_index(report)
    scenarios = [scenario for scenario in build_scenarios() if not args.feature or scenario.feature == args.feature]
    expected_count = sum(len(s.cases) for s in scenarios)
    if (not args.feature and expected_count != 34) or len(index) < expected_count:
        raise ValueError(f"Traceability mismatch: scenarios={len(scenarios)}, conditions={expected_count}, report results={len(index)}.")
    for scenario in scenarios:
        for item in scenario.cases:
            key = (f"{scenario.feature}/{scenario.spec}", unicodedata.normalize("NFC", item.title))
            if key not in index:
                raise ValueError(f"No report result exists for condition {item.number}: {key}")
            if index[key]["status"] not in {"passed", "failed", "skipped", "timedOut", "interrupted"}:
                raise ValueError(f"Unrecognized test status for {item.title}: {index[key]['status']}")
    output = args.output.resolve() if args.output else DEFAULT_OUTPUT.with_suffix(f".{args.format}")
    output.parent.mkdir(parents=True, exist_ok=True)
    total, images = compose_report(output, scenarios, index, execution, environment, summary, args.format)
    print(f"{args.format.upper()} generated from existing execution artifacts: {output}")
    print(f"Scenarios: {len(scenarios)}; traced conditions: {total}; embedded images: {images}.")


if __name__ == "__main__":
    main()
