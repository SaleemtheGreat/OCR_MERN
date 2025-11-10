const Queue = require('bull');
const { REDIS_URL } = require('../config');

const ocrQueue = new Queue('ocr', REDIS_URL, {
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: true,
    removeOnFail: false
  }
});

module.exports = ocrQueue;
