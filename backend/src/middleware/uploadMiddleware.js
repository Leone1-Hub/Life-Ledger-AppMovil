const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const env = require('../config/env');
const { RECEIPTS_DIR, ensureDir } = require('../utils/fileUtils');
const { RECEIPT_MIME_TYPES } = require('../config/constants');

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      await ensureDir(RECEIPTS_DIR);
      cb(null, RECEIPTS_DIR);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const ext = RECEIPT_MIME_TYPES[file.mimetype] || path.extname(file.originalname) || '.bin';
    cb(null, `${uuidv4()}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (RECEIPT_MIME_TYPES[file.mimetype]) {
    return cb(null, true);
  }
  const error = new Error('Only JPEG, PNG or WEBP images are allowed');
  error.code = 'INVALID_FILE_TYPE';
  return cb(error);
}

const uploadReceipt = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.uploadMaxMb * 1024 * 1024 },
}).single('receipt');

module.exports = { uploadReceipt };
