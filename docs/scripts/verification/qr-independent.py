"""Optional independent format verification: pip install zxing-cpp Pillow.

Input is /tmp/rootik-qr-vectors.json generated with qrMatrix from source.
This verifier is maintainer tooling, never a library or CI runtime dependency.
"""
import json
import sys

import zxingcpp
from PIL import Image

vectors = json.load(open(sys.argv[1], encoding="utf-8"))
for vector in vectors:
    matrix = vector["matrix"]
    size = len(matrix) + 8
    image = Image.new("L", (size, size), 255)
    for y, row in enumerate(matrix):
        for x, dark in enumerate(row):
            if dark:
                image.putpixel((x + 4, y + 4), 0)
    image = image.resize((size * 8, size * 8), Image.Resampling.NEAREST)
    result = zxingcpp.read_barcode(image)
    assert result and result.text == vector["value"], vector["value"]
print(f"Independently decoded {len(vectors)} QR symbols")
