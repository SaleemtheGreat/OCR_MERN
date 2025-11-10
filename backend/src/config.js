require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 4000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/ocrdb',
  JWT_SECRET: process.env.JWT_SECRET || 'verysecret',
  REDIS_URL: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  UPLOAD_DIR: process.env.UPLOAD_DIR || './uploads',
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB default
  ALLOWED_MIMES: (process.env.ALLOWED_MIMES || 'application/pdf,image/jpeg,image/png').split(',')
};
