const { resolveReceiptFile, removeFileIfExists } = require('../utils/fileUtils');

function buildReceiptUrl(fileName) {
  return `/uploads/receipts/${fileName}`;
}

async function deleteReceiptByUrl(receiptUrl) {
  if (!receiptUrl) return false;
  const fileName = String(receiptUrl).split('/').pop();
  try {
    return await removeFileIfExists(resolveReceiptFile(fileName));
  } catch (error) {
    return false;
  }
}

module.exports = { buildReceiptUrl, deleteReceiptByUrl };
