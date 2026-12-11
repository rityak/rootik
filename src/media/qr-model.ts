/** QR byte mode, UTF-8 ECI 26, ECC L, versions 1–10. No browser APIs. */
const blocks = [
  [19],
  [34],
  [55],
  [80],
  [108],
  [68, 68],
  [78, 78],
  [97, 97],
  [116, 116],
  [68, 68, 69, 69],
] as const;
const correction = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18] as const;
const alignments = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
] as const;
function multiply(a: number, b: number) {
  let result = 0;
  for (let bit = 7; bit >= 0; bit--) {
    result = (result << 1) ^ ((result >>> 7) * 0x11d);
    result ^= ((b >>> bit) & 1) * a;
  }
  return result;
}
function remainder(data: readonly number[], degree: number) {
  const polynomial = Array<number>(degree).fill(0);
  polynomial[degree - 1] = 1;
  let root = 1;
  for (let step = 0; step < degree; step++) {
    for (let index = 0; index < degree; index++)
      polynomial[index] = multiply(polynomial[index] ?? 0, root) ^ (polynomial[index + 1] ?? 0);
    root = multiply(root, 2);
  }
  const result = Array<number>(degree).fill(0);
  for (const byte of data) {
    const factor = byte ^ (result.shift() ?? 0);
    result.push(0);
    for (let index = 0; index < degree; index++)
      result[index] = (result[index] ?? 0) ^ multiply(polynomial[index] ?? 0, factor);
  }
  return result;
}
function maskAt(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (x + y) % 3 === 0;
    case 4:
      return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}
function penalty(matrix: readonly (readonly boolean[])[]) {
  const size = matrix.length;
  let score = 0,
    dark = 0;
  for (let axis = 0; axis < 2; axis++)
    for (let row = 0; row < size; row++) {
      let run = 0,
        previous = false,
        window = "";
      for (let column = 0; column < size; column++) {
        const current = !!(axis ? matrix[column]?.[row] : matrix[row]?.[column]);
        if (!axis && current) dark++;
        run = current === previous ? run + 1 : 1;
        previous = current;
        if (run === 5) score += 3;
        else if (run > 5) score++;
        window = (window + (current ? "1" : "0")).slice(-11);
        if (window === "00001011101" || window === "10111010000") score += 40;
        if (
          !axis &&
          row > 0 &&
          column > 0 &&
          current === matrix[row - 1]?.[column] &&
          current === matrix[row]?.[column - 1] &&
          current === matrix[row - 1]?.[column - 1]
        )
          score += 3;
      }
    }
  return score + Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
}
export function qrMatrix(text: string): readonly (readonly boolean[])[] | null {
  // Avoid allocating an unbounded UTF-8 buffer for an already oversized input.
  if (!text.length || text.length > 270) return null;
  for (const character of text) {
    const point = character.codePointAt(0) ?? 0;
    if (point >= 0xd800 && point <= 0xdfff) return null;
  }
  const bytes = new TextEncoder().encode(text);
  const versionIndex = blocks.findIndex(
    (lengths, index) =>
      12 + 4 + (index < 9 ? 8 : 16) + bytes.length * 8 <=
      lengths.reduce<number>((sum, value) => sum + value, 0) * 8,
  );
  const lengths = blocks[versionIndex],
    degree = correction[versionIndex];
  if (!lengths || degree === undefined) return null;
  const version = versionIndex + 1,
    capacity = lengths.reduce<number>((sum, value) => sum + value, 0) * 8;
  const bits: number[] = [];
  const append = (value: number, count: number) => {
    for (let bit = count - 1; bit >= 0; bit--) bits.push((value >>> bit) & 1);
  };
  append(7, 4);
  append(26, 8);
  append(4, 4);
  append(bytes.length, version < 10 ? 8 : 16);
  for (const byte of bytes) append(byte, 8);
  append(0, Math.min(4, capacity - bits.length));
  while (bits.length % 8) bits.push(0);
  let pad = 0;
  while (bits.length < capacity) append(pad++ % 2 ? 0x11 : 0xec, 8);
  const data = Array.from({ length: capacity / 8 }, (_, index) =>
    bits.slice(index * 8, index * 8 + 8).reduce((byte, bit) => byte * 2 + bit, 0),
  );
  let offset = 0;
  const parts = lengths.map((length) => {
    const part = data.slice(offset, offset + length);
    offset += length;
    return part;
  });
  const errors = parts.map((part) => remainder(part, degree));
  const message: number[] = [];
  for (let index = 0; index < Math.max(...lengths); index++)
    for (const part of parts) {
      const byte = part[index];
      if (byte !== undefined) message.push(byte);
    }
  for (let index = 0; index < degree; index++) for (const part of errors) message.push(part[index] ?? 0);
  const size = version * 4 + 17;
  const base = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const reserved = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (x: number, y: number, value: boolean) => {
    if (x >= 0 && y >= 0 && x < size && y < size) {
      const line = base[y],
        fixed = reserved[y];
      if (line && fixed) {
        line[x] = value;
        fixed[x] = true;
      }
    }
  };
  for (let index = 0; index < size; index++) {
    set(6, index, index % 2 === 0);
    set(index, 6, index % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    if (cx === undefined || cy === undefined) continue;
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, distance !== 2 && distance !== 4);
      }
  }
  const positions = alignments[versionIndex] ?? [];
  for (let row = 0; row < positions.length; row++)
    for (let column = 0; column < positions.length; column++) {
      if (
        (row === 0 && column === 0) ||
        (row === 0 && column === positions.length - 1) ||
        (row === positions.length - 1 && column === 0)
      )
        continue;
      const cx = positions[column] ?? 0,
        cy = positions[row] ?? 0;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  const format = (mask: number, target: boolean[][]) => {
    const value = (1 << 3) | mask;
    let remainder = value;
    for (let bit = 0; bit < 10; bit++) remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
    const code = ((value << 10) | remainder) ^ 0x5412;
    const put = (x: number, y: number, bit: number) => {
      const line = target[y];
      if (line) line[x] = ((code >>> bit) & 1) !== 0;
      const fixed = reserved[y];
      if (fixed) fixed[x] = true;
    };
    for (let bit = 0; bit <= 5; bit++) put(8, bit, bit);
    put(8, 7, 6);
    put(8, 8, 7);
    put(7, 8, 8);
    for (let bit = 9; bit < 15; bit++) put(14 - bit, 8, bit);
    for (let bit = 0; bit < 8; bit++) put(size - 1 - bit, 8, bit);
    for (let bit = 8; bit < 15; bit++) put(8, size - 15 + bit, bit);
    const darkLine = target[size - 8];
    if (darkLine) darkLine[8] = true;
    const fixed = reserved[size - 8];
    if (fixed) fixed[8] = true;
  };
  format(0, base);
  if (version >= 7) {
    let rest = version;
    for (let bit = 0; bit < 12; bit++) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25);
    const code = (version << 12) | rest;
    for (let bit = 0; bit < 18; bit++) {
      const a = size - 11 + (bit % 3),
        b = Math.floor(bit / 3),
        value = ((code >>> bit) & 1) !== 0;
      set(a, b, value);
      set(b, a, value);
    }
  }
  let best = base,
    lowest = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const matrix = base.map((line) => [...line]);
    let position = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vertical = 0; vertical < size; vertical++)
        for (let step = 0; step < 2; step++) {
          const x = right - step,
            upward = ((right + 1) & 2) === 0,
            y = upward ? size - 1 - vertical : vertical;
          if (reserved[y]?.[x]) continue;
          const bit = (((message[Math.floor(position / 8)] ?? 0) >>> (7 - (position % 8))) & 1) !== 0;
          position++;
          const line = matrix[y];
          if (line) line[x] = bit !== maskAt(mask, x, y);
        }
    }
    format(mask, matrix);
    const score = penalty(matrix);
    if (score < lowest) {
      lowest = score;
      best = matrix;
    }
  }
  return best;
}
