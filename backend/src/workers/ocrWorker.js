const mongoose = require('mongoose');
const ocrQueue = require('../queue/ocrQueue');
const Document = require('../models/Document');
const fs = require('fs');
const path = require('path');
const { preprocessImage, ocrImage } = require('../utils/ocr');
const { MONGO_URI, UPLOAD_DIR } = require('../config');
const { ioEmit } = require('../indexHelper'); // helper to emit via socket.io from worker process

async function connectDB() {
  await mongoose.connect(MONGO_URI, { });
  console.log('Worker connected to MongoDB');
}

async function processJob(job) {
  const { docId, pages, language, preprocessOptions } = job.data;
  const doc = await Document.findById(docId);
  if (!doc) throw new Error('Document missing');

  doc.status = 'processing';
  await doc.save();

  let start = Date.now();
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const pageNumber = page.pageNumber;
    const pageFile = path.resolve(page.imagePath);
    // Preprocess
    let prepPath = pageFile;
    try {
      if (preprocessOptions) {
        prepPath = await preprocessImage(pageFile, preprocessOptions);
      }
      const res = await ocrImage(prepPath, language || doc.language || 'eng');
      // Update document page
      const existingPageIndex = doc.pages.findIndex(p => p.pageNumber === pageNumber);
      const pageRecord = {
        pageNumber,
        text: res.text,
        words: res.words,
        avgConfidence: res.avgConfidence,
        imagePath: page.imagePath,
        status: 'done',
        ocrMeta: { partial: true } // keep small meta
      };
      if (existingPageIndex >= 0) doc.pages[existingPageIndex] = pageRecord;
      else doc.pages.push(pageRecord);

      // emit progress via socket.io helper
      ioEmit('ocr:progress', { docId, pageNumber, status: 'done', avgConfidence: res.avgConfidence });
    } catch (err) {
      console.error('OCR error page', pageNumber, err);
      // mark page failed
      const existingPageIndex = doc.pages.findIndex(p => p.pageNumber === pageNumber);
      const pageRecord = {
        pageNumber,
        text: '',
        words: [],
        avgConfidence: 0,
        imagePath: page.imagePath,
        status: 'failed',
        ocrMeta: { error: err.message }
      };
      if (existingPageIndex >= 0) doc.pages[existingPageIndex] = pageRecord;
      else doc.pages.push(pageRecord);

      ioEmit('ocr:progress', { docId, pageNumber, status: 'failed', error: err.message });
      // do not throw unless we want job to fail entirely
    } finally {
      // cleanup prep image if used
      if (prepPath && prepPath !== pageFile && fs.existsSync(prepPath)) {
        try { fs.unlinkSync(prepPath); } catch(e){/*ignore*/}
      }
    }
  }
  doc.status = 'done';
  doc.ocrTimeSeconds = Math.round((Date.now() - start) / 1000);
  doc.indexed = true;
  await doc.save();
  ioEmit('ocr:complete', { docId });
}

async function runWorker() {
  await connectDB();
  ocrQueue.process(1, async (job, done) => {
    try {
      await processJob(job);
      done();
    } catch (err) {
      console.error('Job failed', err);
      done(err);
    }
  });

  ocrQueue.on('failed', (job, err) => {
    console.error('Job failed', job.id, err);
  });

  console.log('OCR worker listening for jobs');
}

runWorker().catch(err => {
  console.error(err);
  process.exit(1);
});
