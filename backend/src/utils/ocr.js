const { createWorker } = require('tesseract.js');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { v4: uuidv4 } = require('uuid');

async function preprocessImage(inputPath, opts = {}) {
  // opts: {rotate, deskew(not implemented), binarize, resizeWidth}
  let image = sharp(inputPath);
  if (opts.rotate) image = image.rotate(opts.rotate);
  if (opts.resizeWidth) image = image.resize({ width: opts.resizeWidth });
  if (opts.binarize) {
    // Convert to greyscale and threshold
    image = image.grayscale().threshold(opts.binarize === true ? 128 : Number(opts.binarize));
  }
  const outPath = path.join(os.tmpdir(), `prep-${uuidv4()}.png`);
  await image.png().toFile(outPath);
  return outPath;
}

async function ocrImage(imagePath, lang = 'eng') {
  const worker = createWorker({
    // logger: m => console.log(m), // enable for debug
  });

  await worker.load();
  await worker.loadLanguage(lang);
  await worker.initialize(lang);
  // set PAGE segmentation mode or OEM as needed
  const { data } = await worker.recognize(imagePath);
  await worker.terminate();

  // compute avg confidence
  const words = (data.words || []).map(w => ({
    text: w.text,
    bbox: [w.bbox.x0, w.bbox.y0, w.bbox.x1, w.bbox.y1],
    confidence: w.confidence
  }));
  const avgConfidence = words.length ? words.reduce((s, w) => s + (w.confidence || 0), 0) / words.length : data.confidence || 0;

  return {
    text: data.text,
    words,
    avgConfidence,
    ocrMeta: data
  };
}

module.exports = { preprocessImage, ocrImage };
