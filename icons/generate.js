const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Create a minimal valid RGBA PNG encoder in pure Node without external dependencies
function createPNG(width, height, getPixelRGBA) {
  const bytesPerPixel = 4;
  const rowSize = 1 + width * bytesPerPixel;
  const rawData = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = getPixelRGBA(x, y, width, height);
      const pixelOffset = rowOffset + 1 + x * bytesPerPixel;
      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = a;
    }
  }

  const compressed = zlib.deflateSync(rawData);

  // PNG Header
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);

    const typeBuf = Buffer.from(type);
    const body = Buffer.concat([typeBuf, data]);

    const crcBuf = Buffer.alloc(4);
    const crc = crc32(body);
    crcBuf.writeUInt32BE(crc, 0);

    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  // CRC32 table
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c >>> 0;
  }

  function crc32(buf) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth
  ihdr[9] = 6; // Color type: RGBA
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace

  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Icon generator logic: Dark rounded square with glowing pulse
function getPixel(x, y, w, h) {
  const nx = x / w;
  const ny = y / h;
  const cx = 0.5, cy = 0.5;
  const dist = Math.sqrt((nx - cx) ** 2 + (ny - cy) ** 2);

  // Background rounded box
  const cornerR = 0.22;
  const dx = Math.max(0, Math.abs(nx - 0.5) - (0.5 - cornerR));
  const dy = Math.max(0, Math.abs(ny - 0.5) - (0.5 - cornerR));
  const cornerDist = Math.sqrt(dx * dx + dy * dy);

  if (cornerDist > cornerR) {
    return [0, 0, 0, 0]; // Transparent outside
  }

  // Base dark background (#0d1117 to #161b22)
  let r = 13 + Math.floor(nx * 9);
  let g = 17 + Math.floor(ny * 10);
  let b = 23 + Math.floor((nx + ny) * 11);
  let a = 255;

  // Pulse line: y ~ sin/step function across x
  // Normalized points: (0.2, 0.5), (0.35, 0.5), (0.42, 0.3), (0.5, 0.7), (0.58, 0.38), (0.65, 0.5), (0.8, 0.5)
  function getLineY(px) {
    if (px < 0.35) return 0.5;
    if (px < 0.42) return 0.5 - ((px - 0.35) / 0.07) * 0.2;
    if (px < 0.5) return 0.3 + ((px - 0.42) / 0.08) * 0.4;
    if (px < 0.58) return 0.7 - ((px - 0.5) / 0.08) * 0.32;
    if (px < 0.65) return 0.38 + ((px - 0.58) / 0.07) * 0.12;
    return 0.5;
  }

  const targetY = getLineY(nx);
  const lineDist = Math.abs(ny - targetY);

  if (nx >= 0.2 && nx <= 0.8 && lineDist < 0.065) {
    // Pulse gradient: cyan (88, 166, 255) -> purple (188, 140, 255) -> green (63, 185, 80)
    const factor = (nx - 0.2) / 0.6;
    let pr, pg, pb;
    if (factor < 0.5) {
      const f = factor / 0.5;
      pr = Math.floor(88 + f * (188 - 88));
      pg = Math.floor(166 + f * (140 - 166));
      pb = Math.floor(255 + f * (255 - 255));
    } else {
      const f = (factor - 0.5) / 0.5;
      pr = Math.floor(188 + f * (63 - 188));
      pg = Math.floor(140 + f * (185 - 140));
      pb = Math.floor(255 + f * (80 - 255));
    }

    const intensity = 1 - (lineDist / 0.065);
    r = Math.min(255, Math.floor(r * (1 - intensity) + pr * intensity));
    g = Math.min(255, Math.floor(g * (1 - intensity) + pg * intensity));
    b = Math.min(255, Math.floor(b * (1 - intensity) + pb * intensity));
  }

  return [r, g, b, a];
}

const iconsDir = path.join(__dirname, '..', 'icons');
const sizes = [16, 32, 48, 128];

for (const size of sizes) {
  const png = createPNG(size, size, getPixel);
  const outPath = path.join(iconsDir, `icon${size}.png`);
  fs.writeFileSync(outPath, png);
  console.log(`Generated: ${outPath} (${png.length} bytes)`);
}
