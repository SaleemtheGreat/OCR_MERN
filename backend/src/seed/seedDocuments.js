// seed a test user/document or run any tests
const mongoose = require('mongoose');
const Document = require('../models/Document');
const { MONGO_URI } = require('../config');

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected');
  // create a minimal document for search tests
  const d = new Document({
    title: 'Sample Document',
    originalName: 'sample.txt',
    mimeType: 'text/plain',
    size: 100,
    hash: 'seedhash',
    pages: [{ pageNumber: 1, text: 'This is a sample document used to test search and highlighting of OCR text.', avgConfidence: 99, status: 'done' }],
    totalPages: 1,
    indexed: true
  });
  await d.save();
  console.log('Seeded document id', d._id);
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
