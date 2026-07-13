const path = require('path');
const fs = require('fs/promises');

const DATA_DIR = process.env.LIFE_LEDGER_DATA_DIR
  ? path.resolve(process.env.LIFE_LEDGER_DATA_DIR)
  : path.resolve(__dirname, '../../data');
const UPLOADS_DIR = process.env.LIFE_LEDGER_UPLOADS_DIR
  ? path.resolve(process.env.LIFE_LEDGER_UPLOADS_DIR)
  : path.resolve(__dirname, '../../uploads');
const RECEIPTS_DIR = path.join(UPLOADS_DIR, 'receipts');

function safeFileName(fileName) {
  const base = path.basename(String(fileName));
  if (base !== String(fileName) || base.includes('..') || base.includes('/') || base.includes('\\')) {
    throw new Error('Invalid file name');
  }
  return base;
}

function resolveDataFile(fileName) {
  const safe = safeFileName(fileName);
  return path.join(DATA_DIR, safe);
}

function resolveReceiptFile(fileName) {
  const safe = safeFileName(fileName);
  return path.join(RECEIPTS_DIR, safe);
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function removeFileIfExists(filePath) {
  try {
    await fs.unlink(filePath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

module.exports = {
  DATA_DIR,
  UPLOADS_DIR,
  RECEIPTS_DIR,
  safeFileName,
  resolveDataFile,
  resolveReceiptFile,
  ensureDir,
  removeFileIfExists,
};
