// QR code lokal (ISO/IEC 18004), tanpa layanan luar: mode byte UTF-8, koreksi M (L bila teksnya panjang), versi 1-10.
// Dipakai tombol "Scan di HP" (script.js), generate-seo.mjs (halaman p/) dan diuji di check-site.mjs.
window.RiyanQR = (() => {
  'use strict';

  // per versi 1-10: jumlah seluruh codeword, lalu [ECC per blok, jumlah blok] untuk M dan L
  const TOTAL = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  const LEVELS = {
    M: { bits: 0, ecc: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], blocks: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5] },
    L: { bits: 1, ecc: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18], blocks: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4] },
  };
  const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const MASKS = [
    (x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3,
    (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2,
  ];

  // Reed-Solomon di GF(256), polinom 0x11D
  const multiply = (x, y) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) z = (z << 1) ^ ((z >>> 7) * 0x11D) ^ (((y >>> i) & 1) * x);
    return z;
  };
  const generator = degree => {
    const g = Array(degree).fill(0);
    g[degree - 1] = 1;
    for (let i = 0, root = 1; i < degree; i++, root = multiply(root, 2))
      for (let j = 0; j < degree; j++) g[j] = multiply(g[j], root) ^ (j + 1 < degree ? g[j + 1] : 0);
    return g;
  };
  const remainder = (data, g) => data.reduce((r, byte) => {
    const factor = byte ^ r.shift();
    r.push(0);
    return r.map((v, i) => v ^ multiply(g[i], factor));
  }, Array(g.length).fill(0));

  const dataWords = (version, level) => TOTAL[version - 1] - LEVELS[level].ecc[version - 1] * LEVELS[level].blocks[version - 1];

  // smallest version that holds the text: level M first, level L only when M cannot
  const fit = length => {
    for (const level of ['M', 'L']) for (let version = 1; version <= 10; version++)
      if (4 + (version < 10 ? 8 : 16) + length * 8 <= dataWords(version, level) * 8) return { version, level };
    throw new Error('Teks terlalu panjang untuk QR versi 10');
  };

  // data codewords plus error correction, interleaved block by block
  const codewords = (bytes, version, level) => {
    const bits = [];
    const push = (value, count) => { for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
    const room = dataWords(version, level) * 8;
    push(4, 4);
    push(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(b => push(b, 8));
    push(0, Math.min(4, room - bits.length));
    push(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xEC; bits.length < room; pad ^= 0xEC ^ 0x11) push(pad, 8);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((v, b) => (v << 1) | b, 0));

    const count = LEVELS[level].blocks[version - 1], g = generator(LEVELS[level].ecc[version - 1]);
    const short = Math.floor(data.length / count), longer = data.length % count;
    const blocks = [];
    for (let i = 0, at = 0; i < count; i++) {
      const block = data.slice(at, at += short + (i >= count - longer ? 1 : 0));
      blocks.push({ data: block, ecc: remainder(block, g) });
    }
    const out = [];
    for (let i = 0; i <= short; i++) blocks.forEach(b => { if (i < b.data.length) out.push(b.data[i]); });
    for (let i = 0; i < g.length; i++) blocks.forEach(b => out.push(b.ecc[i]));
    return out;
  };

  const encode = text => {
    const bytes = [...new TextEncoder().encode(text)];
    const { version, level } = fit(bytes.length);
    const size = 17 + 4 * version;
    const modules = Array.from({ length: size }, () => Array(size).fill(false));
    const reserved = modules.map(row => [...row]);
    const set = (x, y, dark) => { modules[y][x] = !!dark; reserved[y][x] = true; };

    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }   // timing
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]])                       // finders and separators
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, ring = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, ring !== 2 && ring !== 4);
      }
    const spots = ALIGN[version - 1], last = spots.length - 1;
    spots.forEach((cy, i) => spots.forEach((cx, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));

    const format = mask => {
      const data = (LEVELS[level].bits << 3) | mask;
      let rest = data;
      for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
      const bits = ((data << 10) | rest) ^ 0x5412;
      const bit = i => (bits >>> i) & 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, 1);   // the dark module
    };
    format(0);               // reserves the cells before the data is laid out
    if (version >= 7) {
      let rest = version;
      for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >>> 11) * 0x1F25);
      const bits = (version << 12) | rest;
      for (let i = 0; i < 18; i++) {
        const a = size - 11 + i % 3, b = Math.floor(i / 3), dark = (bits >>> i) & 1;
        set(a, b, dark); set(b, a, dark);
      }
    }

    // zigzag up and down in pairs of columns, skipping the vertical timing column
    const stream = codewords(bytes, version, level);
    for (let right = size - 1, i = 0; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) for (let j = 0; j < 2; j++) {
        const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - step : step;
        if (!reserved[y][x] && i < stream.length * 8) { modules[y][x] = !!((stream[i >>> 3] >>> (7 - (i & 7))) & 1); i++; }
      }
    }

    // pick the mask that leaves the fewest confusing shapes
    const flip = mask => modules.forEach((row, y) => row.forEach((dark, x) => { if (!reserved[y][x] && MASKS[mask](x, y) === 0) row[x] = !dark; }));
    const penalty = () => {
      const rows = modules.map(row => row.map(Number).join(''));
      const columns = modules.map((_, x) => modules.map(row => Number(row[x])).join(''));
      let score = 0, dark = 0;
      for (const line of [...rows, ...columns]) {
        for (const run of line.match(/0{5,}|1{5,}/g) || []) score += run.length - 2;
        score += 40 * (`0000${line}0000`.match(/(?=00001011101|10111010000)/g) || []).length;
      }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const v = modules[y][x];
        dark += v;
        if (x + 1 < size && y + 1 < size && v === modules[y][x + 1] && v === modules[y + 1][x] && v === modules[y + 1][x + 1]) score += 3;
      }
      return score + 10 * Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size));
    };
    let best = 0, lowest = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      format(mask); flip(mask);
      const score = penalty();
      if (score < lowest) { lowest = score; best = mask; }
      flip(mask);
    }
    format(best); flip(best);
    return { version, level, mask: best, size, modules };
  };

  // always black on white with a 4-module quiet zone, whatever the page's theme
  const toSvg = (text, label = 'QR') => {
    const { size, modules } = encode(text);
    let path = '';
    modules.forEach((row, y) => {
      for (let x = 0; x < size; x++) {
        if (!row[x]) continue;
        let width = 1;
        while (row[x + width]) width++;
        path += `M${x + 4} ${y + 4}h${width}v1h-${width}z`;
        x += width;
      }
    });
    const box = size + 8, name = String(label).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges" role="img" aria-label="${name}"><rect width="${box}" height="${box}" fill="#ffffff"/><path fill="#111827" d="${path}"/></svg>`;
  };

  return { encode, toSvg };
})();
