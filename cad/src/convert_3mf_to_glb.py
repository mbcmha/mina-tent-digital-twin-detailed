#!/usr/bin/env python3
"""Convert the supplied single-mesh 3MF tent to a web-ready, metre-scaled GLB."""

import json
import math
import struct
import sys
import xml.etree.ElementTree as ET
import zipfile
from array import array
from pathlib import Path


def pad(data: bytes, byte: bytes) -> bytes:
    return data + byte * ((4 - len(data) % 4) % 4)


def main(source: Path, target: Path) -> None:
    with zipfile.ZipFile(source) as archive:
        root = ET.fromstring(archive.read("3D/Objects/object_4.model"))
    namespace = {"m": "http://schemas.microsoft.com/3dmanufacturing/core/2015/02"}
    raw_vertices = [
        (float(v.attrib["x"]), float(v.attrib["y"]), float(v.attrib["z"]))
        for v in root.findall(".//m:vertex", namespace)
    ]
    triangles = [
        (int(t.attrib["v1"]), int(t.attrib["v2"]), int(t.attrib["v3"]))
        for t in root.findall(".//m:triangle", namespace)
    ]

    low = [min(v[i] for v in raw_vertices) for i in range(3)]
    high = [max(v[i] for v in raw_vertices) for i in range(3)]
    center_x = (low[0] + high[0]) / 2
    center_y = (low[1] + high[1]) / 2
    # 3MF Z-up -> glTF Y-up. Horizontal axes are independently fitted to 8 m.
    vertices = [
        ((x - center_x) * 8 / (high[0] - low[0]),
         (z - low[2]) * 5 / (high[2] - low[2]),
         (y - center_y) * 8 / (high[1] - low[1]))
        for x, y, z in raw_vertices
    ]
    normals = [[0.0, 0.0, 0.0] for _ in vertices]
    for a, b, c in triangles:
        p, q, r = vertices[a], vertices[b], vertices[c]
        u = (q[0]-p[0], q[1]-p[1], q[2]-p[2])
        v = (r[0]-p[0], r[1]-p[1], r[2]-p[2])
        n = (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
        for i in (a, b, c):
            normals[i][0] += n[0]; normals[i][1] += n[1]; normals[i][2] += n[2]
    for n in normals:
        length = math.sqrt(sum(value * value for value in n)) or 1
        n[0] /= length; n[1] /= length; n[2] /= length

    positions = array("f", (value for vertex in vertices for value in vertex)).tobytes()
    normal_data = array("f", (value for normal in normals for value in normal)).tobytes()
    indices = array("I", (value for triangle in triangles for value in triangle)).tobytes()
    binary = pad(positions, b"\0") + pad(normal_data, b"\0") + pad(indices, b"\0")
    pos_offset, normal_offset = 0, len(pad(positions, b"\0"))
    index_offset = normal_offset + len(pad(normal_data, b"\0"))
    gltf = {
        "asset": {"version": "2.0", "generator": "Mina 3MF converter"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0, "name": "Detailed Mina Tent"}],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1}, "indices": 2, "material": 0}]}],
        "materials": [{"name": "Tent membrane", "pbrMetallicRoughness": {"baseColorFactor": [0.91, 0.91, 0.84, 1], "metallicFactor": 0.0, "roughnessFactor": 0.72}, "doubleSided": True}],
        "buffers": [{"byteLength": len(binary)}],
        "bufferViews": [
            {"buffer": 0, "byteOffset": pos_offset, "byteLength": len(positions), "target": 34962},
            {"buffer": 0, "byteOffset": normal_offset, "byteLength": len(normal_data), "target": 34962},
            {"buffer": 0, "byteOffset": index_offset, "byteLength": len(indices), "target": 34963},
        ],
        "accessors": [
            {"bufferView": 0, "componentType": 5126, "count": len(vertices), "type": "VEC3", "min": [min(v[i] for v in vertices) for i in range(3)], "max": [max(v[i] for v in vertices) for i in range(3)]},
            {"bufferView": 1, "componentType": 5126, "count": len(normals), "type": "VEC3"},
            {"bufferView": 2, "componentType": 5125, "count": len(triangles) * 3, "type": "SCALAR"},
        ],
    }
    json_chunk = pad(json.dumps(gltf, separators=(",", ":")).encode(), b" ")
    body = struct.pack("<I4s", len(json_chunk), b"JSON") + json_chunk + struct.pack("<I4s", len(binary), b"BIN\0") + binary
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(struct.pack("<4sII", b"glTF", 2, 12 + len(body)) + body)
    print(f"Wrote {target} ({len(vertices)} vertices, {len(triangles)} triangles)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("usage: convert_3mf_to_glb.py input.3mf output.glb")
    main(Path(sys.argv[1]), Path(sys.argv[2]))
