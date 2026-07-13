const fs = require('fs/promises');
const { resolveDataFile, ensureDir, DATA_DIR } = require('../utils/fileUtils');
const ApiError = require('../utils/ApiError');

const writeQueues = new Map();

function enqueue(fileName, task) {
  const previous = writeQueues.get(fileName) || Promise.resolve();
  const next = previous.catch(() => {}).then(task);
  writeQueues.set(fileName, next);
  next.finally(() => {
    if (writeQueues.get(fileName) === next) {
      writeQueues.delete(fileName);
    }
  });
  return next;
}

async function readAll(fileName) {
  const filePath = resolveDataFile(fileName);
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const trimmed = raw.trim();
    if (!trimmed) return [];
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    if (error instanceof SyntaxError) {
      throw ApiError.internal(`Corrupted data file: ${fileName}`);
    }
    throw error;
  }
}

async function writeAll(fileName, records) {
  return enqueue(fileName, async () => {
    await ensureDir(DATA_DIR);
    const filePath = resolveDataFile(fileName);
    const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    const payload = JSON.stringify(records, null, 2);
    await fs.writeFile(tempPath, payload, 'utf8');
    await fs.rename(tempPath, filePath);
    return records;
  });
}

module.exports = {
  readAll,
  writeAll,
};
